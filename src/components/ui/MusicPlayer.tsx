import { useEffect, useMemo, useRef, useState } from 'react';
import { useExperienceStore } from '../../store/experienceStore';
import { audioElementRef } from '../../lib/audioPlayer';
import Modal from './Modal';

export default function MusicPlayer() {
  const open = useExperienceStore((state) => state.activePanel === 'music');
  const allTracks = useExperienceStore((state) => state.audioTracks);
  const tracks = useMemo(() => allTracks.filter((track) => track.isPublished).sort((a, b) => a.displayOrder - b.displayOrder), [allTracks]);
  const currentTrackId = useExperienceStore((state) => state.currentTrackId);
  const currentTrack = tracks.find((track) => track.id === currentTrackId) ?? tracks[0];
  const isPlaying = useExperienceStore((state) => state.isPlaying);
  const volume = useExperienceStore((state) => state.volume);
  const togglePlay = useExperienceStore((state) => state.togglePlay);
  const setIsPlaying = useExperienceStore((state) => state.setIsPlaying);
  const showToast = useExperienceStore((state) => state.showToast);
  const nextTrack = useExperienceStore((state) => state.nextTrack);
  const selectTrack = useExperienceStore((state) => state.selectTrack);
  const setVolume = useExperienceStore((state) => state.setVolume);
  const setActivePanel = useExperienceStore((state) => state.setActivePanel);
  const audio = useRef<HTMLAudioElement>(null);
  const previousVolume = useRef(volume || 0.45);
  const [loop, setLoop] = useState(false);

  useEffect(() => {
    const element = audio.current;
    audioElementRef.current = element;
    return () => {
      if (audioElementRef.current === element) audioElementRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (audio.current) audio.current.volume = volume;
  }, [volume, currentTrack]);

  useEffect(() => {
    const element = audio.current;
    if (!element || !currentTrack) return;
    if (isPlaying) {
      element.play().catch(() => {
        if (useExperienceStore.getState().isPlaying) {
          useExperienceStore.getState().setIsPlaying(false);
          showToast('La lecture automatique a été bloquée par le navigateur.');
        }
      });
    } else {
      element.pause();
    }
  }, [isPlaying, currentTrack, showToast]);

  return (
    <>
      <audio
        ref={audio}
        src={currentTrack?.audioUrl}
        loop={loop || tracks.length === 1}
        preload="metadata"
        onEnded={nextTrack}
        onError={() => {
          setIsPlaying(false);
          showToast('Lecture impossible : vérifiez que la piste est publiée et accessible.');
        }}
      />
      <Modal open={open} title="Musique et ambiance" onClose={() => setActivePanel(null)}>
        <div className="rounded-2xl bg-night/60 p-5">
          <p className="text-xs uppercase tracking-[0.25em] text-champagne">Lecture en cours</p>
          <h3 className="mt-2 font-display text-2xl text-white">{currentTrack?.title ?? 'Aucune piste publiée'}</h3>
          {currentTrack?.isDemo && <p className="mt-1 text-xs text-white/40">Piste de démonstration</p>}
          <div className="audio-visualizer mt-5" aria-label="Visualiseur audio">
            {Array.from({ length: 28 }, (_, index) => <span key={index} className={isPlaying ? 'is-playing' : undefined} style={{ animationDelay: `${index * 60}ms` }} />)}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={togglePlay} disabled={!currentTrack} className="rounded-full bg-gold px-5 py-2 font-semibold text-night hover:bg-champagne disabled:opacity-40">{isPlaying ? 'Pause' : 'Lecture'}</button>
            <button type="button" onClick={nextTrack} disabled={tracks.length < 2} className="rounded-full border border-white/20 px-4 py-2 text-white hover:border-gold disabled:opacity-40">Piste suivante</button>
            <button type="button" onClick={() => setVolume(volume ? 0 : previousVolume.current)} className="rounded-full border border-white/20 px-4 py-2 text-white hover:border-gold">{volume ? 'Muet' : 'Activer le son'}</button>
            <label className="flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={loop} onChange={(event) => setLoop(event.target.checked)} /> Répéter</label>
          </div>
          <label className="mt-5 block text-sm text-white/60">
            Volume
            <input type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => {
              const next = Number(event.target.value);
              if (next > 0) previousVolume.current = next;
              setVolume(next);
            }} className="mt-2 w-full accent-gold" />
          </label>
        </div>
        <div className="mt-5">
          <h4 className="mb-3 text-sm font-semibold text-champagne">Liste de lecture</h4>
          {tracks.length ? (
            <ul className="space-y-2">
              {tracks.map((track) => (
                <li key={track.id}>
                  <button type="button" onClick={() => selectTrack(track.id)} className={`w-full rounded-xl px-4 py-3 text-left text-sm ${track.id === currentTrack?.id ? 'bg-gold/15 text-gold' : 'bg-white/5 text-white/70 hover:bg-white/10'}`}>
                    {track.title}{track.isPrimary ? ' · Principale' : ''}{track.isDemo ? ' · Démo' : ''}
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-white/50">Aucune musique publiée.</p>}
        </div>
      </Modal>
    </>
  );
}
