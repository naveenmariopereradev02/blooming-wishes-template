/**
 * SchedulePicker – Phase 6 Studio control for setting an optional unlock date/time + timezone.
 * Includes a "Preview anyway" bypass toggle and an explicit client-side soft-lock notice.
 */
import { useMemo } from 'react';
import {
  COMMON_TIMEZONES,
  getLocalTimeZone,
  isUnlockPending,
  localDateTimeToUtcIso,
  utcIsoToLocalInput,
} from '../lib/schedule';
import { useWish } from '../lib/wish';

interface Props {
  previewAnyway: boolean;
  onTogglePreviewAnyway: (bypass: boolean) => void;
}

export default function SchedulePicker({ previewAnyway, onTogglePreviewAnyway }: Props) {
  const { wish, updateWish } = useWish();

  const localTz = useMemo(() => getLocalTimeZone(), []);
  const selectedTz = wish.unlockTz || localTz;

  const tzOptions = useMemo(() => {
    const set = new Set<string>([localTz, selectedTz, ...COMMON_TIMEZONES]);
    return Array.from(set);
  }, [localTz, selectedTz]);

  const inputValue = useMemo(() => {
    if (!wish.unlockAt) return '';
    return utcIsoToLocalInput(wish.unlockAt, selectedTz);
  }, [wish.unlockAt, selectedTz]);

  const handleDateTimeChange = (rawLocal: string) => {
    if (!rawLocal) {
      updateWish({ unlockAt: undefined, unlockTz: undefined });
      onTogglePreviewAnyway(false);
      return;
    }
    const iso = localDateTimeToUtcIso(rawLocal, selectedTz);
    if (iso) {
      updateWish({ unlockAt: iso, unlockTz: selectedTz });
    }
  };

  const handleTimeZoneChange = (nextTz: string) => {
    if (inputValue) {
      const iso = localDateTimeToUtcIso(inputValue, nextTz);
      updateWish({ unlockTz: nextTz, ...(iso ? { unlockAt: iso } : {}) });
    } else {
      updateWish({ unlockTz: nextTz });
    }
  };

  const setTomorrowMidnight = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const pad = (n: number) => String(n).padStart(2, '0');
    const localStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T00:00`;
    const iso = localDateTimeToUtcIso(localStr, selectedTz);
    if (iso) updateWish({ unlockAt: iso, unlockTz: selectedTz });
  };

  const clearSchedule = () => {
    updateWish({ unlockAt: undefined, unlockTz: undefined });
    onTogglePreviewAnyway(false);
  };

  const isFutureLock = isUnlockPending(wish.unlockAt);

  return (
    <div className="rounded-2xl border border-black/8 bg-white/65 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-wine text-xs font-semibold tracking-wider uppercase">
          Scheduled Unlock (Optional)
        </span>
        {wish.unlockAt && (
          <button
            type="button"
            onClick={clearSchedule}
            className="font-body text-rose-dark min-h-[36px] text-sm underline"
          >
            Clear schedule
          </button>
        )}
      </div>

      <p className="font-body text-muted mt-1 text-sm leading-snug italic">
        Hide the wish behind a live countdown until a chosen date, time, and timezone.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="wc-unlock-dt" className="font-display text-wine-soft mb-1 block text-[11px] font-semibold uppercase">
            Unlock Date &amp; Time
          </label>
          <input
            id="wc-unlock-dt"
            type="datetime-local"
            value={inputValue}
            onChange={(e) => handleDateTimeChange(e.target.value)}
            className="font-body text-ink border-wine/15 focus:border-rose min-h-[44px] w-full rounded-xl border bg-white/90 px-3 py-2 text-sm outline-none"
          />
        </div>

        <div>
          <label htmlFor="wc-unlock-tz" className="font-display text-wine-soft mb-1 block text-[11px] font-semibold uppercase">
            Timezone
          </label>
          <select
            id="wc-unlock-tz"
            value={selectedTz}
            onChange={(e) => handleTimeZoneChange(e.target.value)}
            className="font-body text-ink border-wine/15 focus:border-rose min-h-[44px] w-full rounded-xl border bg-white/90 px-3 py-2 text-sm outline-none"
          >
            {tzOptions.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={setTomorrowMidnight}
          className="font-display text-wine border-wine/20 hover:bg-blush/40 min-h-[38px] rounded-full border bg-white px-3 text-xs font-semibold transition-colors"
        >
          Tomorrow 00:00
        </button>

        {isFutureLock && (
          <label className="font-body text-ink flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-black/10 bg-white/80 px-3 text-xs font-medium">
            <input
              type="checkbox"
              checked={previewAnyway}
              onChange={(e) => onTogglePreviewAnyway(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-rose)]"
            />
            <span>Preview anyway (bypass lock in Studio)</span>
          </label>
        )}
      </div>

      <div
        role="note"
        className="mt-3 rounded-xl border border-[#ecd28f] bg-[#fff8e6] px-3 py-2 text-xs leading-snug text-[#7a5206]"
      >
        <strong>Soft lock (client-side only):</strong> This countdown is for surprise timing only and is not
        cryptographically secure (a recipient could inspect the URL or change their device clock).
      </div>
    </div>
  );
}
