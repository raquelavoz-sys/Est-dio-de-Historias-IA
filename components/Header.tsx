
import React from 'react';
import { BookOpenIcon, ArrowLeftIcon } from './icons';

interface HeaderProps {
    onBackToLibrary?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onBackToLibrary }) => {
    return (
        <header className="bg-slate-900/70 backdrop-blur-md sticky top-0 z-10 p-4 border-b border-slate-700">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-3">
                    {onBackToLibrary && (
                        <button
                            onClick={onBackToLibrary}
                            className="p-2 rounded-full hover:bg-slate-700 transition-colors"
                            aria-label="Back to Library"
                        >
                            <ArrowLeftIcon className="w-6 h-6" />
                        </button>
                    )}
                    <BookOpenIcon className="w-8 h-8 text-indigo-400" />
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-100">Estúdio de Histórias IA</h1>
                </div>
            </div>
        </header>
    );
};

export default Header;
