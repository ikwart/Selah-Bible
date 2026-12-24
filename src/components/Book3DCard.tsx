import { useState } from 'react';
import { BibleBook } from '../types/bible';

interface Book3DCardProps {
  book: BibleBook;
  onSelect: (book: BibleBook) => void;
}

/**
 * Tactile hardware-accelerated CSS 3D Bible book showcase.
 * Desktop uses hover tilt; mobile/touch uses gentle press/tilt feedback without blocking taps.
 */
export function Book3DCard({ book, onSelect }: Book3DCardProps) {
  const [tilted, setTilted] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect(book)}
      onTouchStart={() => setTilted(true)}
      onTouchEnd={() => setTilted(false)}
      onTouchCancel={() => setTilted(false)}
      onFocus={() => setTilted(true)}
      onBlur={() => setTilted(false)}
      className="group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded-xl active:scale-[0.985] transition-transform"
    >
      <div className="book-stage py-3 pl-2 pr-4">
        <div
          data-tilted={tilted ? 'true' : 'false'}
          className="book-volume relative aspect-[3/4] w-full rounded-r-lg rounded-l-[3px] shadow-md group-hover:shadow-xl flex flex-col justify-between p-5 text-white overflow-hidden"
          style={{
            background: `linear-gradient(155deg, ${book.coverTone} 0%, #0f172a 115%)`,
          }}
        >
          {/* Subtle spine ridge shadow */}
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/45 via-white/10 to-transparent"
          />
          {/* Subtle gilded page edge hint on right */}
          <span
            aria-hidden="true"
            className="absolute inset-y-1.5 right-0 w-1.5 rounded-r bg-gradient-to-r from-stone-200/80 to-stone-400/60"
          />

          <div className="relative z-10 pl-2 flex items-center justify-between text-[11px] tracking-wide text-white/80">
            <span>{book.division}</span>
            <span className="font-mono tabular-nums">{book.chapters} ch</span>
          </div>

          <div className="relative z-10 pl-2">
            <div
              className="mb-3 h-[1.5px] w-10 opacity-90"
              style={{ backgroundColor: book.coverAccent }}
            />
            <h3 className="font-display text-2xl font-medium leading-tight text-white">
              {book.name}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-white/80 line-clamp-3">
              {book.summary}
            </p>
          </div>

          <div className="relative z-10 pl-2 pt-3 border-t border-white/15 flex items-center justify-between text-[11px] text-white/85">
            <span className="capitalize">{book.originalLanguage}</span>
            <span>{book.hasDemoPassages ? 'Sample ready' : 'Overview'}</span>
          </div>
        </div>
      </div>
    </button>
  );
}
