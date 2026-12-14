/**
 * WishCreator – interactive studio modal for customizing themes, names, messages,
 * previewing local photos, copying shareable `?w=` links, and exporting `config.ts`.
 */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDebouncedValue, useFocusTrap, useScrollLock } from '../lib/hooks';
import { getPresetText, getUi, LANGUAGES } from '../lib/i18n';
import { applyPreset, OCCASION_PRESETS } from '../lib/presets';
import { hasWishEdits, saveWishEntry } from '../lib/savedWishes';
import { isUnlockPending } from '../lib/schedule';
import { DEFAULT_WISH, encodeWishToUrl, generateConfigTs, THEME_META, useWish, WishOverrideProvider } from '../lib/wish';
import type { LangCode, OccasionId } from '../types/wish';
import { CloseIcon } from './Icons';
import MusicPicker from './MusicPicker';
import PhotoUploader from './PhotoUploader';
import SchedulePicker from './SchedulePicker';
import WishView, { type WishStage } from './WishView';

interface Props {
  open: boolean;
  onClose: () => void;
  editingId?: string | null;
  onSaved?: (id: string) => void;
  onResetEdit?: () => void;
}

export default function WishCreator({ open, onClose, editingId, onSaved, onResetEdit }: Props) {
  const { wish, updateWish, resetWish } = useWish();
  const debouncedWish = useDebouncedValue(wish, 150);
  const autoSaveWish = useDebouncedValue(wish, 500);
  const ui = getUi(wish.lang);
  const activeLang: LangCode = wish.lang ?? 'en';
  const activeOccasion: OccasionId = wish.occasion ?? 'birthday';
  const reduced = !!useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  const [linesText, setLinesText] = useState(() => wish.messageLines.join('\n'));
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [autoSavedAt, setAutoSavedAt] = useState<number | null>(null);
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const [previewStage, setPreviewStage] = useState<WishStage>('main');
  const [previewAnyway, setPreviewAnyway] = useState(false);

  // Sync textarea when opened or reset
  useEffect(() => {
    if (open) setLinesText(wish.messageLines.join('\n'));
    else setAutoSavedAt(null);
  }, [open, wish.messageLines]);

  // Auto-save unfinished edits as a private draft every 500ms so closing the tab never loses work
  useEffect(() => {
    if (!open || !hasWishEdits(autoSaveWish, DEFAULT_WISH)) return;
    const id = saveWishEntry(autoSaveWish, DEFAULT_WISH, { existingId: editingId ?? undefined, status: 'draft' });
    if (id !== editingId) onSaved?.(id);
    setAutoSavedAt(Date.now());
  }, [open, autoSaveWish, editingId, onSaved]);

  useFocusTrap(panelRef, open, onClose);
  useScrollLock(open);

  if (typeof document === 'undefined') return null;

  const commitLines = (raw: string) => {
    setLinesText(raw);
    const parsed = raw
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    updateWish({ messageLines: parsed.length ? parsed : ['Happy Birthday!'] });
  };

  /** Convenience: fills headlines cleanly from a recipient nickname */
  const applyCallName = (name: string) => {
    const clean = name.trim() || 'Friend';
    const baseTree = getPresetText(activeOccasion, activeLang).treeScript.replace(/[!,.\s]+$/, '');
    const isChristmas = activeOccasion === 'christmas';
    updateWish({
      callName: name,
      treeScript: `${baseTree}, ${clean}`,
      memoriesTitle: isChristmas ? `Christmas Memories with ${clean}` : `Beautiful Memories with ${clean}`,
      finalLine: isChristmas ? `Merry Christmas, ${clean} ✨` : `We love you, ${clean}. Always.`,
    });
  };

  const saveToHistory = () => {
    const id = saveWishEntry(wish, DEFAULT_WISH, { existingId: editingId ?? undefined, status: 'draft' });
    onSaved?.(id);
    setAutoSavedAt(Date.now());
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const copyShareLink = async () => {
    const id = saveWishEntry(wish, DEFAULT_WISH, { existingId: editingId ?? undefined, status: 'shared' });
    onSaved?.(id);
    setAutoSavedAt(Date.now());
    const url = encodeWishToUrl(wish);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('Copy your personalized birthday link:', url);
    }
  };

  const downloadConfig = () => {
    const blob = new Blob([generateConfigTs(wish)], { type: 'text/typescript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'config.ts';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const inputCls =
    'font-body text-ink border-wine/15 focus:border-rose w-full rounded-xl border bg-white/90 px-3.5 py-2.5 text-base outline-none transition-colors';
  const labelCls = 'font-display text-wine mb-1.5 block text-xs font-semibold tracking-wider uppercase';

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
            aria-labelledby="creator-title"
            className="bg-cream shadow-card flex h-[100dvh] max-h-[100dvh] w-full max-w-2xl flex-col overflow-hidden rounded-none border border-white/80 sm:h-[94svh] sm:max-h-[94svh] sm:rounded-[26px] lg:max-w-6xl"
            initial={{ opacity: 0, y: reduced ? 0 : 28 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } }}
            exit={{ opacity: 0, y: reduced ? 0 : 20, transition: { duration: 0.2 } }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-black/5 bg-white/70 px-4 py-2.5 sm:px-7 sm:py-3.5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 id="creator-title" className="font-display text-wine text-lg font-bold sm:text-xl">
                    {ui.studioTitle}
                  </h2>
                  {autoSavedAt && (
                    <span className="font-body text-muted rounded-full bg-blush/40 px-2.5 py-0.5 text-xs italic">
                      ✓ Draft auto-saved
                    </span>
                  )}
                </div>
                <p className={`font-body text-muted text-sm italic ${mobileTab === 'preview' ? 'hidden sm:block' : 'block'}`}>
                  {ui.studioSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close creator"
                data-autofocus
                className="icon-btn text-muted hover:bg-blush/50 shrink-0"
              >
                <CloseIcon size={18} />
              </button>
            </div>

            {/* Mobile Form / Preview Tabs */}
            <div
              role="tablist"
              aria-label="Studio view"
              className="grid grid-cols-2 border-b border-black/8 bg-white/60 p-1.5 lg:hidden"
            >
              {(['form', 'preview'] as const).map((tab) => {
                const selected = mobileTab === tab;
                return (
                  <button
                    key={tab}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls={`studio-panel-${tab}`}
                    onClick={() => setMobileTab(tab)}
                    className={`font-display min-h-[44px] rounded-xl text-xs font-semibold tracking-wide transition-all ${
                      selected
                        ? 'bg-[var(--color-rose)] text-white shadow-sm'
                        : 'text-[var(--color-wine-soft)] hover:bg-white/70'
                    }`}
                  >
                    {tab === 'form' ? ui.tabForm : ui.tabPreview}
                  </button>
                );
              })}
            </div>

            {/* Split Body: Form (left) | Phone-Frame Preview (right on lg+, tab on mobile) */}
            <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
              <div
                id="studio-panel-form"
                className={`${mobileTab === 'form' ? 'block' : 'hidden'} min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7 lg:block`}
              >
              {/* 0. Occasion Presets & Language */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <span className={labelCls}>{ui.occasionLabel}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {OCCASION_PRESETS.map((p) => {
                      const active = activeOccasion === p.id;
                      const label = getPresetText(p.id, activeLang).label;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => updateWish(applyPreset(p.id, activeLang, true))}
                          aria-pressed={active}
                          className={`font-display inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-all ${
                            active
                              ? 'border-rose bg-[var(--color-rose)] text-white shadow-sm'
                              : 'border-black/10 bg-white/75 text-[var(--color-ink)] hover:bg-white'
                          }`}
                        >
                          <span aria-hidden>{p.emoji}</span>
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className={labelCls}>{ui.languageLabel}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {LANGUAGES.map((l) => {
                      const active = activeLang === l.code;
                      return (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => updateWish(applyPreset(activeOccasion, l.code, false))}
                          aria-pressed={active}
                          className={`font-display inline-flex min-h-[44px] items-center rounded-full border px-3 text-xs font-semibold transition-all ${
                            active
                              ? 'border-rose bg-[var(--color-rose)] text-white shadow-sm'
                              : 'border-black/10 bg-white/75 text-[var(--color-ink)] hover:bg-white'
                          }`}
                        >
                          {l.native}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 1. Theme selector */}
              <div>
                <span className={labelCls}>Colour Theme</span>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {THEME_META.map((th) => {
                    const active = wish.theme === th.id;
                    return (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => updateWish({ theme: th.id })}
                        aria-pressed={active}
                        className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all ${
                          active
                            ? 'border-rose bg-white shadow-sm ring-2 ring-[var(--color-rose)]/25'
                            : 'border-black/10 bg-white/55 hover:bg-white/80'
                        }`}
                      >
                        <span
                          aria-hidden
                          className="h-6 w-6 shrink-0 rounded-full border border-white shadow-sm"
                          style={{ background: `linear-gradient(135deg, ${th.rose} 55%, ${th.gold} 100%)` }}
                        />
                        <span className="font-display text-ink text-xs font-semibold">{th.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Recipient & Headlines */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="wc-callname" className={labelCls}>
                    Nickname (fills greetings)
                  </label>
                  <input
                    id="wc-callname"
                    type="text"
                    value={wish.callName}
                    onChange={(e) => applyCallName(e.target.value)}
                    placeholder="e.g. Mom, Sarah, Alex"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="wc-splash-sub" className={labelCls}>
                    Splash Subtitle
                  </label>
                  <input
                    id="wc-splash-sub"
                    type="text"
                    value={wish.splashSubtitle}
                    onChange={(e) => updateWish({ splashSubtitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="wc-tree" className={labelCls}>
                    Tree Card Script
                  </label>
                  <input
                    id="wc-tree"
                    type="text"
                    value={wish.treeScript}
                    onChange={(e) => updateWish({ treeScript: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="wc-memories" className={labelCls}>
                    Memories Heading
                  </label>
                  <input
                    id="wc-memories"
                    type="text"
                    value={wish.memoriesTitle}
                    onChange={(e) => updateWish({ memoriesTitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* 3. Message Card */}
              <div className="space-y-4">
                <div>
                  <label htmlFor="wc-msg-title" className={labelCls}>
                    Message Card Title
                  </label>
                  <input
                    id="wc-msg-title"
                    type="text"
                    value={wish.messageTitle}
                    onChange={(e) => updateWish({ messageTitle: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label htmlFor="wc-msg-lines" className={labelCls}>
                    Birthday Letter (one line per reveal)
                  </label>
                  <textarea
                    id="wc-msg-lines"
                    rows={5}
                    value={linesText}
                    onChange={(e) => commitLines(e.target.value)}
                    className={`${inputCls} resize-y leading-relaxed`}
                  />
                </div>

                <div>
                  <label htmlFor="wc-sig" className={labelCls}>
                    Signature
                  </label>
                  <input
                    id="wc-sig"
                    type="text"
                    value={wish.signature}
                    onChange={(e) => updateWish({ signature: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* 4. Gift Modal & Closing Wish */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="wc-gift-title" className={labelCls}>
                    Gift Popup Title
                  </label>
                  <input
                    id="wc-gift-title"
                    type="text"
                    value={wish.giftTitle}
                    onChange={(e) => updateWish({ giftTitle: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="wc-gift-badge" className={labelCls}>
                    Gift Year Badge
                  </label>
                  <input
                    id="wc-gift-badge"
                    type="text"
                    value={wish.giftBadge}
                    onChange={(e) => updateWish({ giftBadge: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="wc-gift-text" className={labelCls}>
                    Gift Popup Note
                  </label>
                  <input
                    id="wc-gift-text"
                    type="text"
                    value={wish.giftText}
                    onChange={(e) => updateWish({ giftText: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="wc-final" className={labelCls}>
                    Closing Neon Wish
                  </label>
                  <input
                    id="wc-final"
                    type="text"
                    value={wish.finalLine}
                    onChange={(e) => updateWish({ finalLine: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* 5. Photos (Optional · Shareable via Cloudinary or Local Preview) */}
              <PhotoUploader />

              {/* 6. Background Music Picker (4 bundled CC0 tracks + optional local MP3) */}
              <MusicPicker />

              {/* 7. Scheduled Unlock (Optional countdown + timezone + bypass) */}
              <SchedulePicker previewAnyway={previewAnyway} onTogglePreviewAnyway={setPreviewAnyway} />
              </div>

              {/* Live Phone-Frame Preview */}
              <aside
                id="studio-panel-preview"
                aria-label={ui.livePreviewLabel}
                className={`${
                  mobileTab === 'preview' ? 'flex' : 'hidden'
                } min-h-0 flex-1 flex-col items-center justify-start gap-0 overflow-hidden border-black/8 bg-black/[0.03] p-0 lg:flex lg:w-[400px] lg:flex-none lg:gap-2.5 lg:border-l lg:px-4 lg:py-3 xl:w-[420px]`}
              >
                {/* Stage Switcher */}
                <div className="flex w-full shrink-0 flex-wrap items-center justify-center gap-1.5 border-b border-black/8 bg-white/80 px-2 py-1.5 lg:w-auto lg:border-0 lg:bg-transparent lg:p-0">
                  <div className="flex items-center gap-1 rounded-full border border-black/10 bg-white/85 p-1 shadow-xs">
                    {(
                      [
                        ['main', ui.stageWish],
                        ['splash', ui.stageSplash],
                        ['pull', ui.stageBow],
                      ] as const
                    ).map(([stageKey, label]) => {
                      const active = previewStage === stageKey;
                      return (
                        <button
                          key={stageKey}
                          type="button"
                          onClick={() => setPreviewStage(stageKey)}
                          aria-pressed={active}
                          className={`font-display min-h-[38px] rounded-full px-3 text-xs font-semibold transition-colors lg:min-h-[44px] lg:px-3.5 ${
                            active
                              ? 'bg-[var(--color-rose)] text-white shadow-xs'
                              : 'text-[var(--color-wine-soft)] hover:bg-black/5'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  {isUnlockPending(debouncedWish.unlockAt) && (
                    <button
                      type="button"
                      onClick={() => setPreviewAnyway((v) => !v)}
                      aria-pressed={previewAnyway}
                      className={`font-display min-h-[38px] rounded-full border px-3 text-xs font-semibold transition-colors lg:min-h-[44px] ${
                        previewAnyway
                          ? 'border-rose bg-white text-[var(--color-rose)]'
                          : 'border-black/10 bg-white/85 text-[var(--color-wine-soft)]'
                      }`}
                    >
                      {previewAnyway ? 'Show countdown' : 'Preview anyway'}
                    </button>
                  )}
                </div>

                {/* Edge-to-edge full mobile preview on <lg, phone bezel on lg+ */}
                <div className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-[var(--color-cream)] lg:max-h-[640px] lg:w-[340px] lg:rounded-[36px] lg:border-[8px] lg:border-[#21181c] lg:bg-[#21181c] lg:shadow-[0_24px_60px_-20px_rgba(33,24,28,0.45)]">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute top-2 left-1/2 z-50 hidden h-4 w-24 -translate-x-1/2 rounded-full bg-[#21181c] lg:block"
                  />
                  <div className="relative flex-1 overflow-hidden bg-[var(--color-cream)] lg:rounded-[28px]">
                    <WishOverrideProvider wish={debouncedWish}>
                      <WishView
                        preview
                        stage={previewStage}
                        onStageChange={setPreviewStage}
                        bypassLock={previewAnyway}
                      />
                    </WishOverrideProvider>
                  </div>
                </div>
              </aside>
            </div>

            {/* Footer Actions (hidden on mobile Live Preview tab so preview fills the screen) */}
            <div
              className={`${
                mobileTab === 'preview' ? 'hidden lg:flex' : 'flex'
              } flex-wrap items-center justify-between gap-2 border-t border-black/5 bg-white/80 px-4 py-2.5 sm:px-7 sm:py-3.5`}
            >
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={copyShareLink}
                  className="btn-rose !min-h-[44px] px-4 py-2 text-xs sm:px-5 sm:text-sm"
                >
                  {copied ? '✓ Saved & Copied!' : 'Copy Share Link'}
                </button>
                <button
                  type="button"
                  onClick={saveToHistory}
                  className="font-display text-wine border-wine/20 hover:bg-blush/40 min-h-[44px] rounded-full border bg-white px-3.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm"
                >
                  {savedNotice ? '✓ Draft Saved!' : 'Save Draft'}
                </button>
                <button
                  type="button"
                  onClick={downloadConfig}
                  className="font-display text-wine border-wine/20 hover:bg-blush/40 min-h-[44px] rounded-full border bg-white px-3.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm"
                >
                  Download config.ts
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  resetWish();
                  onResetEdit?.();
                  setAutoSavedAt(null);
                }}
                className="font-body text-muted hover:text-wine min-h-[44px] px-2.5 text-sm italic"
              >
                Reset
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
