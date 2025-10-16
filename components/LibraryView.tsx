
import React, { useState, useRef } from 'react';
import { Book } from '../types';
import { PlusIcon, UploadIcon, DownloadIcon, BookOpenIcon, TrashIcon } from './icons';
import Button from './common/Button';

interface LibraryViewProps {
  books: Book[];
  setBooks: (books: Book[]) => void;
  onSelectBook: (id: string) => void;
}

const LibraryView: React.FC<LibraryViewProps> = ({ books, setBooks, onSelectBook }) => {
  const [newBookTitle, setNewBookTitle] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreateBook = () => {
    if (newBookTitle.trim() === '') return;
    const newBook: Book = {
      id: Date.now().toString(),
      title: newBookTitle.trim(),
      setting: '',
      coverImageUrl: '',
      synopsis: '',
      tags: [],
      characters: [],
      outline: [],
      chapters: [],
    };
    const updatedBooks = [...books, newBook];
    setBooks(updatedBooks);
    onSelectBook(newBook.id);
    setNewBookTitle('');
  };
  
  const handleDeleteBook = (e: React.MouseEvent, bookId: string) => {
    e.stopPropagation();
    if(window.confirm("Tem certeza que deseja apagar este livro? Esta ação não pode ser desfeita.")) {
        const updatedBooks = books.filter(book => book.id !== bookId);
        setBooks(updatedBooks);
    }
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(books, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'ai-story-studio-library.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text === 'string') {
          const importedBooks = JSON.parse(text);
          // Basic validation
          if (Array.isArray(importedBooks)) {
            setBooks(importedBooks);
          } else {
            alert('Invalid JSON file format.');
          }
        }
      } catch (error) {
        console.error('Error parsing JSON file:', error);
        alert('Error reading or parsing the file.');
      }
    };
    reader.readAsText(file);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-3xl font-bold text-slate-100">Sua Biblioteca</h2>
        <div className="flex items-center gap-2">
            <Button onClick={() => fileInputRef.current?.click()} variant="secondary" icon={<UploadIcon />}>
                Importar
            </Button>
            <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" accept=".json" />
            <Button onClick={handleExport} variant="secondary" icon={<DownloadIcon />} disabled={books.length === 0}>
                Exportar
            </Button>
        </div>
      </div>
      
      <div className="bg-slate-800 p-4 rounded-lg shadow-lg mb-8">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            value={newBookTitle}
            onChange={(e) => setNewBookTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreateBook()}
            placeholder="Digite o título de um novo livro..."
            className="flex-grow w-full bg-slate-700 text-white placeholder-slate-400 p-3 rounded-md border border-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
          />
          <Button onClick={handleCreateBook} icon={<PlusIcon />} disabled={!newBookTitle.trim()}>
            Criar Livro
          </Button>
        </div>
      </div>

      {books.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {books.map((book) => (
            <div key={book.id} onClick={() => onSelectBook(book.id)} className="group relative bg-slate-800 rounded-lg shadow-lg cursor-pointer transform hover:-translate-y-1 transition-transform duration-300 overflow-hidden">
                <div className="aspect-[3/4]">
                    {book.coverImageUrl ? (
                        <img src={book.coverImageUrl} alt={book.title} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-slate-700 flex flex-col items-center justify-center p-4">
                            <BookOpenIcon className="w-16 h-16 text-slate-500 mb-2" />
                            <span className="text-slate-500 text-center font-semibold">{book.title}</span>
                        </div>
                    )}
                </div>
              <div className="absolute inset-0 bg-black bg-opacity-60 flex items-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <h3 className="text-lg font-bold text-white">{book.title}</h3>
              </div>
              <button onClick={(e) => handleDeleteBook(e, book.id)} className="absolute top-2 right-2 p-1.5 bg-red-600/50 rounded-full text-white opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all z-10">
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-slate-400">Sua biblioteca está vazia. Crie seu primeiro livro para começar!</p>
        </div>
      )}
    </div>
  );
};

export default LibraryView;
