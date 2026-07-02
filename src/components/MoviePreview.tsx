import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Search, Check, Eye } from 'lucide-react';
import { Movie, CollectionState } from '../types';
import { cn, CaseFace } from './BluRayCase';

interface MoviePreviewProps {
  movie: Movie;
  state: CollectionState;
  onClose: () => void;
  onOpenScanner: () => void;
}

/**
 * Full-screen "lightbox" that enlarges a single Blu-Ray case. The card shares a
 * `layoutId` with its shelf tile (`case-<id>`), so Framer Motion morphs the disc
 * smoothly from its slot on the shelf up to this blown-up view.
 */
export function MoviePreview({ movie, state, onClose, onOpenScanner }: MoviePreviewProps) {
  const isWanted = state === 'wanted';

  // Close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 gap-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/85 backdrop-blur-md" />

      {/* Close button */}
      <motion.button
        onClick={onClose}
        className="absolute top-6 right-6 z-10 p-2 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors border border-white/10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        title="Close (Esc)"
      >
        <X className="w-5 h-5" />
      </motion.button>

      {/* Enlarged case — morphs from the shelf via the shared layoutId. */}
      <motion.div
        layoutId={`case-${movie.id}`}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "relative z-10 w-[260px] h-[360px] sm:w-[320px] sm:h-[444px] rounded-sm overflow-hidden flex flex-col",
          isWanted
            ? "opacity-70 border-dashed border-2 border-sky-400/50 bg-transparent grayscale-[20%]"
            : "bg-sky-900 border-r-4 border-sky-400/20 shadow-[0_40px_60px_-15px_rgba(0,0,0,0.9)] ring-1 ring-white/10"
        )}
        style={{ boxShadow: isWanted ? undefined : "0 0 60px rgba(56,189,248,0.25), 0 40px 60px -15px rgba(0,0,0,0.9)" }}
      >
        <CaseFace posterPath={movie.posterPath} title={movie.title} isWanted={isWanted} large />
      </motion.div>

      {/* Meta + actions fade/slide in after the morph. */}
      <motion.div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex flex-col items-center gap-4 text-center"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ delay: 0.15, duration: 0.35 }}
      >
        <div className="flex flex-col items-center gap-1">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight uppercase text-white">{movie.title}</h2>
          <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-widest">
            <span className="text-white/40">{movie.year}</span>
            <span className="text-white/20">•</span>
            <span className="text-sky-400/70">{movie.genre.slice(0, 3).join(' / ')}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={cn(
              "px-3 py-1.5 rounded-sm flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider border",
              isWanted
                ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                : "bg-sky-500/20 text-sky-400 border-sky-500/30"
            )}
          >
            {isWanted ? <Eye className="w-3 h-3" /> : <Check className="w-3 h-3" />}
            {isWanted ? 'On Wishlist' : 'In Collection'}
          </span>

          <button
            onClick={onOpenScanner}
            className="px-4 py-1.5 rounded-sm flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider bg-sky-900/50 border border-sky-500/30 text-sky-400 hover:bg-sky-500 hover:text-black transition-colors"
          >
            <Search className="w-3 h-3" />
            Manage in Scanner
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
