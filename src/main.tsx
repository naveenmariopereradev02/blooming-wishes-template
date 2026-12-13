/**
 * Entry point – mounts the app and fades out the boot loader once fonts
 * (and the first scene) are ready.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { MusicProvider } from './lib/music';
import { WishProvider } from './lib/wish';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WishProvider>
      <MusicProvider>
        <App />
      </MusicProvider>
    </WishProvider>
  </StrictMode>,
);

// Gentle loading state: wait for web fonts (max 2.5s), then fade the loader.
const loader = document.getElementById('boot-loader');
const minDelay = new Promise((r) => setTimeout(r, 500));
const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 2500))]);
Promise.all([fonts, minDelay]).then(() => {
  loader?.classList.add('hide');
  setTimeout(() => loader?.remove(), 700);
});
