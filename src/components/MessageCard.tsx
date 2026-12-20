/**
 * Scene 5 – Message card  (+ Scene 7 final line)
 * ----------------------------------------------
 * White rounded card: badge → title → lines fading in one by one → signature.
 * Below it, the red "Open your gift" pill. After the celebration the final
 * line appears under the card.
 */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { config } from '../config';
import { getUi } from '../lib/i18n';
import { useWish } from '../lib/wish';
import { GlossyHeart } from './GlossyHeart';
import { GiftIcon } from './Icons';

interface Props {
  onOpenGift: () => void;
  celebrated: boolean;
  isSharedLink?: boolean;
  onOpenCreator?: () => void;
  contained?: boolean;
}

export default function MessageCard({ onOpenGift, celebrated, isSharedLink, onOpenCreator, contained = false }: Props) {
  const { wish } = useWish();
  const t = getUi(wish.lang);
  const reduced = useReducedMotion();
  const y = reduced || contained ? 0 : 14;

  return (
    <section
      id={contained ? undefined : 'message'}
      aria-labelledby={contained ? undefined : 'message-title'}
      className={`relative z-20 flex flex-col items-center ${contained ? 'px-3 pt-4 pb-10' : 'px-4 pt-6 sm:px-6'}`}
      style={contained ? undefined : { paddingBottom: 'max(14svh, calc(env(safe-area-inset-bottom) + 80px))' }}
    >
      <motion.article
        className={`shadow-card relative w-full max-w-xl rounded-[28px] bg-white/95 text-center ${
          contained ? 'px-4 py-6' : 'px-5 py-8 sm:px-10 sm:py-11'
        }`}
        initial={contained ? 'show' : 'hidden'}
        animate={contained ? 'show' : undefined}
        whileInView={contained ? undefined : 'show'}
        viewport={{ once: true, amount: 0.15 }}
        variants={{
          hidden: { opacity: 0, y: reduced ? 0 : 40 },
          show: {
            opacity: 1,
            y: 0,
            transition: { duration: contained ? 0.15 : 0.8, ease: [0.2, 0.7, 0.2, 1], staggerChildren: reduced || contained ? 0 : 0.38, delayChildren: contained ? 0 : 0.3 },
          },
        }}
      >
        {/* Badge */}
        <motion.span
          variants={{ hidden: { opacity: 0, y }, show: { opacity: 1, y: 0 } }}
          className="font-body text-rose-dark border-rose/15 bg-blush/35 mx-auto inline-flex items-center gap-2 rounded-full border py-1 pr-3.5 pl-1.5 text-sm"
        >
          <span className="grid h-6 w-6 place-items-center rounded-full bg-white shadow-sm">
            <GlossyHeart tone="rose" size={15} />
          </span>
          {t.messageBadge}
        </motion.span>

        <motion.h2
          id={contained ? undefined : 'message-title'}
          variants={{ hidden: { opacity: 0, y }, show: { opacity: 1, y: 0, transition: { duration: contained ? 0.15 : 0.7 } } }}
          className={`font-display text-wine mt-4 mb-5 leading-tight font-bold ${
            contained ? 'text-xl' : 'text-[clamp(1.45rem,5.4vw,2.2rem)] sm:mb-7'
          }`}
        >
          {wish.messageTitle}
        </motion.h2>

        <div className="space-y-3.5 sm:space-y-4">
          {wish.messageLines.map((line, i) => (
            <motion.p
              key={i}
              variants={{ hidden: { opacity: 0, y }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: 'easeOut' } } }}
              className="font-body text-ink/80 text-[clamp(1.05rem,3.9vw,1.22rem)] leading-relaxed italic"
            >
              {line}
            </motion.p>
          ))}
        </div>

        <motion.p
          variants={{ hidden: { opacity: 0, y }, show: { opacity: 1, y: 0, transition: { duration: 0.9 } } }}
          className="font-display text-rose-dark mx-auto mt-7 max-w-lg text-[clamp(1.02rem,3.8vw,1.2rem)] leading-snug font-semibold text-balance italic sm:mt-9"
        >
          <span aria-hidden className="text-gold-deep">~ </span>
          {wish.signature}
          <span aria-hidden className="text-gold-deep"> ~</span>
        </motion.p>
      </motion.article>

      <motion.button
        type="button"
        onClick={onOpenGift}
        className="btn-rose mt-6 text-base sm:text-lg"
        initial={{ opacity: 0, y: reduced ? 0 : 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: reduced ? 0 : 0.5, duration: 0.6 }}
        aria-haspopup="dialog"
      >
        <GiftIcon />
        {t.giftCta}
      </motion.button>

      {/* Scene 7 – final line */}
      <AnimatePresence>
        {celebrated && (
          <motion.div
            className="relative mt-3 flex flex-col items-center gap-1.5 px-6 py-1.5 text-center"
            initial={{ opacity: 0, y: reduced ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 1.2, ease: 'easeOut' }}
            aria-live="polite"
          >
            {/* Ambient neon backlight */}
            <span
              aria-hidden
              className="animate-neon-pulse pointer-events-none absolute inset-0 -z-10 rounded-full blur-xl"
              style={{
                background: 'var(--neon-aura)',
              }}
            />

            <motion.span
              className="drop-shadow-[0_0_14px_rgba(255,61,119,0.55)]"
              animate={reduced ? {} : { scale: [1, 1.15, 1] }}
              transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <GlossyHeart tone="rose" size={34} />
            </motion.span>

            <div className="relative inline-block">
              <span
                aria-hidden
                className="font-script animate-neon-pulse pointer-events-none absolute inset-0 leading-tight text-[var(--neon-halo)] blur-[7px] select-none"
                style={{ fontSize: 'clamp(2.1rem, 8vw, 3.4rem)' }}
              >
                {wish.finalLine}
              </span>
              <p
                className="font-script neon-wish relative leading-tight"
                style={{ fontSize: 'clamp(2.1rem, 8vw, 3.4rem)' }}
              >
                {wish.finalLine}
              </p>
            </div>

            {isSharedLink && config.showCreatorButton && onOpenCreator && (
              <button
                type="button"
                onClick={onOpenCreator}
                className="glass font-display text-wine-soft hover:text-wine mt-4 inline-flex min-h-[44px] items-center gap-1.5 !rounded-full px-4 text-xs font-semibold tracking-wide transition-colors"
              >
                <span aria-hidden>✨</span>
                {t.createLikeThis}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* End-of-card creator brand credit */}
      {config.brand.enabled && (
        <motion.a
          href={config.brand.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${config.brand.name} portfolio`}
          className="glass font-display text-wine-soft hover:text-wine mt-8 inline-flex min-h-[40px] items-center gap-2 !rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-all hover:scale-[1.03] active:scale-[0.98]"
          initial={{ opacity: 0, y: reduced ? 0 : 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <img
            src={config.brand.logo}
            alt=""
            width={22}
            height={22}
            className="h-[22px] w-[22px] shrink-0 rounded-[6px]"
          />
          <span className="opacity-70">Made by</span>
          <span className="text-wine font-bold">{config.brand.name}</span>
          <span aria-hidden className="text-[11px] opacity-60">↗</span>
        </motion.a>
      )}
    </section>
  );
}
