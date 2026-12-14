/**
 * SavedWishesModal – private "My Created" drawer showing wishes created on this device.
 * Lets users revisit, copy share links, re-edit, or delete saved wishes.
 */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap, useScrollLock } from '../lib/hooks';
import { getPreset } from '../lib/presets';
import { getShareUrlFromEncoded, useSavedWishes, type SavedWish } from '../lib/savedWishes';
import { THEME_META } from '../lib/wish';
import { CloseIcon } from './Icons';

interface Props {
  open: boolean;
  onClose: () => void;
  onEditWish: (item: SavedWish) => void;
  onCreateNew: () => void;
}

export default function SavedWishesModal({ open, onClose, onEditWish, onCreateNew }: Props) {
  const { items, remove } = useSavedWishes();
  const reduced = !!useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useFocusTrap(panelRef, open, onClose);
  useScrollLock(open);

  if (typeof document === 'undefined') return null;

  const copyLink = async (item: SavedWish) => {
    const url = getShareUrlFromEncoded(item.encoded);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 2200);
    } catch {
      window.prompt('Copy your wish link:', url);
    }
  };

  const formatDate = (ts: number) => {
    try {
      return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ts));
    } catch {
      return '';
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[92] flex items-end justify-center bg-[rgba(35,15,22,0.45)] p-0 backdrop-blur-sm sm:items-center sm:p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="saved-wishes-title"
            className="bg-cream shadow-card flex max-h-[88svh] w-full max-w-xl flex-col overflow-hidden rounded-t-[26px] border border-white/80 sm:rounded-[26px]"
            initial={{ opacity: 0, y: reduced ? 0 : 24 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } }}
            exit={{ opacity: 0, y: reduced ? 0 : 16, transition: { duration: 0.18 } }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-black/5 bg-white/75 px-5 py-4 sm:px-6">
              <div>
                <h2 id="saved-wishes-title" className="font-display text-wine text-lg font-bold sm:text-xl">
                  My Created Wishes
                </h2>
                <p className="font-body text-muted text-sm italic">
                  Drafts auto-save as you type · stored privately in this browser ({items.length})
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close My Created wishes"
                data-autofocus
                className="icon-btn text-muted hover:bg-blush/50 shrink-0"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
              {items.length === 0 ? (
                <div className="rounded-2xl border border-black/8 bg-white/70 px-5 py-8 text-center">
                  <p className="font-display text-wine text-base font-semibold">No saved wishes yet</p>
                  <p className="font-body text-muted mt-1 text-sm italic">
                    Every wish you save or copy in the Studio appears right here so you can edit or re-send it anytime.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onCreateNew();
                    }}
                    className="btn-rose mt-4 !min-h-[44px] px-5 py-2 text-sm"
                  >
                    Create Your First Wish
                  </button>
                </div>
              ) : (
                <ul className="space-y-3">
                  {items.map((item) => {
                    const preset = getPreset(item.occasion);
                    const themeMeta = THEME_META.find((t) => t.id === item.theme) ?? THEME_META[0];
                    const copied = copiedId === item.id;
                    return (
                      <li
                        key={item.id}
                        className="rounded-2xl border border-black/8 bg-white/80 p-3.5 shadow-xs transition-colors hover:bg-white"
                      >
                        <div className="flex items-start gap-3">
                          <span
                            aria-hidden
                            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--color-cream)] text-xl shadow-xs"
                          >
                            {preset.emoji}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-display text-wine truncate text-sm font-bold">
                                {item.callName}
                              </span>
                              <span
                                aria-hidden
                                title={themeMeta.name}
                                className="h-3 w-3 shrink-0 rounded-full border border-white shadow-xs"
                                style={{ backgroundColor: themeMeta.rose }}
                              />
                              <span
                                className={`font-display ml-auto shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                  item.status === 'draft'
                                    ? 'border border-[#ecd28f] bg-[#fff8e6] text-[#7a5206]'
                                    : 'border border-rose/20 bg-blush/50 text-rose-dark'
                                }`}
                              >
                                {item.status === 'draft' ? 'Draft' : 'Shared'}
                              </span>
                            </div>
                            <p className="font-body text-ink/80 truncate text-sm italic">{item.treeScript}</p>
                            <p className="font-body text-muted mt-0.5 text-xs">{formatDate(item.savedAt)}</p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-black/5 pt-2.5">
                          <button
                            type="button"
                            onClick={() => onEditWish(item)}
                            className="font-display text-wine border-wine/20 hover:bg-blush/40 min-h-[44px] rounded-full border bg-white px-4 text-xs font-semibold transition-colors"
                          >
                            {item.status === 'draft' ? 'Continue Editing' : 'Edit'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void copyLink(item)}
                            className="btn-rose !min-h-[44px] px-4 py-1.5 text-xs"
                          >
                            {copied ? '✓ Copied!' : 'Copy Link'}
                          </button>
                          <button
                            type="button"
                            onClick={() => remove(item.id)}
                            aria-label={`Delete saved wish for ${item.callName}`}
                            className="font-body text-muted hover:text-rose-dark ml-auto min-h-[44px] px-2 text-xs underline"
                          >
                            Delete
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
