
import React, { useState, useEffect, useCallback } from 'react';
import { Book } from './types';
import LibraryView from './components/LibraryView';
import BookDetailView from './components/BookDetailView';
import Header from './components/Header';

const App: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedBooks = localStorage.getItem('ai-story-studio-books');
      if (savedBooks) {
        setBooks(JSON.parse(savedBooks));
      }
    } catch (error) {
      console.error("Failed to load books from localStorage", error);
    }
  }, []);

  const saveBooks = useCallback((updatedBooks: Book[]) => {
    setBooks(updatedBooks);
    try {
      localStorage.setItem('ai-story-studio-books', JSON.stringify(updatedBooks));
    } catch (error) {
      console.error("Failed to save books to localStorage", error);
    }
  }, []);

  const handleSelectBook = (id: string) => {
    setSelectedBookId(id);
  };

  const handleBackToLibrary = () => {
    setSelectedBookId(null);
  };
  
  const handleUpdateBook = (updatedBook: Book) => {
    const updatedBooks = books.map(book => book.id === updatedBook.id ? updatedBook : book);
    saveBooks(updatedBooks);
  };

  const selectedBook = books.find(book => book.id === selectedBookId);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
      <Header onBackToLibrary={selectedBookId ? handleBackToLibrary : undefined} />
      <main className="p-4 sm:p-6 lg:p-8">
        {!selectedBook ? (
          <LibraryView books={books} setBooks={saveBooks} onSelectBook={handleSelectBook} />
        ) : (
          <BookDetailView book={selectedBook} updateBook={handleUpdateBook} />
        )}
      </main>
    </div>
  );
};

export default App;
