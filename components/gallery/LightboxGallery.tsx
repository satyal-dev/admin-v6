import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ICONS } from '../../constants';
import { ThumbnailStrip, LightboxItem } from './ThumbnailStrip';

interface LightboxGalleryProps {
  items: LightboxItem[];
  initialIndex?: number;
  onClose: () => void;
  className?: string;
}

const transitionConfig = { duration: 0.22, ease: 'easeOut' as const };

export const LightboxGallery: React.FC<LightboxGalleryProps> = ({
  items,
  initialIndex = 0,
  onClose,
  className = '',
}) => {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(0);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const pointerStart = useRef<number | null>(null);

  const handleNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  const handlePrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, onClose]);

  useEffect(() => {
    if (!items.length) return;
    const preloadIndexes = [activeIndex - 1, activeIndex + 1];
    preloadIndexes.forEach((idx) => {
      if (idx >= 0 && idx < items.length) {
        const img = new Image();
        img.src = items[idx].processed_url;
      }
    });
  }, [activeIndex, items]);

  if (!items.length) return null;

  const handleSelect = (index: number) => {
    setDirection(index > activeIndex ? 1 : -1);
    setActiveIndex(index);
  };

  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === overlayRef.current) {
      onClose();
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointerStart.current = event.clientX;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStart.current === null) return;
    const delta = event.clientX - pointerStart.current;
    pointerStart.current = null;
    if (delta > 60) {
      handlePrev();
    } else if (delta < -60) {
      handleNext();
    }
  };

  const activeItem = items[activeIndex];
  const animationVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 320 : -320,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({
      x: dir > 0 ? -320 : 320,
      opacity: 0,
    }),
  };

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm ${className}`}
      onClick={handleOverlayClick}
    >
      <button
        ref={closeButtonRef}
        aria-label="Close gallery"
        onClick={onClose}
        className="absolute top-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-slate-900/80 text-slate-100 shadow-lg shadow-black/40 transition-colors hover:bg-slate-800"
      >
        <ICONS.X size={20} />
      </button>
      <div className="relative w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div
          className="relative h-[60vh] min-h-[340px] rounded-[32px] bg-slate-900/80 backdrop-blur-xl border border-slate-800/70 overflow-hidden shadow-2xl shadow-black/50"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            pointerStart.current = null;
          }}
        >
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={activeItem.id}
              custom={direction}
              variants={animationVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={transitionConfig}
              className="absolute inset-0 flex items-center justify-center"
            >
              {activeItem.kind === 'video' ? (
                <video
                  src={activeItem.processed_url}
                  controls
                  className="h-full w-full object-contain bg-black"
                />
              ) : (
                <img
                  src={activeItem.processed_url}
                  alt={`Gallery image ${activeIndex + 1}`}
                  className="h-full w-full object-cover"
                />
              )}
            </motion.div>
          </AnimatePresence>
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/80 text-slate-100 p-3 shadow-2xl shadow-black/30 hover:bg-slate-800"
            aria-label="Previous media"
          >
            <ICONS.ChevronLeft size={24} />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/80 text-slate-100 p-3 shadow-2xl shadow-black/30 hover:bg-slate-800"
            aria-label="Next media"
          >
            <ICONS.ChevronRight size={24} />
          </button>
        </div>
        <ThumbnailStrip items={items} activeIndex={activeIndex} onSelect={handleSelect} />
      </div>
    </div>
  );
};
