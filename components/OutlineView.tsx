
import React, { useState } from 'react';
import { Book, ChapterOutline } from '../types';
import * as geminiService from '../services/geminiService';
import Button from './common/Button';
import Spinner from './common/Spinner';
import { SparklesIcon } from './icons';

interface OutlineViewProps {
  book: Book;
  updateBook: (book: Book) => void;
  onSelectChapter: (id: string) => void;
}

const OutlineView: React.FC<OutlineViewProps> = ({ book, updateBook, onSelectChapter }) => {
  const [loading, setLoading] = useState(false);

  const handleGenerateOutline = async () => {
    setLoading(true);
    try {
      const outlineItems = await geminiService.generateOutline(book);
      const newOutline: ChapterOutline[] = outlineItems.map(item => ({...item, id: Date.now().toString() + Math.random()}));
      
      const newChapters = newOutline.map(outlineItem => ({
        ...outlineItem,
        content: '',
      }));
      
      updateBook({ ...book, outline: newOutline, chapters: newChapters });
    } catch (error) {
      console.error("Failed to generate outline:", error);
      alert("Falha ao gerar o esboço.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold mb-4">Esboço da História</h3>
        <Button onClick={handleGenerateOutline} disabled={loading} icon={<SparklesIcon />}>
          {loading ? 'Gerando Esboço...' : 'Gerar Esboço com IA'}
        </Button>
      </div>

      {loading && <div className="flex justify-center p-8"><Spinner /></div>}
      
      {!loading && book.outline.length === 0 && (
        <div className="text-center py-10 bg-slate-800 rounded-lg">
          <p className="text-slate-400">Nenhum esboço gerado ainda.</p>
          <p className="text-sm text-slate-500">Clique no botão acima para criar o esboço da sua história.</p>
        </div>
      )}

      {!loading && book.outline.length > 0 && (
        <div className="space-y-4">
          {book.outline.map((item, index) => (
            <div key={item.id} className="bg-slate-800 p-4 rounded-lg shadow-md cursor-pointer hover:bg-slate-700/50 transition-colors" onClick={() => onSelectChapter(item.id)}>
              <h4 className="font-bold text-indigo-400">Capítulo {index + 1}: {item.title}</h4>
              <p className="text-slate-300 mt-1 whitespace-pre-wrap">{item.plan}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OutlineView;
