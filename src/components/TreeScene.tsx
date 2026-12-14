/**
 * Scene 3 layout – title, glass greeting card and the blooming tree.
 * Desktop: card left, tree right.  Mobile: tree on top, card below (one screen).
 */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { getUi } from '../lib/i18n';
import { getPreset } from '../lib/presets';
import { useWish } from '../lib/wish';
import BirthdayCake from './BirthdayCake';
import BloomTree from './BloomTree';
import ChristmasTree from './ChristmasTree';
import { ChevronIcon } from './Icons';
import {
  AnniversaryCenterpiece,
  GraduationCenterpiece,
  ValentinesCenterpiece,
} from './OccasionCenterpieces';

interface Props {
  bloomed: boolean;
  onBloomed: () => void;
  contained?: boolean;
  hasTopControls?: boolean;
}

export default function TreeScene({ bloomed, onBloomed, contained = false, hasTopControls = false }: Props) {
  const { wish } = useWish();
  const ui = getUi(wish.lang);
  const preset = getPreset(wish.occasion);
  const nonLatin = wish.lang && wish.lang !== 'en';
  const reduced = useReducedMotion();

  return (
    <section
      aria-label={ui.treeTitle}
      className={
        contained
          ? 'relative mx-auto grid w-full grid-rows-[auto_auto] items-center gap-3 px-4 pt-3 pb-10'
          : `relative mx-auto grid min-h-[100svh] w-full max-w-6xl grid-rows-[1fr_auto] items-center gap-3 px-4 sm:px-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:grid-rows-1 md:gap-8 ${
              hasTopControls
                ? 'pt-[max(106px,calc(env(safe-area-inset-top)+98px))] sm:pt-[max(64px,calc(env(safe-area-inset-top)+56px))]'
                : 'pt-[max(64px,calc(env(safe-area-inset-top)+56px))]'
            }`
      }
      style={
        contained
          ? undefined
          : {
              paddingBottom: 'max(84px, calc(env(safe-area-inset-bottom) + 76px))',
            }
      }
    >
      {/* Tree – stacked at top on mobile; fixed gentle backdrop on right for desktop (matches sample scroll layering) */}
      <div
        className={
          contained
            ? 'relative z-[5] flex items-end justify-center'
            : 'relative z-[5] flex h-full min-h-0 items-end justify-center md:pointer-events-none md:fixed md:inset-x-0 md:top-0 md:h-[100svh]'
        }
      >
        <div
          className={
            contained
              ? 'flex w-full items-end justify-center'
              : 'flex h-full w-full max-w-6xl items-end justify-center md:justify-end md:px-8 md:pb-[2svh]'
          }
        >
          {(() => {
            const artCls = contained
              ? 'h-[255px] w-auto max-w-full'
              : 'h-[min(54svh,520px)] w-auto max-w-full md:h-[min(84svh,700px)] md:max-w-[56vw]';
            switch (preset.centerpiece) {
              case 'cake':
                return <BirthdayCake onBloomed={onBloomed} instant={contained} className={artCls} />;
              case 'christmas-tree':
                return <ChristmasTree onBloomed={onBloomed} instant={contained} className={artCls} />;
              case 'graduation':
                return <GraduationCenterpiece onBloomed={onBloomed} instant={contained} className={artCls} />;
              case 'anniversary':
                return <AnniversaryCenterpiece onBloomed={onBloomed} instant={contained} className={artCls} />;
              case 'valentines':
                return <ValentinesCenterpiece onBloomed={onBloomed} instant={contained} className={artCls} />;
              case 'heart-tree':
              default:
                return (
                  <BloomTree
                    onBloomed={onBloomed}
                    tones={preset.heartTones}
                    instant={contained}
                    className={
                      contained
                        ? 'h-[245px] w-auto max-w-full'
                        : 'h-[min(52svh,500px)] w-auto max-w-full md:h-[min(82svh,680px)] md:max-w-[56vw]'
                    }
                  />
                );
            }
          })()}
        </div>
      </div>

      {/* Glass greeting card */}
      <motion.div
        className={
          contained
            ? 'glass relative z-10 mx-auto w-full px-5 py-4'
            : 'glass relative z-10 mx-auto w-full max-w-sm px-6 py-5 sm:px-8 sm:py-7 md:mx-0 md:mb-[6svh] md:self-end'
        }
        initial={{ opacity: 0, y: reduced || contained ? 0 : 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: contained ? 0 : 0.6, duration: contained ? 0.2 : 1, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <p className="font-body text-muted text-[clamp(0.9rem,3.4vw,1.05rem)] italic">{ui.treeKicker}</p>
        <p
          className="font-script text-rose my-1 leading-[1.08]"
          style={{
            fontSize: contained
              ? nonLatin
                ? '1.65rem'
                : '2.35rem'
              : nonLatin
                ? 'clamp(1.6rem, min(6.5vw, 6svh), 2.5rem)'
                : 'clamp(2.5rem, min(10vw, 9svh), 4.1rem)',
            textShadow: '0 2px 12px rgba(217,68,82,.15)',
          }}
        >
          {wish.treeScript}
        </p>
        <p className="font-body text-ink/70 text-[clamp(0.9rem,3.4vw,1.05rem)]">{ui.treeSubline}</p>
      </motion.div>

      {/* "scroll for memories" pill – appears once the tree has bloomed */}
      <AnimatePresence>
        {bloomed && !contained && (
          <motion.a
            href="#memories"
            className="glass font-body text-wine-soft absolute left-1/2 z-10 inline-flex min-h-[44px] -translate-x-1/2 items-center gap-1.5 !rounded-full px-5 text-sm tracking-[0.12em] whitespace-nowrap uppercase"
            style={{ bottom: 'max(18px, calc(env(safe-area-inset-bottom) + 12px))' }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            {ui.scrollPill}
            <span className="animate-float inline-block">
              <ChevronIcon dir="down" size={16} />
            </span>
          </motion.a>
        )}
      </AnimatePresence>
    </section>
  );
}
