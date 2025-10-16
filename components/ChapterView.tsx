
import React, { useState, useEffect } from 'react';
import { Book } from '../types';
import * as geminiService from '../services/geminiService';
import { playAudio } from '../services/audioService';
import Button from './common/Button';
import Spinner from './common/Spinner';
import { SparklesIcon, PlayIcon, StopIcon } from './icons';

interface ChapterViewProps {
  book: Book;
  chapterId: string;
  updateBook: (book: Book) => void;
}

const ChapterView: React.FC<ChapterViewProps> = ({ book, chapterId, updateBook }) => {
  const chapter = book.chapters.find(c => c.id === chapterId);
  const [content, setContent] = useState(chapter?.content || '');
  const [loading, setLoading] = useState({ generate: false, narrate: false });
  const [isPlaying, setIsPlaying] = useState(false);
  
  useEffect(() => {
    setContent(chapter?.content || '');
  }, [chapterId, chapter?.content]);
  
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };
  
  const handleSaveContent = () => {
    const updatedChapters = book.chapters.map(c => 
        c.id === chapterId ? { ...c, content } : c
    );
    updateBook({ ...book, chapters: updatedChapters });
  };

  const handleGenerateChapter = async () => {
    if (!chapter) return;
    setLoading(prev => ({ ...prev, generate: true }));
    try {
      const generatedContent = await geminiService.generateChapter(book, chapter.id);
      setContent(generatedContent);
      const updatedChapters = book.chapters.map(c => 
        c.id === chapterId ? { ...c, content: generatedContent } : c
      );
      updateBook({ ...book, chapters: updatedChapters });
    } catch (error) {
      console.error("Failed to generate chapter:", error);
      alert("Falha ao gerar o capítulo.");
    } finally {
      setLoading(prev => ({ ...prev, generate: false }));
    }
  };
  
  const handleNarrate = async () => {
    if (!content.trim()) return;
    setLoading(prev => ({ ...prev, narrate: true }));
    try {
      const audioData = await geminiService.generateNarration(book.characters, content);
      setIsPlaying(true);
      await playAudio(audioData);
      setIsPlaying(false);
    } catch (error) {
        console.error("Failed to narrate chapter:", error);
        alert("Falha ao narrar o capítulo.");
    } finally {
        setLoading(prev => ({...prev, narrate: false}));
        setIsPlaying(false); // Ensure it's reset on error
    }
  };

  if (!chapter) {
    return <div className="p-4 bg-slate-800 rounded-lg">Capítulo não encontrado.</div>;
  }
  
  const chapterIndex = book.outline.findIndex(o => o.id === chapterId);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Capítulo {chapterIndex + 1}: {chapter.title}</h3>
        <p className="text-slate-400 mt-1 whitespace-pre-wrap">{chapter.plan}</p>
      </div>
      
      <div className="flex flex-wrap gap-2">
        <Button onClick={handleGenerateChapter} disabled={loading.generate || loading.narrate} icon={<SparklesIcon />}>
          {loading.generate ? 'Escrevendo...' : 'Escrever Capítulo com IA'}
        </Button>
        <Button onClick={handleNarrate} disabled={loading.narrate || !content.trim()} icon={isPlaying ? <StopIcon /> : <PlayIcon />}>
            {loading.narrate ? 'Preparando...' : (isPlaying ? 'Reproduzindo...' : 'Ler em Voz Alta')}
        </Button>
      </div>
      
      {loading.generate && <div className="flex justify-center p-8"><Spinner /></div>}
      
      {!loading.generate && (
          <div>
            <textarea
              value={content}
              onChange={handleContentChange}
              onBlur={handleSaveContent}
              placeholder="O conteúdo do capítulo aparecerá aqui..."
              className="w-full h-96 bg-slate-800 p-4 rounded-md border border-slate-700 text-base leading-relaxed"
            />
            <p className="text-xs text-slate-500 mt-1 text-right">O conteúdo é salvo automaticamente quando você sai do campo de texto.</p>
        </div>
      )}
    </div>
  );
};

export default ChapterView;
