import { flags } from '../lib/flags';
import { isAllowedUrl } from '../lib/codec';

export interface UploadOptions {
  resourceType?: 'image' | 'video' | 'auto';
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

export interface UploadService {
  readonly enabled: boolean;
  readonly disabledReason: string;
  upload(file: File | Blob, options?: UploadOptions): Promise<string>;
}

function extractErrorMessage(raw: string, status: number): string {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      'error' in parsed &&
      parsed.error &&
      typeof parsed.error === 'object' &&
      'message' in parsed.error &&
      typeof (parsed.error as { message?: unknown }).message === 'string'
    ) {
      return (parsed.error as { message: string }).message;
    }
  } catch {
    /* ignore non-JSON body */
  }
  return `Upload failed (${status})`;
}

function parseSecureUrl(data: unknown): string {
  const url =
    data && typeof data === 'object' && 'secure_url' in data
      ? (data as { secure_url?: unknown }).secure_url
      : undefined;
  if (!isAllowedUrl(url)) {
    throw new Error('Upload returned a disallowed URL.');
  }
  return url;
}

/**
 * Cloudinary unsigned upload client (used by Phase 3 photos & Phase 7 voice messages).
 * Rejects cleanly when `VITE_CLOUDINARY_*` env vars are missing.
 */
export const uploadService: UploadService = {
  get enabled() {
    return flags.cloudinary.enabled;
  },
  get disabledReason() {
    return flags.cloudinary.reason;
  },
  async upload(file: File | Blob, options?: UploadOptions): Promise<string> {
    if (!flags.cloudinary.enabled) {
      throw new Error(flags.cloudinary.reason);
    }

    const resourceType = options?.resourceType ?? 'auto';
    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(flags.cloudinary.cloudName)}/${resourceType}/upload`;
    const body = new FormData();
    body.append('file', file);
    body.append('upload_preset', flags.cloudinary.uploadPreset);

    // Prefer XMLHttpRequest in browser for real byte-level upload progress
    if (typeof XMLHttpRequest !== 'undefined') {
      return new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', endpoint);

        const onAbort = () => xhr.abort();
        if (options?.signal) {
          if (options.signal.aborted) {
            reject(new Error('Upload cancelled.'));
            return;
          }
          options.signal.addEventListener('abort', onAbort, { once: true });
        }

        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable && ev.total > 0) {
            const pct = Math.min(99, Math.max(1, Math.round((ev.loaded / ev.total) * 100)));
            options?.onProgress?.(pct);
          }
        };

        xhr.onload = () => {
          options?.signal?.removeEventListener('abort', onAbort);
          if (xhr.status < 200 || xhr.status >= 300) {
            reject(new Error(extractErrorMessage(xhr.responseText, xhr.status)));
            return;
          }
          try {
            const data: unknown = JSON.parse(xhr.responseText);
            const url = parseSecureUrl(data);
            options?.onProgress?.(100);
            resolve(url);
          } catch (err) {
            reject(err instanceof Error ? err : new Error('Invalid upload response.'));
          }
        };

        xhr.onerror = () => {
          options?.signal?.removeEventListener('abort', onAbort);
          reject(new Error('Network error while uploading. Check your connection and try again.'));
        };

        xhr.onabort = () => {
          options?.signal?.removeEventListener('abort', onAbort);
          reject(new Error('Upload cancelled.'));
        };

        options?.onProgress?.(5);
        xhr.send(body);
      });
    }

    options?.onProgress?.(10);
    const res = await fetch(endpoint, { method: 'POST', body, signal: options?.signal });
    if (!res.ok) {
      throw new Error(extractErrorMessage(await res.text(), res.status));
    }
    const url = parseSecureUrl(await res.json());
    options?.onProgress?.(100);
    return url;
  },
};
