/**
 * Photo lightbox – swipe (touch/mouse drag), arrow keys, Esc, focus trap.
 */
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap, useScrollLock } from '../lib/hooks';
import { ChevronIcon, CloseIcon } from './Icons';

export interface Photo {
  src: string;
  alt: string;
}

interface Props {
  photos: Photo[];
  index: number | null;
  onChange: (i: number | null) => void;
  contained?: boolean;
}

export default function Lightbox({ photos, index, onChange, contained = false }: Props) {
  const open = index !== null;
  const ref = useRef<HTMLDivElement>(null);
  const [dir, setDir] = useState(0);

  const close = () => onChange(null);
  const go = (delta: number) => {
    if (index === null) return;
    setDir(delta);
    onChange((index + delta + photos.length) % photos.length);
  };

  useFocusTrap(ref, open && !contained, close);
  useScrollLock(open && !contained);

  useEffect(() => {
    if (!open || contained) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -70 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 70 || info.velocity.x > 400) go(-1);
  };

  if (typeof document === 'undefined') return null;

  const modal = (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${index + 1} of ${photos.length}`}
          className={`${contained ? 'absolute' : 'fixed'} inset-0 z-[90] flex items-center justify-center bg-[rgba(30,10,16,.88)] backdrop-blur-md`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.img
              key={photos[index].src}
              src={photos[index].src}
              alt={photos[index].alt}
              custom={dir}
              className="max-h-[82svh] max-w-[92vw] touch-pan-y rounded-2xl object-contain shadow-2xl select-none"
              initial={{ opacity: 0, x: dir * 80 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -80 }}
              transition={{ duration: 0.3 }}
              drag={photos.length > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={onDragEnd}
              draggable={false}
            />
          </AnimatePresence>

          <button
            type="button"
            onClick={close}
            aria-label="Close photo"
            data-autofocus
            className="icon-btn absolute bg-white/15 text-white hover:bg-white/25"
            style={{ top: 'max(14px, env(safe-area-inset-top))', right: 'max(14px, env(safe-area-inset-right))' }}
          >
            <CloseIcon />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous photo"
                className="icon-btn absolute top-1/2 left-2 -translate-y-1/2 bg-white/15 text-white hover:bg-white/25 sm:left-6"
              >
                <ChevronIcon dir="left" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next photo"
                className="icon-btn absolute top-1/2 right-2 -translate-y-1/2 bg-white/15 text-white hover:bg-white/25 sm:right-6"
              >
                <ChevronIcon />
              </button>
            </>
          )}

          <p
            className="font-body absolute inset-x-0 text-center text-sm tracking-widest text-white/75"
            style={{ bottom: 'max(18px, env(safe-area-inset-bottom))' }}
            aria-live="polite"
          >
            {index + 1} / {photos.length}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return contained ? modal : createPortal(modal, document.body);
}
