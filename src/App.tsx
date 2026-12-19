import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import Scene from './components/three/Scene';
import Gallery from './components/ui/Gallery';
import GestureController from './components/ui/GestureController';
import Gifts from './components/ui/Gifts';
import HelpPanel from './components/ui/HelpPanel';
import MusicPlayer from './components/ui/MusicPlayer';
import Toast from './components/ui/Toast';
import VideoGallery from './components/ui/VideoGallery';
import Wishes from './components/ui/Wishes';
import { MusicConsent, Welcome } from './components/ui/Welcome';
import { useContentSync } from './hooks/useContentSync';
import { isSupabaseConfigured } from './lib/supabase';
import Admin from './pages/Admin';
import { useExperienceStore } from './store/experienceStore';
import type { TreeSettings } from './types';

function Experience() {
  const reducedMotion = useReducedMotion() ?? false;
  const hasEntered = useExperienceStore((state) => state.hasEntered);
  const autoRotate = useExperienceStore((state) => state.autoRotate);
  const interactionPaused = useExperienceStore((state) => state.interactionPaused);
  const setActivePanel = useExperienceStore((state) => state.setActivePanel);
  const toggleAutoRotate = useExperienceStore((state) => state.toggleAutoRotate);
  const isPlaying = useExperienceStore((state) => state.isPlaying);
  const togglePlay = useExperienceStore((state) => state.togglePlay);
  const setInteractionPaused = useExperienceStore((state) => state.setInteractionPaused);
  const previewSettings = useExperienceStore((state) => state.previewSettings);
  const setPreviewSettings = useExperienceStore((state) => state.setPreviewSettings);
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement));
  useContentSync();

  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get('preview') === '1';
    if (preview) {
      const raw = localStorage.getItem('christmas-wonderland-preview');
      if (raw) {
        try {
          setPreviewSettings(JSON.parse(raw) as TreeSettings);
        } catch {
          localStorage.removeItem('christmas-wonderland-preview');
        }
      }
      useExperienceStore.getState().enter();
      if (useExperienceStore.getState().musicConsent === 'pending') useExperienceStore.getState().setMusicConsent('no');
    } else {
      setPreviewSettings(null);
    }
  }, [setPreviewSettings]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      useExperienceStore.getState().showToast('Le plein écran n’est pas disponible dans ce navigateur.');
    }
  };

  const navButton = 'whitespace-nowrap rounded-full border border-white/15 px-3 py-2 text-xs text-white/75 transition hover:border-gold hover:text-gold sm:text-sm';

  return (
    <main className="relative h-[100dvh] min-h-[520px] overflow-hidden bg-night text-white">
      <Scene reducedMotion={reducedMotion} />
      <Welcome />
      <MusicConsent />
      {previewSettings && <div className="fixed left-1/2 top-20 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-gold/40 bg-night/90 px-4 py-2 text-xs text-champagne shadow-xl"><span>Aperçu du brouillon · non publié</span><button type="button" onClick={() => { setPreviewSettings(null); window.history.replaceState({}, '', '/'); }} className="text-white hover:text-gold">Quitter</button></div>}
      <header className="absolute inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-b from-night/90 to-transparent p-4 sm:p-5">
        <a href="/" className="font-display text-xl text-champagne sm:text-2xl">Christmas <span className="text-gold">Wonderland</span></a>
        <nav aria-label="Navigation principale" className="flex max-w-full flex-nowrap gap-2 overflow-x-auto pb-1">
          <button type="button" onClick={() => setActivePanel('gallery')} className={navButton}>Galerie</button>
          <button type="button" onClick={() => setActivePanel('videos')} className={navButton}>Vidéos</button>
          <button type="button" onClick={() => setActivePanel('gifts')} className={navButton}>Cadeaux</button>
          <button type="button" onClick={() => setActivePanel('wishes')} className={navButton}>Vœux</button>
          <button type="button" onClick={() => setActivePanel('help')} className={navButton}>Aide</button>
          <a href="/admin" className={navButton}>Admin</a>
        </nav>
      </header>
      {hasEntered && <div className="absolute inset-x-3 bottom-3 z-30 flex flex-wrap gap-2 sm:inset-x-auto sm:bottom-5 sm:left-6 sm:max-w-[calc(100%-2rem)]">
        <button type="button" onClick={toggleAutoRotate} aria-pressed={autoRotate} className="rounded-full border border-champagne/30 bg-night/75 px-4 py-2 text-xs text-champagne backdrop-blur hover:border-gold">{autoRotate ? 'Rotation auto : on' : 'Rotation auto : off'}</button>
        <button type="button" onClick={() => setInteractionPaused(!interactionPaused)} aria-pressed={interactionPaused} className="rounded-full border border-white/20 bg-night/75 px-4 py-2 text-xs text-white backdrop-blur hover:border-gold">{interactionPaused ? 'Reprendre l’animation' : 'Mettre en pause'}</button>
        <button type="button" onClick={() => setActivePanel('music')} className="rounded-full border border-white/20 bg-night/75 px-4 py-2 text-xs text-white backdrop-blur hover:border-gold">Musique</button>
        <button type="button" onClick={togglePlay} className="rounded-full border border-gold/40 bg-night/75 px-4 py-2 text-xs text-gold backdrop-blur hover:bg-gold hover:text-night">{isPlaying ? 'Pause musique' : 'Écouter'}</button>
        <button type="button" onClick={() => void toggleFullscreen()} className="rounded-full border border-white/20 bg-night/75 px-4 py-2 text-xs text-white backdrop-blur hover:border-gold">{fullscreen ? 'Quitter le plein écran' : 'Plein écran'}</button>
      </div>}
      {hasEntered && <div className="fixed bottom-32 right-3 z-30 sm:bottom-5 sm:right-6"><GestureController /></div>}
      <p className="pointer-events-none absolute bottom-20 left-1/2 z-20 hidden -translate-x-1/2 text-center text-xs text-white/45 md:block">Glissez pour tourner · molette pour zoomer · double-clic pour réinitialiser</p>
      <div className="pointer-events-none absolute right-4 top-20 hidden text-[10px] uppercase tracking-widest text-white/35 sm:block">{isSupabaseConfigured ? 'Supabase configuré' : 'Mode démonstration'}</div>
      <Gallery />
      <VideoGallery />
      <MusicPlayer />
      <Gifts />
      <Wishes />
      <HelpPanel />
      <Toast />
    </main>
  );
}

export default function App() {
  return window.location.pathname.startsWith('/admin') ? <Admin /> : <Experience />;
}
