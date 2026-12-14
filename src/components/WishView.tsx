/**
 * WishView – reusable 8-scene wish renderer shared by the main page and the Studio live preview.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import memoryFiles from 'virtual:memories';
import { config } from '../config';
import { useScrollLock } from '../lib/hooks';
import { getUi } from '../lib/i18n';
import { useMusic } from '../lib/music';
import { isUnlockPending } from '../lib/schedule';
import { useWish } from '../lib/wish';
import Controls from './Controls';
import CountdownLock from './CountdownLock';
import GiftModal from './GiftModal';
import { SoundIcon } from './Icons';
import Memories from './Memories';
import MessageCard from './MessageCard';
import Petals from './Petals';
import PullRelease from './PullRelease';
import Splash from './Splash';
import TreeScene from './TreeScene';

export type WishStage = 'pull' | 'splash' | 'main';

interface Props {
  preview?: boolean;
  stage?: WishStage;
  onStageChange?: (s: WishStage) => void;
  onOpenCreator?: () => void;
  onOpenSaved?: () => void;
  savedCount?: number;
  bypassLock?: boolean;
}

export default function WishView({
  preview = false,
  stage: controlledStage,
  onStageChange,
  onOpenCreator,
  onOpenSaved,
  savedCount,
  bypassLock = false,
}: Props) {
  const { wish, isSharedLink } = useWish();
  const music = useMusic();
  const t = getUi(wish.lang);

  const [internalStage, setInternalStage] = useState<WishStage>(preview ? 'main' : 'pull');
  const stage = controlledStage ?? internalStage;
  const setStage = useCallback(
    (next: WishStage) => {
      if (controlledStage === undefined) setInternalStage(next);
      onStageChange?.(next);
    },
    [controlledStage, onStageChange],
  );

  const [bloomed, setBloomed] = useState(preview);
  const [giftOpen, setGiftOpen] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setNowMs(Date.now());
  }, [wish.unlockAt]);

  const locked = !bypassLock && isUnlockPending(wish.unlockAt, nowMs);

  // Lock page scroll until the countdown finishes AND the tree has finished blooming (full-screen mode only)
  useScrollLock(!preview && !locked && !bloomed);

  // Warm & decode memory photos during the splash so scrolling never stalls
  useEffect(() => {
    if (preview || stage !== 'splash') return;
    const srcs =
      wish.photoUrls && wish.photoUrls.length > 0
        ? wish.photoUrls
        : memoryFiles.slice(0, 6).map((file) => `/memories/${encodeURIComponent(file)}`);
    srcs.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.decode?.().catch(() => {});
    });
  }, [preview, stage, wish.photoUrls]);

  // Always start at the top when the main page appears
  useEffect(() => {
    if (!preview && stage === 'main') window.scrollTo(0, 0);
  }, [preview, stage]);

  const toSplash = useCallback(() => setStage('splash'), [setStage]);
  const toMain = useCallback(() => {
    if (stage === 'splash') setStage('main');
  }, [stage, setStage]);
  const onBloomed = useCallback(() => setBloomed(true), []);

  const isMobile = preview || (typeof window !== 'undefined' && window.innerWidth < 640);
  const showCreatorBar = !preview && config.showCreatorButton && !isSharedLink;

  const content = locked && wish.unlockAt ? (
    <CountdownLock
      unlockAt={wish.unlockAt}
      unlockTz={wish.unlockTz}
      onUnlocked={() => setNowMs(Date.now() + 1000)}
      contained={preview}
      onOpenCreator={onOpenCreator}
    />
  ) : (
    <>
      {!preview && (
        <Controls
          dark={stage === 'splash'}
          hidden={stage === 'pull'}
          showCreator={config.showCreatorButton && !isSharedLink && stage !== 'splash'}
          onOpenCreator={onOpenCreator}
          onOpenSaved={onOpenSaved}
          savedCount={savedCount}
        />
      )}

      {/* Scenes 1 & 2 */}
      <AnimatePresence>
        {stage === 'pull' && (
          <PullRelease key="pull" onLaunch={toSplash} contained={preview} hasTopControls={showCreatorBar} />
        )}
        {stage === 'splash' && <Splash key="splash" onDone={toMain} contained={preview} />}
      </AnimatePresence>

      {/* Scenes 3–7 */}
      {stage === 'main' && (
        <motion.main
          key="main"
          className={`bg-warm relative overflow-x-clip ${preview ? 'min-h-full' : 'min-h-[100svh]'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: preview ? 0.2 : 0.9, delay: preview ? 0 : 0.15 }}
        >
          <Petals count={celebrated ? (isMobile ? 10 : 24) : isMobile ? 6 : 14} contained={preview} />

          {/* Sticky title */}
          <header
            className={`pointer-events-none inset-x-0 top-0 z-30 flex justify-center ${
              preview
                ? 'sticky pt-3.5 pb-2 lg:pt-8 lg:pb-2.5'
                : `fixed pb-[18px] ${
                    showCreatorBar
                      ? 'pt-[max(66px,calc(env(safe-area-inset-top)+60px))] sm:pt-[max(18px,calc(env(safe-area-inset-top)+12px))]'
                      : 'pt-[max(18px,calc(env(safe-area-inset-top)+12px))]'
                  }`
            }`}
            style={{
              background:
                'linear-gradient(to bottom, color-mix(in srgb, var(--color-cream) 92%, transparent) 30%, transparent)',
            }}
          >
            <motion.h1
              className={`font-display text-wine font-semibold tracking-wide ${
                preview ? 'text-sm' : 'text-[clamp(1rem,3.6vw,1.35rem)]'
              }`}
              initial={{ opacity: 0, y: preview ? 0 : -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: preview ? 0 : 0.4, duration: preview ? 0.2 : 0.8 }}
            >
              {t.treeTitle}
            </motion.h1>
          </header>

          <TreeScene bloomed={bloomed} onBloomed={onBloomed} contained={preview} hasTopControls={showCreatorBar} />
          <Memories contained={preview} />
          <MessageCard
            onOpenGift={() => setGiftOpen(true)}
            celebrated={celebrated}
            isSharedLink={isSharedLink}
            onOpenCreator={onOpenCreator}
            contained={preview}
          />
        </motion.main>
      )}

      <GiftModal
        open={giftOpen}
        onClose={() => setGiftOpen(false)}
        onClaim={() => {
          setCelebrated(true);
          setGiftOpen(false);
        }}
        contained={preview}
      />
    </>
  );

  if (!preview) return content;

  return (
    <div
      data-theme={wish.theme === 'rose' ? undefined : wish.theme}
      lang={wish.lang ?? 'en'}
      className="bg-warm relative h-full w-full overflow-hidden"
    >
      {music.available && !locked && (
        <button
          type="button"
          onClick={music.toggleMute}
          aria-label={!music.playing || music.muted ? 'Unmute music' : 'Mute music'}
          aria-pressed={music.playing && !music.muted}
          className={`icon-btn absolute top-2.5 right-2.5 z-50 !min-h-[40px] !min-w-[40px] border backdrop-blur-md transition-colors lg:top-7 ${
            stage === 'splash'
              ? 'border-white/25 bg-white/15 text-white hover:bg-white/25'
              : 'border-white/80 bg-white/75 text-wine hover:bg-white/95'
          }`}
        >
          <SoundIcon muted={!music.playing || music.muted} />
        </button>
      )}
      <div className="h-full w-full overflow-y-auto overflow-x-hidden overscroll-contain">{content}</div>
    </div>
  );
}
