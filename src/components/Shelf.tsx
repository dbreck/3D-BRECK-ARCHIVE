import React from 'react';
import { Movie } from '../types';
import { BluRayCase } from './BluRayCase';

interface ShelfProps {
  key?: React.Key;
  movies: { movie: Movie; isWanted: boolean }[];
  onMovieClick: (movie: Movie) => void;
  index?: number;
  genre?: string;
}

export function Shelf({ movies, onMovieClick, index = 0, genre = 'All' }: ShelfProps) {
  return (
    <div className="relative flex flex-col gap-2 w-full max-w-6xl mx-auto">
      <div className="flex justify-between items-end mb-1 px-4">
        <span className="text-[10px] text-white/30 font-bold tracking-widest uppercase">Shelf 0{index + 1} / {genre === 'All' ? 'Collection' : genre}</span>
        <span className="text-[10px] text-sky-400/50 uppercase">{movies.length} Movies</span>
      </div>
      
      <div className="relative w-full flex items-end px-2 md:px-8 pt-6 pb-6">
        {/* Shelf Base Elements (Artistic Flair Theme) */}
        <div className="absolute bottom-4 left-0 right-0 h-2 bg-[#2d1e16] rounded-t shadow-[0_-15px_30px_rgba(0,0,0,0.8)] border-t border-white/10 z-0"></div>
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-b from-[#3d2e23] to-[#1a140f] border-b border-black/50 z-0"></div>
        <div className="absolute -bottom-1 left-4 right-4 h-1 bg-black/40 blur-sm z-0"></div>

        {/* Movies */}
        <div className="flex flex-wrap items-end justify-center gap-4 sm:gap-6 md:gap-8 z-10 relative w-full px-4">
          {movies.map(({ movie, isWanted }) => (
            <BluRayCase
              key={movie.id}
              id={movie.id}
              title={movie.title}
              posterPath={movie.posterPath}
              isWanted={isWanted}
              onClick={() => onMovieClick(movie)}
            />
          ))}
          {movies.length === 0 && (
            <div className="h-[150px] md:h-[180px] flex items-center justify-center opacity-30 text-sky-400 font-bold text-xs uppercase tracking-widest">
              Empty Shelf
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
