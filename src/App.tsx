/**
 * App – mounts the WishView experience, Wish Creator Studio, and My Created modal.
 * Scene 0 (link preview) lives in index.html meta tags + /public/og-envelope.png.
 */
import { useState } from 'react';
import { HeartDefs } from './components/GlossyHeart';
import SavedWishesModal from './components/SavedWishesModal';
import WishCreator from './components/WishCreator';
import WishView from './components/WishView';
import { decodeWishPayload } from './lib/codec';
import { useSavedWishes, type SavedWish } from './lib/savedWishes';
import { DEFAULT_WISH, useWish } from './lib/wish';

export default function App() {
  const { updateWish, resetWish, isSharedLink } = useWish();
  const { items } = useSavedWishes();

  const [creatorOpen, setCreatorOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.search.includes('create=1') || window.location.hash === '#create';
  });
  const [savedOpen, setSavedOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const openFreshCreator = () => {
    if (!isSharedLink) resetWish();
    setEditingId(null);
    setCreatorOpen(true);
  };

  const handleEditSaved = (item: SavedWish) => {
    const query = item.encoded ? `?w=${item.encoded}` : '';
    const { wish: restored } = decodeWishPayload(query, DEFAULT_WISH);
    updateWish(restored);
    setEditingId(item.id);
    setSavedOpen(false);
    setCreatorOpen(true);
  };

  return (
    <>
      <HeartDefs />
      <WishView
        onOpenCreator={openFreshCreator}
        onOpenSaved={() => setSavedOpen(true)}
        savedCount={items.length}
      />
      <WishCreator
        open={creatorOpen}
        onClose={() => setCreatorOpen(false)}
        editingId={editingId}
        onSaved={setEditingId}
        onResetEdit={() => setEditingId(null)}
      />
      <SavedWishesModal
        open={savedOpen}
        onClose={() => setSavedOpen(false)}
        onEditWish={handleEditSaved}
        onCreateNew={openFreshCreator}
      />
    </>
  );
}
