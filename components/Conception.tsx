
import React, { useState } from 'react';
import { Book, Character, PrebuiltVoice, PREBUILT_VOICES } from '../types';
import * as geminiService from '../services/geminiService';
import Button from './common/Button';
import Spinner from './common/Spinner';
import { SparklesIcon, BookOpenIcon, PlusIcon, TrashIcon, UserCircleIcon } from './icons';

interface ConceptionProps {
  book: Book;
  updateBook: (book: Book) => void;
}

const Conception: React.FC<ConceptionProps> = ({ book, updateBook }) => {
  const [loading, setLoading] = useState({ cover: false, synopsis: false });
  const [newCharacter, setNewCharacter] = useState({ name: '', description: '', voice: PREBUILT_VOICES[0] });

  const handleGenerateCover = async () => {
    setLoading(prev => ({ ...prev, cover: true }));
    try {
      const imageUrl = await geminiService.generateCover(book.title, book.setting, book.synopsis);
      updateBook({ ...book, coverImageUrl: imageUrl });
    } catch (error) {
      console.error("Failed to generate cover:", error);
      alert("Falha ao gerar a capa do livro.");
    } finally {
      setLoading(prev => ({ ...prev, cover: false }));
    }
  };

  const handleGenerateSynopsis = async () => {
    setLoading(prev => ({ ...prev, synopsis: true }));
    try {
      const result = await geminiService.generateSynopsisAndTags(book.title, book.setting, book.characters);
      updateBook({ ...book, synopsis: result.synopsis, tags: result.tags });
    } catch (error) {
      console.error("Failed to generate synopsis:", error);
      alert("Falha ao gerar a sinopse.");
    } finally {
      setLoading(prev => ({ ...prev, synopsis: false }));
    }
  };
  
  const handleAddCharacter = () => {
    if(!newCharacter.name.trim()) return;
    const character: Character = { ...newCharacter, id: Date.now().toString() };
    updateBook({ ...book, characters: [...book.characters, character] });
    setNewCharacter({ name: '', description: '', voice: PREBUILT_VOICES[0] });
  };
  
  const handleDeleteCharacter = (id: string) => {
    updateBook({ ...book, characters: book.characters.filter(c => c.id !== id) });
  };
  
  const handleFieldChange = <K extends keyof Book>(field: K, value: Book[K]) => {
      updateBook({ ...book, [field]: value });
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 aspect-[3/4] bg-slate-800 rounded-lg shadow-lg flex items-center justify-center relative overflow-hidden">
          {loading.cover && <Spinner />}
          {book.coverImageUrl && !loading.cover && <img src={book.coverImageUrl} alt={book.title} className="w-full h-full object-cover" />}
          {!book.coverImageUrl && !loading.cover && 
            <div className="text-center text-slate-500 p-4">
              <BookOpenIcon className="w-16 h-16 mx-auto mb-2" />
              <p>Gere uma capa para o seu livro.</p>
            </div>
          }
        </div>
        <div className="md:col-span-2 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Título</label>
            <input type="text" value={book.title} onChange={e => handleFieldChange('title', e.target.value)} className="w-full bg-slate-800 p-2 rounded-md border border-slate-700" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Cenário</label>
            <textarea value={book.setting} onChange={e => handleFieldChange('setting', e.target.value)} rows={4} className="w-full bg-slate-800 p-2 rounded-md border border-slate-700" />
          </div>
          <div>
            <Button onClick={handleGenerateCover} disabled={loading.cover} icon={<SparklesIcon />}>
              {loading.cover ? 'Gerando...' : 'Gerar Capa'}
            </Button>
          </div>
        </div>
      </div>
      
      <div>
        <h3 className="text-xl font-bold mb-2">Sinopse e Tags</h3>
        <textarea value={book.synopsis} onChange={e => handleFieldChange('synopsis', e.target.value)} rows={5} className="w-full bg-slate-800 p-2 rounded-md border border-slate-700 mb-2" placeholder="Sinopse do livro..."/>
        <div className="flex gap-2 flex-wrap mb-4">
            {book.tags.map(tag => <span key={tag} className="bg-indigo-500/20 text-indigo-300 text-xs font-medium px-2.5 py-0.5 rounded-full">{tag}</span>)}
        </div>
        <Button onClick={handleGenerateSynopsis} disabled={loading.synopsis} icon={<SparklesIcon />}>
          {loading.synopsis ? 'Gerando...' : 'Gerar Sinopse e Tags'}
        </Button>
      </div>
      
      <div>
        <h3 className="text-xl font-bold mb-4">Personagens</h3>
        <div className="space-y-4 mb-6">
            {book.characters.map(char => (
                <div key={char.id} className="bg-slate-800 p-4 rounded-lg flex items-start gap-4">
                    <UserCircleIcon className="w-8 h-8 text-slate-500 flex-shrink-0 mt-1" />
                    <div className="flex-grow">
                        <p className="font-bold">{char.name}</p>
                        <p className="text-sm text-slate-400">{char.description}</p>
                        <p className="text-xs text-slate-500 mt-1">Voz: {char.voice}</p>
                    </div>
                    <button onClick={() => handleDeleteCharacter(char.id)} className="p-1 text-slate-500 hover:text-red-400"><TrashIcon /></button>
                </div>
            ))}
        </div>
        <div className="bg-slate-800 p-4 rounded-lg space-y-3">
            <h4 className="font-semibold">Adicionar Novo Personagem</h4>
            <input type="text" placeholder="Nome" value={newCharacter.name} onChange={e => setNewCharacter({...newCharacter, name: e.target.value})} className="w-full bg-slate-700 p-2 rounded-md border border-slate-600"/>
            <textarea placeholder="Descrição" value={newCharacter.description} onChange={e => setNewCharacter({...newCharacter, description: e.target.value})} rows={3} className="w-full bg-slate-700 p-2 rounded-md border border-slate-600"/>
            <select value={newCharacter.voice} onChange={e => setNewCharacter({...newCharacter, voice: e.target.value as PrebuiltVoice})} className="w-full bg-slate-700 p-2 rounded-md border border-slate-600">
                {PREBUILT_VOICES.map(voice => <option key={voice} value={voice}>{voice}</option>)}
            </select>
            <Button onClick={handleAddCharacter} icon={<PlusIcon />}>Adicionar Personagem</Button>
        </div>
      </div>
    </div>
  );
};

export default Conception;
