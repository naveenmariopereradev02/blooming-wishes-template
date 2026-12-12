/**
 * App – mounts the WishView experience and the Wish Creator Studio modal.
 * Scene 0 (link preview) lives in index.html meta tags + /public/og-envelope.png.
 */
import { useState } from 'react';
import { HeartDefs } from './components/GlossyHeart';
import WishCreator from './components/WishCreator';
import WishView from './components/WishView';

export default function App() {
  const [creatorOpen, setCreatorOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.search.includes('create=1') || window.location.hash === '#create';
  });

  return (
    <>
      <HeartDefs />
      <WishView onOpenCreator={() => setCreatorOpen(true)} />
      <WishCreator open={creatorOpen} onClose={() => setCreatorOpen(false)} />
    </>
  );
}
