import React, { useState, useEffect } from 'react';
import { CollectionState } from './types';
import { MOVIES } from './data/movies';
import { Shelf } from './components/Shelf';
import { AddMovieModal } from './components/AddMovieModal';
import { Disc3, Plus, ArrowUpDown } from 'lucide-react';

export type SortOption = 'title_asc' | 'title_desc' | 'year_desc' | 'year_asc' | 'status';

export default function App() {
  const [collection, setCollection] = useState<Record<string, CollectionState>>(() => {
    const saved = localStorage.getItem('3d-collection');
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      '1': 'owned', '2': 'owned', '3': 'owned', '4': 'owned',
      '5': 'owned', '6': 'owned', '7': 'owned', '8': 'owned',
      '9': 'owned',
    };
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('title_asc');
  const [genreFilter, setGenreFilter] = useState<string>('All');

  useEffect(() => {
    localStorage.setItem('3d-collection', JSON.stringify(collection));
  }, [collection]);

  const updateMovieState = (id: string, state: CollectionState) => {
    setCollection(prev => ({ ...prev, [id]: state }));
  };

  const allGenres = Array.from(new Set(MOVIES.flatMap(m => m.genre))).sort();

  const displayMovies = MOVIES
    .filter(m => collection[m.id] === 'owned' || collection[m.id] === 'wanted')
    .filter(m => genreFilter === 'All' || m.genre.includes(genreFilter))
    .sort((a, b) => {
      switch (sortOption) {
        case 'title_asc': return a.title.localeCompare(b.title);
        case 'title_desc': return b.title.localeCompare(a.title);
        case 'year_desc': return b.year - a.year;
        case 'year_asc': return a.year - b.year;
        case 'status': {
          const statusA = collection[a.id] === 'owned' ? 1 : 0;
          const statusB = collection[b.id] === 'owned' ? 1 : 0;
          if (statusA !== statusB) return statusB - statusA;
          return a.title.localeCompare(b.title);
        }
        default: return 0;
      }
    })
    .map(movie => ({
      movie,
      isWanted: collection[movie.id] === 'wanted'
    }));

  const chunkSize = 6;
  const shelves = [];
  for (let i = 0; i < Math.max(displayMovies.length, 1); i += chunkSize) {
    shelves.push(displayMovies.slice(i, i + chunkSize));
  }

  while (shelves.length < 3) {
    shelves.push([]);
  }

  return (
    <div 
      className="min-h-screen bg-[#0c0c0c] text-white flex flex-col font-sans select-none overflow-x-hidden"
      style={{ backgroundImage: "radial-gradient(circle at center, #1a1a1a 0%, #050505 100%)" }}
    >
      {/* Header */}
      <header className="h-20 w-full flex items-center justify-between px-6 md:px-12 border-b border-white/5 bg-black/40 backdrop-blur-sm z-20 sticky top-0">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full border border-sky-500/50 hidden md:flex items-center justify-center text-sky-400 font-mono text-xs shadow-[0_0_15px_rgba(56,189,248,0.3)] bg-black/50">
            <Disc3 className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl md:text-2xl font-bold tracking-tighter uppercase text-sky-400" style={{ fontFamily: "'Helvetica Neue', Arial, sans-serif" }}>
              3D•BRECK ARCHIVE <span className="text-white/20 ml-2 italic text-sm">v.2.4</span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-white/40 hidden sm:block">Blu-Ray Stereoscopic Collection</p>
          </div>
        </div>
        
        <div className="flex gap-4 md:gap-6 items-center">
          <div className="relative flex items-center hidden sm:flex">
            <select 
              className="appearance-none bg-sky-900/20 border border-sky-500/30 rounded text-[10px] font-bold text-sky-400 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/50 transition-all uppercase pl-4 pr-8 py-1.5 w-32 cursor-pointer h-8"
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
            >
              <option value="All">All Genres</option>
              {allGenres.map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <div className="absolute right-3 pointer-events-none text-sky-500/50 text-[8px]">▼</div>
          </div>

          <div className="relative flex items-center hidden sm:flex">
            <ArrowUpDown className="absolute left-3 w-3 h-3 text-sky-500/50 pointer-events-none" />
            <select 
              className="appearance-none bg-sky-900/20 border border-sky-500/30 rounded text-[10px] font-bold text-sky-400 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/50 transition-all uppercase pl-8 pr-8 py-1.5 w-40 cursor-pointer h-8"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
            >
              <option value="title_asc">Title (A-Z)</option>
              <option value="title_desc">Title (Z-A)</option>
              <option value="year_desc">Year (Newest)</option>
              <option value="year_asc">Year (Oldest)</option>
              <option value="status">Status (Owned)</option>
            </select>
            <div className="absolute right-3 pointer-events-none text-sky-500/50 text-[8px]">▼</div>
          </div>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 h-8 px-4 bg-sky-900/50 border border-sky-500/30 rounded text-[10px] font-bold text-sky-400 hover:bg-sky-500 hover:text-black transition-all uppercase whitespace-nowrap"
          >
            <Plus className="w-3 h-3" />
            <span className="hidden sm:inline">Scan For New 3D Content</span>
            <span className="sm:hidden">Manage</span>
          </button>
        </div>
      </header>

      {/* Main Area */}
      <main className="flex-1 relative flex flex-col py-10 px-4 md:px-10 gap-12 z-10">
        <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 pointer-events-none z-0"></div>
        
        <div className="relative z-10 flex flex-col gap-12 md:gap-16 max-w-7xl mx-auto w-full">
          {shelves.map((shelfMovies, idx) => (
            <Shelf 
              key={idx} 
              index={idx}
              movies={shelfMovies}
              genre={genreFilter}
              onMovieClick={() => setIsModalOpen(true)}
            />
          ))}
        </div>
      </main>

      {/* Modal */}
      {isModalOpen && (
        <AddMovieModal 
          collection={collection}
          onClose={() => setIsModalOpen(false)}
          onUpdateState={updateMovieState}
        />
      )}
    </div>
  );
}
