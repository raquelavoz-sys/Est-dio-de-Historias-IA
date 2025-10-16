
import { GoogleGenAI, Type, Modality } from '@google/genai';
// FIX: Imported PrebuiltVoice to use enum values instead of string literals.
import { Book, Character, ChapterOutline, PrebuiltVoice } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCover = async (title: string, setting: string, synopsis: string): Promise<string> => {
    const prompt = `Crie uma capa de livro fotorrealista e impressionante para um livro com o seguinte conceito:
    Título: ${title}
    Cenário: ${setting}
    Sinopse: ${synopsis}
    A capa deve ser visualmente atraente e refletir o tom da história. Não inclua nenhum texto na imagem.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part?.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    throw new Error("No image data received from API.");
};

export const generateSynopsisAndTags = async (title: string, setting: string, characters: Character[]): Promise<{ synopsis: string; tags: string[] }> => {
    const charDescriptions = characters.map(c => `${c.name}: ${c.description}`).join('\n');
    const prompt = `Crie uma sinopse envolvente e 5 tags relevantes para um livro.
    Título: ${title}
    Cenário: ${setting}
    Personagens: ${charDescriptions || 'Nenhum personagem definido ainda.'}
    A sinopse deve ser concisa e despertar a curiosidade. As tags devem ser palavras-chave que descrevem o gênero e os temas do livro.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    synopsis: { type: Type.STRING },
                    tags: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    }
                }
            }
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};

export const generateOutline = async (book: Book): Promise<Omit<ChapterOutline, 'id'>[]> => {
    const prompt = `Desenvolva um esboço detalhado da história para o livro:
    Título: ${book.title}
    Cenário: ${book.setting}
    Sinopse: ${book.synopsis}
    Personagens: ${book.characters.map(c => `${c.name}: ${c.description}`).join('\n')}
    
    Crie um esboço com 10 a 15 itens de capítulos. Para cada capítulo, forneça um título e um plano detalhado dos principais eventos, desenvolvimento dos personagens e pontos da trama.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        plan: { type: Type.STRING }
                    }
                }
            }
        }
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
};

export const generateChapter = async (book: Book, chapterId: string): Promise<string> => {
    const chapterOutline = book.outline.find(o => o.id === chapterId);
    if (!chapterOutline) throw new Error("Chapter outline not found");

    const previousChaptersContent = book.chapters
        .filter(c => book.outline.findIndex(o => o.id === c.id) < book.outline.findIndex(o => o.id === chapterId) && c.content)
        .map((c, i) => `Resumo do Capítulo ${i+1} (${c.title}):\n${c.content.substring(0, 500)}...`)
        .join('\n\n');

    const prompt = `Você é um escritor de ficção talentoso. Escreva o conteúdo completo e detalhado para o seguinte capítulo de um livro.
    
    **Informações Gerais do Livro:**
    Título: ${book.title}
    Cenário: ${book.setting}
    Sinopse: ${book.synopsis}
    Personagens: ${book.characters.map(c => `${c.name}: ${c.description}`).join('\n')}

    **Resumo dos Capítulos Anteriores:**
    ${previousChaptersContent || "Este é o primeiro capítulo."}

    **Plano para este Capítulo (${chapterOutline.title}):**
    ${chapterOutline.plan}

    **Instruções:**
    - Escreva um capítulo longo, detalhado e envolvente com mais de 4.000 palavras.
    - Desenvolva os personagens através de ações, diálogos e pensamentos internos.
    - Use descrições vívidas para dar vida ao cenário.
    - Mantenha a consistência com as informações fornecidas.
    - O texto deve ser puramente a narrativa do capítulo, sem títulos ou notas adicionais.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
    });
    
    return response.text;
};

export const generateNarration = async (characters: Character[], chapterContent: string): Promise<string> => {
    const characterNames = characters.map(c => c.name);
    const scriptPrompt = `
    Converta o seguinte texto do capítulo em um roteiro para narração de áudio com múltiplos locutores.
    Os locutores disponíveis são: "Narrador" e os personagens: ${characterNames.join(', ')}.
    Formate a saída como "LOCUTOR: Diálogo". Cada linha deve começar com o nome do locutor seguido de dois pontos.

    **Texto do Capítulo:**
    ${chapterContent}
    `;

    const scriptResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: scriptPrompt,
    });
    const script = scriptResponse.text;

    const speakerConfigs = characters.map(char => ({
        speaker: char.name,
        voiceConfig: { prebuiltVoiceConfig: { voiceName: char.voice } }
    }));
    speakerConfigs.push({
        speaker: 'Narrador',
        // FIX: Used PrebuiltVoice.Zephyr enum member instead of a string literal to fix the type error.
        voiceConfig: { prebuiltVoiceConfig: { voiceName: PrebuiltVoice.Zephyr } }
    });
    
    const uniqueSpeakers = Array.from(new Set(speakerConfigs.map(s => s.speaker)))
        .map(name => speakerConfigs.find(s => s.speaker === name));

    if (uniqueSpeakers.length < 2) {
        // Fallback to single speaker TTS
        const ttsResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: chapterContent }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        // FIX: Used PrebuiltVoice.Zephyr enum member for consistency.
                        prebuiltVoiceConfig: { voiceName: PrebuiltVoice.Zephyr },
                    },
                },
            },
        });
        const audioPart = ttsResponse.candidates?.[0]?.content?.parts?.[0];
        if (audioPart?.inlineData?.data) {
            return audioPart.inlineData.data;
        }
    } else {
        const ttsResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: script }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    multiSpeakerVoiceConfig: {
                        speakerVoiceConfigs: uniqueSpeakers
                    }
                }
            }
        });
        const audioPart = ttsResponse.candidates?.[0]?.content?.parts?.[0];
        if (audioPart?.inlineData?.data) {
            return audioPart.inlineData.data;
        }
    }
    
    throw new Error("Failed to generate narration audio.");
};
