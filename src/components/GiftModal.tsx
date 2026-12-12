/**
 * Scene 6 – Gift popup  (triggers Scene 7 – celebration)
 * ------------------------------------------------------
 * Blurred backdrop, wiggling gift, badge and "Claim Wishes ♥".
 * Focus trap, Esc to close, close button, click-outside to close.
 */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { celebrate } from '../lib/confetti';
import { useFocusTrap, useScrollLock } from '../lib/hooks';
import { getUi } from '../lib/i18n';
import { getPreset } from '../lib/presets';
import { useWish } from '../lib/wish';
import { CloseIcon, GiftArt } from './Icons';

interface Props {
  open: boolean;
  onClose: () => void;
  onClaim: () => void;
  contained?: boolean;
}

export default function GiftModal({ open, onClose, onClaim, contained = false }: Props) {
  const { wish } = useWish();
  const t = getUi(wish.lang);
  const preset = getPreset(wish.occasion);
  const reduced = !!useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useFocusTrap(ref, open && !contained, onClose);
  useScrollLock(open && !contained);

  const claim = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    celebrate(
      { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
      reduced,
      preset.confettiPalette,
    );
    onClaim();
  };

  if (typeof document === 'undefined') return null;

  const modal = (
    <AnimatePresence>
      {open && (
        <motion.div
          className={`${contained ? 'absolute' : 'fixed'} inset-0 z-[85] grid place-items-center bg-[rgba(70,25,35,.32)] p-5 backdrop-blur-md`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.6, delay: 0.15 } }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gift-title"
            aria-describedby="gift-text"
            className="shadow-card relative w-full max-w-[360px] rounded-[26px] bg-white px-6 pt-9 pb-6 text-center sm:px-8"
            initial={{ opacity: 0, scale: reduced ? 1 : 0.85, y: reduced ? 0 : 20 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 22 } }}
            exit={{ opacity: 0, scale: reduced ? 1 : 0.92, transition: { duration: 0.45 } }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="icon-btn text-muted hover:bg-blush/40 absolute top-2 right-2"
            >
              <CloseIcon size={18} />
            </button>

            <div className="animate-wiggle mx-auto mb-3 w-fit">
              <GiftArt size={64} />
            </div>

            <h2 id="gift-title" className="font-display text-wine text-[clamp(1.3rem,5vw,1.6rem)] leading-tight font-bold">
              {wish.giftTitle}
            </h2>
            <p id="gift-text" className="font-body text-muted mt-3 text-[1.08rem] leading-relaxed italic">
              {wish.giftText}
            </p>

            <span className="font-display text-gold-deep mt-5 inline-flex items-center gap-2 rounded-lg border border-[#ecd28f] bg-[#fff8e6] px-3.5 py-1.5 text-[0.7rem] font-semibold tracking-[0.2em]">
              <span aria-hidden>✦</span>
              {wish.giftBadge}
              <span aria-hidden>✦</span>
            </span>

            <button type="button" onClick={claim} data-autofocus className="btn-rose mt-6 w-full text-base">
              {t.giftButton}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return contained ? modal : createPortal(modal, document.body);
}
