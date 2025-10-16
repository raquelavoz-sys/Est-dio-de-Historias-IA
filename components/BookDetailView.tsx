
import React, { useState } from 'react';
import { Book } from '../types';
import Conception from './Conception';
import OutlineView from './OutlineView';
import ChapterView from './ChapterView';

interface BookDetailViewProps {
  book: Book;
  updateBook: (updatedBook: Book) => void;
}

type ActiveView = 'conception' | 'outline' | { type: 'chapter'; id: string };

const BookDetailView: React.FC<BookDetailViewProps> = ({ book, updateBook }) => {
  const [activeView, setActiveView] = useState<ActiveView>('conception');
  
  const renderView = () => {
    if (activeView === 'conception') {
      return <Conception book={book} updateBook={updateBook} />;
    }
    if (activeView === 'outline') {
      return <OutlineView book={book} updateBook={updateBook} onSelectChapter={(id) => setActiveView({ type: 'chapter', id })} />;
    }
    if (typeof activeView === 'object' && activeView.type === 'chapter') {
        const chapter = book.chapters.find(c => c.id === activeView.id) || book.outline.find(o => o.id === activeView.id);
        if (chapter) {
            return <ChapterView book={book} chapterId={chapter.id} updateBook={updateBook} />;
        }
    }
    return null;
  };
  
  const NavButton: React.FC<{ view: ActiveView; currentView: ActiveView; onClick: (view: ActiveView) => void; children: React.ReactNode; }> = ({ view, currentView, onClick, children }) => {
    const isActive = JSON.stringify(view) === JSON.stringify(currentView);
    return (
        <button
            onClick={() => onClick(view)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
        >
            {children}
        </button>
    );
  };

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
      <aside className="lg:col-span-1">
        <div className="sticky top-24">
            <h2 className="text-2xl font-bold mb-2 truncate" title={book.title}>{book.title}</h2>
            <p className="text-sm text-slate-400 mb-6">Menu do Livro</p>
            <nav className="flex flex-col gap-3">
                <NavButton view="conception" currentView={activeView} onClick={setActiveView}>Conceito</NavButton>
                <NavButton view="outline" currentView={activeView} onClick={setActiveView}>Esboço</NavButton>
                <div className="mt-2 border-t border-slate-700 pt-3">
                    <p className="px-1 text-xs text-slate-400 font-semibold uppercase mb-2">Capítulos</p>
                    {book.outline.length > 0 ? (
                        <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
                            {book.outline.map((item, index) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveView({ type: 'chapter', id: item.id })}
                                    className={`text-left text-sm p-2 rounded-md transition-colors w-full ${
                                        typeof activeView === 'object' && activeView.id === item.id 
                                            ? 'bg-indigo-900/50 text-indigo-300 font-semibold' 
                                            : 'hover:bg-slate-700 text-slate-300'
                                    }`}
                                >
                                    Capítulo {index + 1}: {item.title}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-slate-500 p-1">Gere um esboço para ver os capítulos.</p>
                    )}
                </div>
            </nav>
        </div>
      </aside>
      <div className="lg:col-span-3">
        {renderView()}
      </div>
    </div>
  );
};

export default BookDetailView;
