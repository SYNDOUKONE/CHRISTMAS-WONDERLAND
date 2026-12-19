import { useMemo, useState } from 'react';
import { useExperienceStore } from '../../store/experienceStore';
import Modal from './Modal';

export default function VideoGallery() {
  const open = useExperienceStore((state) => state.activePanel === 'videos');
  const allVideos = useExperienceStore((state) => state.videos);
  const videos = useMemo(() => allVideos.filter((video) => video.isPublished).sort((a, b) => a.displayOrder - b.displayOrder), [allVideos]);
  const setActivePanel = useExperienceStore((state) => state.setActivePanel);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = videos.find((video) => video.id === selectedId) ?? videos[0];
  const index = selected ? videos.findIndex((video) => video.id === selected.id) : -1;

  const selectRelative = (direction: number) => {
    if (!videos.length) return;
    const current = index < 0 ? 0 : index;
    setSelectedId(videos[(current + direction + videos.length) % videos.length].id);
  };

  return (
    <Modal open={open} title="Espace vidéo" onClose={() => setActivePanel(null)} wide>
      {selected ? (
        <div>
          <video key={selected.id} src={selected.videoUrl} poster={selected.thumbnailUrl || undefined} controls preload="metadata" className="aspect-video w-full rounded-2xl bg-black" />
          <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <h3 className="font-display text-2xl text-champagne">{selected.title}</h3>
              <p className="mt-2 text-sm text-white/70">{selected.description}</p>
              {selected.isDemo && <p className="mt-2 text-xs uppercase tracking-widest text-white/40">Contenu de démonstration</p>}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => selectRelative(-1)} className="rounded-full border border-white/20 px-4 py-2 text-white hover:border-gold" aria-label="Vidéo précédente">‹</button>
              <button type="button" onClick={() => selectRelative(1)} className="rounded-full border border-white/20 px-4 py-2 text-white hover:border-gold" aria-label="Vidéo suivante">›</button>
            </div>
          </div>
          <div className="mt-5 flex gap-3 overflow-x-auto pb-2">
            {videos.map((video) => (
              <button key={video.id} type="button" onClick={() => setSelectedId(video.id)} className={`min-w-40 overflow-hidden rounded-xl border text-left ${selected.id === video.id ? 'border-gold' : 'border-white/10'}`}>
                {video.thumbnailUrl ? <img src={video.thumbnailUrl} alt="" className="h-20 w-full object-cover" /> : <div className="grid h-20 w-full place-items-center bg-night text-2xl">▶</div>}
                <span className="block truncate p-2 text-xs text-white">{video.title}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-white/5 p-10 text-center">
          <p className="text-white/70">Aucune vidéo publiée pour le moment.</p>
          <a href="/admin" className="mt-4 inline-block rounded-full border border-champagne/40 px-5 py-2 text-sm text-champagne hover:bg-champagne hover:text-night">Ajouter une vidéo dans l’administration</a>
        </div>
      )}
    </Modal>
  );
}
