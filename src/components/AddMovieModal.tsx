import React, { useState } from 'react';
import { Movie, CollectionState } from '../types';
import { Search, X, Check, Eye, Lock } from 'lucide-react';
import { MOVIES } from '../data/movies';

interface AddMovieModalProps {
  collection: Record<string, CollectionState>;
  canEdit: boolean;
  onClose: () => void;
  onUpdateState: (movieId: string, state: CollectionState) => void;
}

export function AddMovieModal({ collection, canEdit, onClose, onUpdateState }: AddMovieModalProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMovies = MOVIES.filter(m => 
    m.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#0c0c0c] border border-white/10 rounded-sm w-full max-w-3xl flex flex-col max-h-[85vh] shadow-[0_0_50px_rgba(56,189,248,0.1)] overflow-hidden font-sans">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/5 bg-black/40">
          <h2 className="text-lg font-bold tracking-tight uppercase text-sky-400 flex items-center gap-2">
            <Search className="w-4 h-4 text-sky-500" />
            Discovery Scanner
          </h2>
          <button onClick={onClose} className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors border border-white/5">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Read-only notice */}
        {!canEdit && (
          <div className="px-4 py-2 border-b border-white/5 bg-amber-500/5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-amber-400/80">
            <Lock className="w-3 h-3" />
            Read-only — unlock curator mode to modify the archive.
          </div>
        )}

        {/* Search */}
        <div className="p-4 border-b border-white/5 bg-black/20">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-500/50" />
            <input 
              type="text" 
              placeholder="Query stereoscopic database..."
              className="w-full bg-[#050505] border border-white/10 text-white rounded-sm py-2.5 pl-10 pr-4 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/50 transition-all text-sm font-mono placeholder:text-white/20"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredMovies.map(movie => {
            const state = collection[movie.id] || 'none';
            return (
              <div key={movie.id} className="flex items-center justify-between p-3 rounded-sm bg-white/5 hover:bg-white/10 border border-white/5 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className="relative w-10 h-14 bg-sky-950 flex-shrink-0">
                    {movie.posterPath ? (
                      <img 
                        src={movie.posterPath} 
                        alt={movie.title} 
                        className="w-full h-full object-cover rounded-sm shadow-md"
                      />
                    ) : (
                      <div className="w-full h-full rounded-sm flex items-center justify-center text-center p-1 bg-sky-900 border border-sky-400/20">
                         <span className="text-white/30 text-[8px] font-bold leading-tight line-clamp-3">{movie.title}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-sm pointer-events-none"></div>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-sky-400 transition-colors uppercase tracking-tight">{movie.title}</h3>
                    <p className="text-xs text-white/40 font-mono">{movie.year}</p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button 
                    onClick={() => onUpdateState(movie.id, state === 'wanted' ? 'none' : 'wanted')}
                    className={`px-3 py-1.5 rounded-sm flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors border ${
                      state === 'wanted' 
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/30 hover:bg-amber-500/30' 
                        : 'bg-black/40 text-white/50 border-white/10 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    {state === 'wanted' ? 'Tracked' : 'Wishlist'}
                  </button>
                  <button 
                    onClick={() => onUpdateState(movie.id, state === 'owned' ? 'none' : 'owned')}
                    className={`px-3 py-1.5 rounded-sm flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors border ${
                      state === 'owned' 
                        ? 'bg-sky-500/20 text-sky-400 border-sky-500/30 hover:bg-sky-500/30' 
                        : 'bg-black/40 text-white/50 border-white/10 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    {state === 'owned' ? 'Owned' : 'Add to Shelf'}
                  </button>
                </div>
              </div>
            );
          })}
          {filteredMovies.length === 0 && (
            <div className="text-center py-12 text-white/40 font-mono text-sm">
              NO MATCHING RECORDS FOUND FOR "{searchTerm}"
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
