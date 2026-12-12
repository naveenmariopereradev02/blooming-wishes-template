/**
 * Feature flags driven by Vite build-time environment variables.
 * Optional integrations stay disabled with a clear one-line explanation when unconfigured.
 */

const cloudName = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME ?? '').trim();
const uploadPreset = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET ?? '').trim();
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export const flags = {
  cloudinary: {
    enabled: Boolean(cloudName && uploadPreset),
    cloudName,
    uploadPreset,
    reason: 'Cloud uploads disabled: set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to include photos/voice in shared links.',
  },
  supabase: {
    enabled: Boolean(supabaseUrl && supabaseAnonKey),
    url: supabaseUrl,
    anonKey: supabaseAnonKey,
    reason: 'Replies & guest wishes disabled: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable.',
  },
} as const;
