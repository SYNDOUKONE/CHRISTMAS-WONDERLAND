import { useMemo, useState } from 'react';
import { useExperienceStore } from '../../store/experienceStore';
import Modal from './Modal';
import { VisitorGiftForm } from './VisitorForms';

export default function Gifts() {
  const panelOpen = useExperienceStore((state) => state.activePanel === 'gifts');
  const allGifts = useExperienceStore((state) => state.gifts);
  const gifts = useMemo(() => allGifts.filter((gift) => gift.isActive).sort((a, b) => a.displayOrder - b.displayOrder), [allGifts]);
  const activeGift = useExperienceStore((state) => state.gifts.find((gift) => gift.id === state.activeGiftId && gift.isActive));
  const openGift = useExperienceStore((state) => state.openGift);
  const closeGift = useExperienceStore((state) => state.closeGift);
  const setActivePanel = useExperienceStore((state) => state.setActivePanel);
  const [formOpen, setFormOpen] = useState(false);

  return (
    <>
      <Modal open={panelOpen} title="Cadeaux interactifs" onClose={() => setActivePanel(null)}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-white/60">Cliquez sur un cadeau dans la scène ou choisissez-le ici.</p>
          <button type="button" onClick={() => setFormOpen(true)} className="rounded-full border border-gold/40 px-4 py-2 text-sm text-gold hover:bg-gold hover:text-night">Ajouter un cadeau</button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {gifts.map((gift) => (
            <button key={gift.id} type="button" onClick={() => openGift(gift.id)} className="rounded-2xl border border-white/10 bg-night/50 p-5 text-left transition hover:border-gold">
              <span className="text-3xl">🎁</span>
              <span className="mt-3 block font-semibold text-champagne">{gift.title}</span>
              {gift.isDemo && <span className="mt-2 block text-xs text-white/40">Démo</span>}
              {!gift.isActive && !gift.isDemo && <span className="mt-2 block text-xs text-champagne">En attente de modération</span>}
            </button>
          ))}
        </div>
        {!gifts.length && <p className="text-white/60">Aucun cadeau actif.</p>}
      </Modal>
      <Modal open={Boolean(activeGift)} title={activeGift?.title ?? 'Cadeau'} onClose={closeGift}>
        {activeGift && (
          <div className="text-center">
            <div className="mb-5 text-6xl">✨</div>
            {activeGift.imageUrl && <img src={activeGift.imageUrl} alt={activeGift.title} className="mb-5 max-h-80 w-full rounded-2xl object-cover" />}
            {activeGift.videoUrl && <video src={activeGift.videoUrl} controls className="mb-5 w-full rounded-2xl" />}
            <p className="text-lg leading-relaxed text-white/80">{activeGift.message}</p>
            {activeGift.isDemo && <p className="mt-5 text-xs uppercase tracking-widest text-white/40">Message de démonstration</p>}
          </div>
        )}
      </Modal>
      <VisitorGiftForm open={formOpen} onClose={() => setFormOpen(false)} />
    </>
  );
}
