import React from 'react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * The visual "face" of a Blu-Ray case (banner + poster + glossy overlay),
 * shared between the shelf tiles and the enlarged preview so the shared-layout
 * morph animation stays perfectly aligned. `large` bumps up the typography for
 * the blown-up preview.
 */
export function CaseFace({
  posterPath,
  title,
  isWanted,
  large = false,
}: {
  posterPath: string;
  title: string;
  isWanted?: boolean;
  large?: boolean;
}) {
  return (
    <>
      {/* Top Blue Banner (Blu-Ray style) */}
      <div className={cn(
        "flex items-center justify-center rounded-t-sm",
        large ? "h-8" : "h-4 md:h-5",
        isWanted ? "bg-white/10" : "bg-sky-500/80"
      )}>
        <div className="flex items-center space-x-1">
          <span className={cn("font-black tracking-wider uppercase", large ? "text-sm" : "text-[8px] md:text-[9px]", isWanted ? "text-white/50" : "text-black")} style={{ textShadow: isWanted ? "none" : "1px 1px 1px rgba(255,255,255,0.2)" }}>Blu-ray</span>
          <span className={cn("font-bold italic", large ? "text-base" : "text-[8px] md:text-[10px]", isWanted ? "text-white/50" : "text-black")} style={{ textShadow: isWanted ? "none" : "1px 1px 1px rgba(255,255,255,0.2)" }}>3D</span>
        </div>
      </div>

      {/* Poster Image */}
      <div className="w-full flex-1 p-[2px] pt-0 pb-[2px] relative bg-sky-950 flex items-center justify-center">
        {posterPath ? (
          <img
            src={posterPath}
            alt={title}
            className="w-full h-full object-cover rounded-b-sm"
            referrerPolicy="no-referrer"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full rounded-b-sm flex items-center justify-center text-center p-2 bg-sky-900 border border-sky-400/20">
             <span className={cn("text-white/30 font-bold leading-tight", large ? "text-lg" : "text-xs")}>{title}</span>
          </div>
        )}
      </div>

      {/* Glossy Overlay */}
      <div className="absolute inset-0 rounded-sm pointer-events-none"
           style={{
             background: "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 40%, rgba(255,255,255,0) 100%)"
           }}>
      </div>
    </>
  );
}

interface BluRayCaseProps {
  key?: React.Key;
  id: string;
  posterPath: string;
  title: string;
  isWanted?: boolean;
  onClick?: () => void;
  className?: string;
}

export function BluRayCase({ id, posterPath, title, isWanted, onClick, className }: BluRayCaseProps) {
  return (
    <motion.div
      layoutId={`case-${id}`}
      onClick={onClick}
      className={cn(
        "relative w-[110px] h-[150px] md:w-[130px] md:h-[180px] rounded-sm cursor-pointer group overflow-hidden flex flex-col",
        isWanted
          ? "opacity-50 border-dashed border-2 border-sky-400/50 bg-transparent grayscale-[30%]"
          : "bg-sky-900 border-r-4 border-sky-400/20 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.8)] ring-1 ring-white/10",
        className
      )}
      whileHover={{ y: -8, scale: 1.05 }}
      title={title}
    >
      <CaseFace posterPath={posterPath} title={title} isWanted={isWanted} />
    </motion.div>
  );
}
