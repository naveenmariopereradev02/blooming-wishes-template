import { flags } from '../lib/flags';
import { isAllowedUrl } from '../lib/codec';

export interface UploadOptions {
  resourceType?: 'image' | 'video' | 'auto';
  onProgress?: (percent: number) => void;
}

export interface UploadService {
  readonly enabled: boolean;
  readonly disabledReason: string;
  upload(file: File | Blob, options?: UploadOptions): Promise<string>;
}

/**
 * Cloudinary unsigned upload stub (implemented for Phase 3/7).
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

    options?.onProgress?.(10);
    const res = await fetch(endpoint, { method: 'POST', body });
    if (!res.ok) {
      throw new Error(`Upload failed (${res.status})`);
    }
    const data: unknown = await res.json();
    const url =
      data && typeof data === 'object' && 'secure_url' in data
        ? (data as { secure_url?: unknown }).secure_url
        : undefined;
    if (!isAllowedUrl(url)) {
      throw new Error('Upload returned a disallowed URL.');
    }
    options?.onProgress?.(100);
    return url;
  },
};
