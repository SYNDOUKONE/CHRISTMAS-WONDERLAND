import { useEffect, useMemo, useState } from 'react';
import { useExperienceStore } from '../../store/experienceStore';
import Modal from './Modal';
import { VisitorWishForm } from './VisitorForms';

const remaining = (target?: string) => {
  if (!target) return null;
  const distance = new Date(target).getTime() - Date.now();
  if (Number.isNaN(distance) || distance <= 0) return 'Le compte à rebours est terminé';
  const days = Math.floor(distance / 86400000);
  const hours = Math.floor(distance / 3600000) % 24;
  const minutes = Math.floor(distance / 60000) % 60;
  const seconds = Math.floor(distance / 1000) % 60;
  return `${days}j ${hours}h ${minutes}m ${seconds}s`;
};

export default function Wishes() {
  const open = useExperienceStore((state) => state.activePanel === 'wishes');
  const message = useExperienceStore((state) => state.message);
  const allWishes = useExperienceStore((state) => state.wishes);
  const setActivePanel = useExperienceStore((state) => state.setActivePanel);
  const [countdown, setCountdown] = useState(() => remaining(message.targetDate));
  const [formOpen, setFormOpen] = useState(false);
  const published = message.isPublished !== false && (!message.publicationDate || new Date(message.publicationDate).getTime() <= Date.now());
  const wishes = useMemo(() => allWishes
    .filter((wish) => wish.isPublished !== false && (!wish.publicationDate || new Date(wish.publicationDate).getTime() <= Date.now()))
    .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')), [allWishes]);

  useEffect(() => {
    if (!message.targetDate) return;
    const interval = window.setInterval(() => setCountdown(remaining(message.targetDate)), 1000);
    return () => window.clearInterval(interval);
  }, [message.targetDate]);

  return (
    <>
      <Modal open={open} title={message.title || 'Vœux de fin d’année'} onClose={() => setActivePanel(null)} wide>
        <div className="mb-5 flex justify-end">
          <button type="button" onClick={() => setFormOpen(true)} className="rounded-full border border-gold/40 px-4 py-2 text-sm text-gold hover:bg-gold hover:text-night">Laisser un vœu</button>
        </div>
        <div className="space-y-5">
          {published && <div className="relative overflow-hidden rounded-3xl border border-gold/20 bg-night/70 p-8 text-center sm:p-12" style={message.backgroundUrl ? { backgroundImage: `linear-gradient(#08152eaa, #08152eea), url(${message.backgroundUrl})`, backgroundSize: 'cover' } : undefined}>
            <div className="mb-6 text-4xl text-gold">✦ ✧ ✦</div>
            <p className="mx-auto max-w-2xl font-display text-2xl leading-relaxed text-champagne sm:text-3xl">{message.content}</p>
            <p className="mt-8 text-white/70">{message.signature}</p>
            <p className="mt-2 text-sm uppercase tracking-[0.3em] text-white/40">{message.year}</p>
            {message.isDemo && <p className="mt-6 text-xs uppercase tracking-widest text-white/40">Message de démonstration</p>}
            {countdown && <p className="mt-6 rounded-full border border-gold/30 px-5 py-2 text-sm text-gold">Nouvelle année dans {countdown}</p>}
          </div>}
          {wishes.length > 0 && <div className="grid gap-4 md:grid-cols-2">
            {wishes.map((wish) => <article key={wish.id} className="rounded-2xl border border-champagne/20 bg-night/60 p-5">
              {wish.backgroundUrl && <img src={wish.backgroundUrl} alt={wish.title} className="mb-4 max-h-64 w-full rounded-xl object-cover" />}
              <h3 className="font-display text-xl text-champagne">{wish.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/75">{wish.content}</p>
              <p className="mt-4 text-xs uppercase tracking-widest text-white/40">{wish.signature || 'Anonyme'}</p>
            </article>)}
          </div>}
          {!published && !wishes.length && <p className="rounded-2xl bg-white/5 p-8 text-center text-white/60">Aucun message publié pour le moment.</p>}
        </div>
      </Modal>
      <VisitorWishForm open={formOpen} onClose={() => setFormOpen(false)} />
    </>
  );
}
