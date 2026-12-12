/**
 * WishCreator – interactive studio modal for customizing themes, names, messages,
 * previewing local photos, copying shareable `?w=` links, and exporting `config.ts`.
 */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDebouncedValue, useFocusTrap, useScrollLock } from '../lib/hooks';
import { getPresetText, getUi, LANGUAGES } from '../lib/i18n';
import { useMusic } from '../lib/music';
import { applyPreset, OCCASION_PRESETS } from '../lib/presets';
import { encodeWishToUrl, generateConfigTs, THEME_META, useWish, WishOverrideProvider } from '../lib/wish';
import type { LangCode, OccasionId } from '../types/wish';
import { CloseIcon, SoundIcon } from './Icons';
import WishView, { type WishStage } from './WishView';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function WishCreator({ open, onClose }: Props) {
  const { wish, updateWish, setPreviewFiles, clearPreviewPhotos, resetWish } = useWish();
  const music = useMusic();
  const debouncedWish = useDebouncedValue(wish, 150);
  const ui = getUi(wish.lang);
  const activeLang: LangCode = wish.lang ?? 'en';
  const activeOccasion: OccasionId = wish.occasion ?? 'birthday';
  const reduced = !!useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  const [linesText, setLinesText] = useState(() => wish.messageLines.join('\n'));
  const [copied, setCopied] = useState(false);
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const [previewStage, setPreviewStage] = useState<WishStage>('main');

  // Sync textarea when opened or reset
  useEffect(() => {
    if (open) setLinesText(wish.messageLines.join('\n'));
  }, [open, wish.messageLines]);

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

  const copyShareLink = async () => {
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
            className="bg-cream shadow-card flex h-[94svh] max-h-[94svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[26px] border border-white/80 sm:rounded-[26px] lg:max-w-6xl"
            initial={{ opacity: 0, y: reduced ? 0 : 28 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } }}
            exit={{ opacity: 0, y: reduced ? 0 : 20, transition: { duration: 0.2 } }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-black/5 bg-white/70 px-5 py-3.5 sm:px-7">
              <div>
                <h2 id="creator-title" className="font-display text-wine text-lg font-bold sm:text-xl">
                  {ui.studioTitle}
                </h2>
                <p className="font-body text-muted text-sm italic">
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

              {/* 5. Local Photo Preview (Optional) */}
              <div className="rounded-2xl border border-black/8 bg-white/65 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-wine text-xs font-semibold tracking-wider uppercase">
                    Photos (Optional)
                  </span>
                  {wish.previewPhotos.length > 0 && (
                    <button
                      type="button"
                      onClick={clearPreviewPhotos}
                      className="font-body text-rose-dark text-sm underline"
                    >
                      Clear ({wish.previewPhotos.length})
                    </button>
                  )}
                </div>
                <p className="font-body text-muted mt-1 text-sm leading-snug italic">
                  Completely optional — leave empty or hide the gallery if you want a text-only wish. To share custom
                  photos permanently without cloud upload, drop them in <code className="text-xs not-italic">/public/memories</code>.
                </p>
                <label className="font-body text-ink mt-2.5 flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(wish.hideMemories)}
                    onChange={(e) => updateWish({ hideMemories: e.target.checked })}
                    className="h-4 w-4 accent-[var(--color-rose)]"
                  />
                  <span>Skip photos (hide Memories gallery)</span>
                </label>
                {!wish.hideMemories && (
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => setPreviewFiles(e.target.files)}
                    className="font-body text-ink mt-2 block w-full text-sm file:mr-3 file:min-h-[40px] file:cursor-pointer file:rounded-full file:border-0 file:bg-[var(--color-blush)] file:px-4 file:py-1.5 file:font-semibold file:text-[var(--color-wine)]"
                  />
                )}
              </div>

              {/* 6. Background Music (Optional · .mp3) */}
              <div className="rounded-2xl border border-black/8 bg-white/65 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-wine text-xs font-semibold tracking-wider uppercase">
                    Background Music (Optional · .mp3 · Loops)
                  </span>
                  {music.available && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={music.toggleMute}
                        aria-label={!music.playing || music.muted ? 'Unmute music' : 'Mute music'}
                        aria-pressed={music.playing && !music.muted}
                        className="font-display text-wine border-wine/20 hover:bg-blush/40 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border bg-white px-3.5 text-xs font-semibold transition-colors"
                      >
                        <SoundIcon muted={!music.playing || music.muted} />
                        {!music.playing || music.muted ? 'Unmute' : 'Mute'}
                      </button>
                      <button
                        type="button"
                        onClick={music.clearCustomFile}
                        className="font-body text-rose-dark min-h-[44px] px-1 text-sm underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <p className="font-body text-muted mt-1 text-sm leading-snug italic">
                  Completely optional — skip it if you prefer a silent wish. If you pick an{' '}
                  <code className="text-xs not-italic">.mp3</code>, it loops smoothly until muted or closed.
                </p>

                {music.trackName && (
                  <p className="font-body text-wine mt-2 flex items-center gap-2 text-sm font-medium">
                    <span className="inline-block h-2 w-2 rounded-full bg-[var(--color-rose)]" aria-hidden />
                    <span className="truncate">{music.trackName}</span>
                    <span className="text-muted shrink-0 text-xs italic">
                      ({music.playing && !music.muted ? 'playing · looping' : 'muted'})
                    </span>
                  </p>
                )}

                {music.loading && (
                  <p className="font-body text-muted mt-2 text-xs italic">Decoding MP3 for gapless loop…</p>
                )}

                {music.error && (
                  <p role="alert" className="font-body text-rose-dark mt-2 text-sm font-medium">
                    {music.error}
                  </p>
                )}

                <input
                  type="file"
                  accept=".mp3,audio/mpeg"
                  aria-label="Upload MP3 background music"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void music.loadCustomFile(file);
                    e.target.value = '';
                  }}
                  className="font-body text-ink mt-3 block w-full text-sm file:mr-3 file:min-h-[40px] file:cursor-pointer file:rounded-full file:border-0 file:bg-[var(--color-blush)] file:px-4 file:py-1.5 file:font-semibold file:text-[var(--color-wine)]"
                />
              </div>
              </div>

              {/* Live Phone-Frame Preview */}
              <aside
                id="studio-panel-preview"
                aria-label={ui.livePreviewLabel}
                className={`${
                  mobileTab === 'preview' ? 'flex' : 'hidden'
                } min-h-0 flex-1 flex-col items-center justify-start gap-3 overflow-y-auto border-black/8 bg-black/[0.03] px-4 py-4 lg:flex lg:w-[400px] lg:flex-none lg:justify-center lg:border-l xl:w-[420px]`}
              >
                {/* Stage Switcher */}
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
                        className={`font-display min-h-[44px] rounded-full px-3.5 text-xs font-semibold transition-colors ${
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

                {/* Phone Bezel */}
                <div className="relative flex min-h-[420px] w-[min(100%,340px)] flex-1 max-h-[620px] flex-col overflow-hidden rounded-[36px] border-[8px] border-[#21181c] bg-[#21181c] shadow-[0_24px_60px_-20px_rgba(33,24,28,0.45)] lg:h-[min(640px,74svh)] lg:flex-none">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute top-2 left-1/2 z-50 h-4 w-24 -translate-x-1/2 rounded-full bg-[#21181c]"
                  />
                  <div className="relative flex-1 overflow-hidden rounded-[28px] bg-[var(--color-cream)]">
                    <WishOverrideProvider wish={debouncedWish}>
                      <WishView preview stage={previewStage} onStageChange={setPreviewStage} />
                    </WishOverrideProvider>
                  </div>
                </div>
              </aside>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-black/5 bg-white/80 px-5 py-3.5 sm:px-7">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={copyShareLink}
                  className="btn-rose !min-h-[44px] px-5 py-2 text-xs sm:text-sm"
                >
                  {copied ? '✓ Link Copied!' : 'Copy Share Link'}
                </button>
                <button
                  type="button"
                  onClick={downloadConfig}
                  className="font-display text-wine border-wine/20 hover:bg-blush/40 min-h-[44px] rounded-full border bg-white px-4 text-xs font-semibold transition-colors sm:text-sm"
                >
                  Download config.ts
                </button>
              </div>

              <button
                type="button"
                onClick={resetWish}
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
