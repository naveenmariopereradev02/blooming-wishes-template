/**
 * App – orchestrates the 8 scenes and the Wish Creator Studio:
 *   pull (1) → splash (2) → main page: tree (3) · memories (4) · message (5)
 *   → gift popup (6) → celebration (7)
 * Scene 0 (link preview) lives in index.html meta tags + /public/og-envelope.png.
 */
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import memoryFiles from 'virtual:memories';
import Controls from './components/Controls';
import GiftModal from './components/GiftModal';
import { HeartDefs } from './components/GlossyHeart';
import Memories from './components/Memories';
import MessageCard from './components/MessageCard';
import Petals from './components/Petals';
import PullRelease from './components/PullRelease';
import Splash from './components/Splash';
import TreeScene from './components/TreeScene';
import WishCreator from './components/WishCreator';
import { config } from './config';
import { useScrollLock } from './lib/hooks';
import { getUi } from './lib/i18n';
import { useWish } from './lib/wish';

type Stage = 'pull' | 'splash' | 'main';

export default function App() {
  const { wish, isSharedLink } = useWish();
  const t = getUi(wish.lang);

  const [stage, setStage] = useState<Stage>('pull');
  const [bloomed, setBloomed] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [creatorOpen, setCreatorOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.search.includes('create=1') || window.location.hash === '#create';
  });

  // Lock scroll until the tree has finished blooming
  useScrollLock(!bloomed);

  // Warm & decode memory photos during the splash so scrolling never stalls
  useEffect(() => {
    if (stage !== 'splash') return;
    memoryFiles.slice(0, 6).forEach((file) => {
      const img = new Image();
      img.src = `/memories/${encodeURIComponent(file)}`;
      img.decode?.().catch(() => {});
    });
  }, [stage]);

  // Always start at the top when the main page appears
  useEffect(() => {
    if (stage === 'main') window.scrollTo(0, 0);
  }, [stage]);

  const toSplash = useCallback(() => setStage('splash'), []);
  const toMain = useCallback(() => setStage((s) => (s === 'splash' ? 'main' : s)), []);
  const onBloomed = useCallback(() => setBloomed(true), []);

  const handlePreview = useCallback(() => {
    setCreatorOpen(false);
    setGiftOpen(false);
    setCelebrated(false);
    setBloomed(false);
    setStage('pull');
    setRunKey((k) => k + 1);
  }, []);

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;

  return (
    <>
      <HeartDefs />
      <Controls
        dark={stage === 'splash'}
        hidden={stage === 'pull'}
        showCreator={config.showCreatorButton && !isSharedLink && stage !== 'splash'}
        onOpenCreator={() => setCreatorOpen(true)}
      />

      {/* Scenes 1 & 2 are fixed overlays that cross-fade away */}
      <AnimatePresence>
        {stage === 'pull' && <PullRelease key={`pull-${runKey}`} onLaunch={toSplash} />}
        {stage === 'splash' && <Splash key={`splash-${runKey}`} onDone={toMain} />}
      </AnimatePresence>

      {/* Scenes 3–7 */}
      {stage === 'main' && (
        <motion.main
          key={`main-${runKey}`}
          className="bg-warm relative min-h-[100svh] overflow-x-clip"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.15 }}
        >
          <Petals count={celebrated ? (isMobile ? 10 : 24) : isMobile ? 6 : 14} />

          {/* Sticky "Blooming Wishes" title */}
          <header
            className="pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center"
            style={{
              paddingTop: 'max(18px, calc(env(safe-area-inset-top) + 12px))',
              paddingBottom: 18,
              background: 'linear-gradient(to bottom, color-mix(in srgb, var(--color-cream) 92%, transparent) 30%, transparent)',
            }}
          >
            <motion.h1
              className="font-display text-wine text-[clamp(1rem,3.6vw,1.35rem)] font-semibold tracking-wide"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              {t.treeTitle}
            </motion.h1>
          </header>

          <TreeScene bloomed={bloomed} onBloomed={onBloomed} />
          <Memories />
          <MessageCard
            onOpenGift={() => setGiftOpen(true)}
            celebrated={celebrated}
            isSharedLink={isSharedLink}
            onOpenCreator={() => setCreatorOpen(true)}
          />

          <GiftModal
            open={giftOpen}
            onClose={() => setGiftOpen(false)}
            onClaim={() => {
              setCelebrated(true);
              setGiftOpen(false);
            }}
          />
        </motion.main>
      )}

      <WishCreator open={creatorOpen} onClose={() => setCreatorOpen(false)} onPreview={handlePreview} />
    </>
  );
}
