/**
 * Scene 4 – Beautiful Memories
 * ----------------------------
 * Frosted glass card + responsive photo grid with a staggered fade-up.
 * Photos are auto-listed from /public/memories (see vite.config.ts).
 */
import { motion, useReducedMotion } from 'framer-motion';
import { useMemo, useState } from 'react';
import files from 'virtual:memories';
import { config } from '../config';
import { getUi } from '../lib/i18n';
import { useWish } from '../lib/wish';
import Lightbox, { type Photo } from './Lightbox';

export function usePhotos(): Photo[] {
  const { wish } = useWish();
  return useMemo(() => {
    if (wish.photoUrls && wish.photoUrls.length > 0) {
      return wish.photoUrls.map((src, i) => ({
        src,
        alt: `A beautiful memory with ${wish.callName}, photo ${i + 1}`,
      }));
    }
    if (wish.previewPhotos.length > 0) return wish.previewPhotos;
    const ordered = config.photos.order.length
      ? config.photos.order.filter((f) => files.includes(f))
      : files;
    return ordered.map((file, i) => ({
      src: `/memories/${encodeURIComponent(file)}`,
      alt: config.photos.captions[file] ?? `A beautiful memory with ${wish.callName}, photo ${i + 1}`,
    }));
  }, [wish.photoUrls, wish.previewPhotos, wish.callName]);
}

export default function Memories({ contained = false }: { contained?: boolean }) {
  const { wish } = useWish();
  const t = getUi(wish.lang);
  const reduced = useReducedMotion();
  const photos = usePhotos();
  const [open, setOpen] = useState<number | null>(null);

  if (wish.hideMemories || photos.length === 0) return null;

  return (
    <section
      id={contained ? undefined : 'memories'}
      aria-labelledby={contained ? undefined : 'memories-title'}
      className={`relative z-20 ${contained ? 'px-3 py-6' : 'px-4 py-10 sm:px-6 sm:py-16'}`}
    >
      <motion.div
        className={`glass mx-auto w-full max-w-3xl ${contained ? 'p-3.5' : 'p-4 sm:p-7'}`}
        initial={{ opacity: 0, y: reduced || contained ? 0 : 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: contained ? 0.2 : 0.8, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <header className="mb-4 flex items-baseline justify-between gap-3 sm:mb-6">
          <h2
            id={contained ? undefined : 'memories-title'}
            className={`font-display text-wine leading-tight font-bold ${contained ? 'text-base' : 'text-[clamp(1.2rem,4.6vw,1.8rem)]'}`}
          >
            {wish.memoriesTitle}
          </h2>
          <span className="font-body text-muted shrink-0 rounded-full bg-white/60 px-3 py-1 text-sm whitespace-nowrap italic">
            {photos.length} {photos.length === 1 ? t.photoWord : t.photosWord}
          </span>
        </header>

        <ul className={`grid grid-cols-2 gap-2.5 ${contained ? '' : 'min-[400px]:grid-cols-3 sm:gap-4'}`}>
          {photos.map((p, i) => (
            <motion.li
              key={p.src}
              initial={{ opacity: 0, y: reduced ? 0 : 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: (i % 6) * 0.09, duration: 0.6, ease: 'easeOut' }}
            >
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`Open photo ${i + 1} of ${photos.length}`}
                className="group bg-blush/40 relative block aspect-square w-full overflow-hidden rounded-2xl shadow-[0_8px_20px_-10px_rgba(122,31,43,.35)]"
              >
                <img
                  src={p.src}
                  alt={p.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_22%] transition-transform duration-500 group-hover:scale-105"
                />
                <span aria-hidden className="absolute inset-0 rounded-2xl ring-1 ring-white/50 ring-inset" />
              </button>
            </motion.li>
          ))}
        </ul>
      </motion.div>

      <Lightbox photos={photos} index={open} onChange={setOpen} contained={contained} />
    </section>
  );
}
