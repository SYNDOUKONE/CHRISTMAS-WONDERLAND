import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useExperienceStore } from '../../store/experienceStore';
import Modal from './Modal';
import VisitorPhotoForm from './VisitorPhotoForm';

export default function Gallery() {
  const open = useExperienceStore((state) => state.activePanel === 'gallery');
  const allPhotos = useExperienceStore((state) => state.photos);
  const photos = useMemo(() => allPhotos.filter((photo) => photo.isPublished).sort((a, b) => a.displayOrder - b.displayOrder), [allPhotos]);
  const selectedId = useExperienceStore((state) => state.selectedPhotoId);
  const selected = photos.find((photo) => photo.id === selectedId);
  const openPhoto = useExperienceStore((state) => state.openPhoto);
  const closePhoto = useExperienceStore((state) => state.closePhoto);
  const nextPhoto = useExperienceStore((state) => state.nextPhoto);
  const previousPhoto = useExperienceStore((state) => state.previousPhoto);
  const setActivePanel = useExperienceStore((state) => state.setActivePanel);
  const [autoplay, setAutoplay] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const pointerStart = useRef<number | null>(null);

  useEffect(() => {
    if (!autoplay || !open || photos.length < 2) return;
    const interval = window.setInterval(nextPhoto, 4000);
    return () => window.clearInterval(interval);
  }, [autoplay, open, photos.length, nextPhoto]);

  const closeLightbox = () => {
    setAutoplay(false);
    closePhoto();
  };

  const closeGallery = () => {
    setAutoplay(false);
    closePhoto();
    setActivePanel(null);
  };

  const toggleSlideshow = () => {
    if (autoplay) {
      setAutoplay(false);
      return;
    }
    if (!photos.length) return;
    setAutoplay(true);
    if (!selected) openPhoto(photos[0].id);
  };

  const onPointerDown = (event: PointerEvent) => {
    pointerStart.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (pointerStart.current === null) return;
    const distance = event.clientX - pointerStart.current;
    pointerStart.current = null;
    if (Math.abs(distance) < 45) return;
    if (distance > 0) previousPhoto();
    else nextPhoto();
  };

  return (
    <>
      <Modal open={open && !selected} title="Galerie de souvenirs" onClose={closeGallery} wide>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-white/60">Glissez, utilisez les flèches ou activez les gestes webcam.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setFormOpen(true)} className="rounded-full border border-gold/40 px-4 py-2 text-sm text-gold hover:bg-gold hover:text-night">Ajouter une image</button>
            <button type="button" onClick={toggleSlideshow} disabled={photos.length < 2} aria-pressed={autoplay} className="rounded-full border border-champagne/40 px-4 py-2 text-sm text-champagne hover:bg-champagne hover:text-night disabled:opacity-40">
              {autoplay ? 'Mettre le diaporama en pause' : 'Lancer le diaporama'}
            </button>
          </div>
        </div>
        {photos.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
            {photos.map((photo) => (
              <button key={photo.id} type="button" onClick={() => openPhoto(photo.id)} className="group overflow-hidden rounded-2xl border border-white/10 bg-night text-left transition hover:border-gold">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={photo.imageUrl} alt={photo.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <div className="p-3">
                  <p className="truncate text-sm font-semibold text-white">{photo.title}</p>
                  <p className="mt-1 text-xs text-white/50">{photo.album}{photo.isDemo ? ' · Démo' : ''}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-white/5 p-8 text-center text-white/60">Aucune photo publiée pour le moment.</p>
        )}
      </Modal>
      <AnimatePresence>
        {selected && (
          <motion.div className="fixed inset-0 z-[60] grid place-items-center bg-night/95 p-4 backdrop-blur-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeLightbox}>
            <motion.figure className="relative max-h-full max-w-5xl" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(event) => event.stopPropagation()}>
              <img src={selected.imageUrl} alt={selected.title} className="max-h-[72vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl" />
              <figcaption className="mt-4 text-center">
                <p className="font-display text-2xl text-champagne">{selected.title}</p>
                <p className="mx-auto mt-2 max-w-2xl text-sm text-white/65">{selected.description}</p>
                {selected.isDemo && <p className="mt-2 text-xs uppercase tracking-widest text-white/40">Contenu de démonstration</p>}
              </figcaption>
              <button type="button" onClick={closeLightbox} className="absolute right-3 top-3 rounded-full bg-night/70 px-3 py-2 text-white hover:text-gold" aria-label="Fermer la photo">✕</button>
              <button type="button" onClick={previousPhoto} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-night/70 px-4 py-3 text-xl text-white hover:text-gold" aria-label="Photo précédente">‹</button>
              <button type="button" onClick={nextPhoto} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-night/70 px-4 py-3 text-xl text-white hover:text-gold" aria-label="Photo suivante">›</button>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
      <VisitorPhotoForm open={formOpen} onClose={() => setFormOpen(false)} />
    </>
  );
}
