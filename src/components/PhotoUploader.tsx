/**
 * PhotoUploader – Phase 3 photo manager for WishCreator.
 * • Compresses photos client-side (canvas → WebP, max 1000 px, q ≈ 0.8), max 6 photos.
 * • Uploads via `uploadService` (Cloudinary unsigned preset) and stores HTTPS URLs only.
 * • Shows live progress bars, thumbnail removal, and retryable error states.
 * • When Cloudinary env vars are missing, falls back to local-only preview with a clear notice.
 */
import { useEffect, useRef, useState } from 'react';
import { compressImageToWebp, MAX_UPLOAD_PHOTOS } from '../lib/image';
import { useWish } from '../lib/wish';
import { uploadService } from '../services/upload';
import { CloseIcon } from './Icons';

interface UploadTask {
  id: string;
  file: File;
  previewUrl: string;
  status: 'compressing' | 'uploading' | 'error';
  progress: number;
  error?: string;
}

export default function PhotoUploader() {
  const { wish, updateWish, setPreviewFiles, clearPreviewPhotos } = useWish();
  const cloudEnabled = uploadService.enabled;

  const [tasks, setTasks] = useState<UploadTask[]>([]);
  const [limitNotice, setLimitNotice] = useState<string | null>(null);

  const photoUrlsRef = useRef<string[]>(wish.photoUrls ?? []);
  photoUrlsRef.current = wish.photoUrls ?? [];

  const controllersRef = useRef<Map<string, AbortController>>(new Map());
  const previewUrlsRef = useRef<Set<string>>(new Set());

  // Clean up object URLs and abort pending uploads on unmount
  useEffect(() => {
    return () => {
      controllersRef.current.forEach((c) => c.abort());
      controllersRef.current.clear();
      previewUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      previewUrlsRef.current.clear();
    };
  }, []);

  const savedUrls = wish.photoUrls ?? [];
  const activeCount = tasks.filter((t) => t.status !== 'error').length;
  const totalSlotsUsed = cloudEnabled ? savedUrls.length + activeCount : wish.previewPhotos.length;
  const remainingSlots = Math.max(0, MAX_UPLOAD_PHOTOS - totalSlotsUsed);

  const runUpload = async (task: UploadTask) => {
    const controller = new AbortController();
    controllersRef.current.set(task.id, controller);

    try {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: 'compressing', progress: 15, error: undefined } : t)),
      );
      const compressed = await compressImageToWebp(task.file, 1000, 0.8);
      if (controller.signal.aborted) return;

      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: 'uploading', progress: 25 } : t)));
      const url = await uploadService.upload(compressed, {
        resourceType: 'image',
        signal: controller.signal,
        onProgress: (pct) => {
          const scaled = Math.min(99, 25 + Math.round(pct * 0.74));
          setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, progress: scaled } : t)));
        },
      });
      if (controller.signal.aborted) return;

      const nextUrls = [...photoUrlsRef.current, url].slice(0, MAX_UPLOAD_PHOTOS);
      photoUrlsRef.current = nextUrls;
      updateWish({ photoUrls: nextUrls });

      URL.revokeObjectURL(task.previewUrl);
      previewUrlsRef.current.delete(task.previewUrl);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      if (controller.signal.aborted) return;
      const msg = err instanceof Error ? err.message : 'Upload failed.';
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, status: 'error', progress: 0, error: msg } : t)),
      );
    } finally {
      controllersRef.current.delete(task.id);
    }
  };

  const handleSelectFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setLimitNotice(null);

    const images = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (images.length === 0) return;

    if (!cloudEnabled) {
      if (images.length > MAX_UPLOAD_PHOTOS) {
        setLimitNotice(`Showing first ${MAX_UPLOAD_PHOTOS} photos (max ${MAX_UPLOAD_PHOTOS} per wish).`);
      }
      setPreviewFiles(fileList);
      return;
    }

    if (remainingSlots <= 0) {
      setLimitNotice(`Maximum ${MAX_UPLOAD_PHOTOS} photos reached. Remove one to add another.`);
      return;
    }

    const picked = images.slice(0, remainingSlots);
    if (images.length > remainingSlots) {
      setLimitNotice(`Up to ${MAX_UPLOAD_PHOTOS} photos per wish — ${images.length - remainingSlots} extra skipped.`);
    }

    const newTasks: UploadTask[] = picked.map((file, i) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);
      return {
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl,
        status: 'compressing',
        progress: 10,
      };
    });

    setTasks((prev) => [...prev, ...newTasks]);
    newTasks.forEach((task) => {
      void runUpload(task);
    });
  };

  const removeSavedPhoto = (index: number) => {
    const next = savedUrls.filter((_, i) => i !== index);
    photoUrlsRef.current = next;
    updateWish({ photoUrls: next.length > 0 ? next : undefined });
    setLimitNotice(null);
  };

  const dismissTask = (id: string) => {
    controllersRef.current.get(id)?.abort();
    controllersRef.current.delete(id);
    setTasks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        previewUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((t) => t.id !== id);
    });
  };

  const clearAll = () => {
    controllersRef.current.forEach((c) => c.abort());
    controllersRef.current.clear();
    previewUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    previewUrlsRef.current.clear();
    setTasks([]);
    setLimitNotice(null);
    photoUrlsRef.current = [];
    updateWish({ photoUrls: undefined });
    clearPreviewPhotos();
  };

  const hasAnyPhotos = savedUrls.length > 0 || wish.previewPhotos.length > 0 || tasks.length > 0;

  return (
    <div className="rounded-2xl border border-black/8 bg-white/65 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-display text-wine text-xs font-semibold tracking-wider uppercase">
          Photos (Optional · max {MAX_UPLOAD_PHOTOS})
        </span>
        <div className="flex items-center gap-3">
          {!wish.hideMemories && (
            <span className="font-body text-muted text-xs italic">
              {totalSlotsUsed} / {MAX_UPLOAD_PHOTOS}
            </span>
          )}
          {hasAnyPhotos && (
            <button
              type="button"
              onClick={clearAll}
              className="font-body text-rose-dark min-h-[36px] text-sm underline"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Explicit fallback notice when Cloudinary env vars are missing */}
      {!cloudEnabled && (
        <div
          role="status"
          className="mt-2 rounded-xl border border-[#ecd28f] bg-[#fff8e6] px-3 py-2 text-xs leading-snug text-[#7a5206]"
        >
          <p className="font-display font-semibold">Local preview only — photos won&apos;t appear in shared links.</p>
          <p className="font-body mt-0.5 opacity-90">{uploadService.disabledReason}</p>
        </div>
      )}

      {cloudEnabled && (
        <p className="font-body text-muted mt-1 text-sm leading-snug italic">
          Photos are compressed automatically (WebP, max 1000 px) and saved as shareable URLs in your link.
        </p>
      )}

      <label className="font-body text-ink mt-2 flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={Boolean(wish.hideMemories)}
          onChange={(e) => updateWish({ hideMemories: e.target.checked })}
          className="h-4 w-4 accent-[var(--color-rose)]"
        />
        <span>Skip photos (hide Memories gallery)</span>
      </label>

      {!wish.hideMemories && (
        <>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={cloudEnabled && remainingSlots <= 0}
            aria-label="Choose up to 6 memory photos"
            onChange={(e) => {
              handleSelectFiles(e.target.files);
              e.target.value = '';
            }}
            className="font-body text-ink mt-1.5 block w-full text-sm disabled:opacity-50 file:mr-3 file:min-h-[40px] file:cursor-pointer file:rounded-full file:border-0 file:bg-[var(--color-blush)] file:px-4 file:py-1.5 file:font-semibold file:text-[var(--color-wine)]"
          />

          {limitNotice && (
            <p role="status" className="font-body text-wine-soft mt-2 text-xs italic">
              {limitNotice}
            </p>
          )}

          {/* Uploaded shareable photo thumbnails */}
          {savedUrls.length > 0 && (
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Uploaded photos">
              {savedUrls.map((url, idx) => (
                <li key={url} className="group relative aspect-square overflow-hidden rounded-xl border border-black/10 bg-white">
                  <img src={url} alt={`Uploaded memory ${idx + 1}`} className="h-full w-full object-cover" loading="lazy" />
                  <button
                    type="button"
                    onClick={() => removeSavedPhoto(idx)}
                    aria-label={`Remove photo ${idx + 1}`}
                    className="absolute top-1 right-1 grid h-7 w-7 place-items-center rounded-full bg-black/65 text-white transition-colors hover:bg-[var(--color-rose)]"
                  >
                    <CloseIcon size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Local-only thumbnails when Cloudinary is disabled */}
          {!cloudEnabled && wish.previewPhotos.length > 0 && (
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Local preview photos">
              {wish.previewPhotos.map((p, idx) => (
                <li key={p.src} className="relative aspect-square overflow-hidden rounded-xl border border-black/10 bg-white">
                  <img src={p.src} alt={p.alt || `Local photo ${idx + 1}`} className="h-full w-full object-cover" />
                </li>
              ))}
            </ul>
          )}

          {/* In-flight upload progress & error states */}
          {tasks.length > 0 && (
            <ul className="mt-3 space-y-2" aria-live="polite">
              {tasks.map((t) => (
                <li
                  key={t.id}
                  className={`flex items-center gap-3 rounded-xl border px-2.5 py-2 ${
                    t.status === 'error'
                      ? 'border-rose/35 bg-rose/5'
                      : 'border-black/10 bg-white/80'
                  }`}
                >
                  <img
                    src={t.previewUrl}
                    alt=""
                    aria-hidden
                    className="h-10 w-10 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-ink truncate text-xs font-medium">{t.file.name}</p>
                    {t.status === 'error' ? (
                      <p role="alert" className="font-body text-rose-dark text-xs">
                        {t.error ?? 'Upload failed.'}
                      </p>
                    ) : (
                      <>
                        <div
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={t.progress}
                          aria-label={`Uploading ${t.file.name}`}
                          className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-black/10"
                        >
                          <div
                            className="h-full rounded-full bg-[var(--color-rose)] transition-[width] duration-150"
                            style={{ width: `${t.progress}%` }}
                          />
                        </div>
                        <p className="font-body text-muted mt-0.5 text-[11px] italic">
                          {t.status === 'compressing' ? 'Compressing to WebP…' : `Uploading… ${t.progress}%`}
                        </p>
                      </>
                    )}
                  </div>
                  {t.status === 'error' ? (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void runUpload(t)}
                        className="font-display text-wine border-wine/20 min-h-[36px] rounded-full border bg-white px-2.5 text-xs font-semibold hover:bg-blush/40"
                      >
                        Retry
                      </button>
                      <button
                        type="button"
                        onClick={() => dismissTask(t.id)}
                        aria-label={`Dismiss failed upload ${t.file.name}`}
                        className="text-muted hover:text-wine grid h-9 w-9 place-items-center rounded-full"
                      >
                        <CloseIcon size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => dismissTask(t.id)}
                      aria-label={`Cancel upload ${t.file.name}`}
                      className="text-muted hover:text-wine grid h-9 w-9 shrink-0 place-items-center rounded-full"
                    >
                      <CloseIcon size={14} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
