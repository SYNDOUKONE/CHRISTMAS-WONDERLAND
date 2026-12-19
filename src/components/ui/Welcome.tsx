import { motion } from 'framer-motion';
import { useExperienceStore } from '../../store/experienceStore';
import { playAudioElement } from '../../lib/audioPlayer';
import Modal from './Modal';

export function Welcome() {
  const hasEntered = useExperienceStore((state) => state.hasEntered);
  const enter = useExperienceStore((state) => state.enter);
  const musicConsent = useExperienceStore((state) => state.musicConsent);
  const setMusicConsent = useExperienceStore((state) => state.setMusicConsent);
  const showToast = useExperienceStore((state) => state.showToast);

  const enterExperience = () => {
    enter();
    if (musicConsent === 'yes') {
      setMusicConsent('yes');
      void playAudioElement().then((played) => {
        if (!played) showToast('La lecture automatique a été bloquée par le navigateur.');
      });
    }
  };

  if (hasEntered) return null;

  return (
    <motion.div className="absolute inset-0 z-40 grid place-items-center bg-night/45 p-6 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div className="max-w-2xl text-center" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25, duration: 0.8 }}>
        <p className="mb-4 text-xs uppercase tracking-[0.5em] text-champagne">Christmas Wonderland</p>
        <h1 className="font-display text-4xl leading-tight text-white sm:text-6xl">Que la magie de Noël illumine vos souvenirs</h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-white/80">et que cette nouvelle année soit remplie de bonheur.</p>
        <button type="button" onClick={enterExperience} className="mt-10 rounded-full border border-gold bg-gold px-8 py-4 text-sm font-bold tracking-[0.18em] text-night transition hover:bg-champagne hover:shadow-[0_0_35px_#ffd70066]">
          ENTRER DANS LA MAGIE
        </button>
      </motion.div>
    </motion.div>
  );
}

export function MusicConsent() {
  const consent = useExperienceStore((state) => state.musicConsent);
  const hasEntered = useExperienceStore((state) => state.hasEntered);
  const setMusicConsent = useExperienceStore((state) => state.setMusicConsent);
  const showToast = useExperienceStore((state) => state.showToast);

  const activateMusic = () => {
    setMusicConsent('yes');
    void playAudioElement().then((played) => {
      if (!played) showToast('La lecture automatique a été bloquée par le navigateur.');
    });
  };

  return (
    <Modal open={hasEntered && consent === 'pending'} title="Souhaitez-vous activer la musique de Noël ?" onClose={() => setMusicConsent('no')}>
      <p className="text-white/75">La musique ne démarrera qu’avec votre accord. Votre choix est mémorisé uniquement dans ce navigateur.</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={activateMusic} className="flex-1 rounded-full bg-gold px-5 py-3 font-semibold text-night hover:bg-champagne">Oui, activer la magie</button>
        <button type="button" onClick={() => setMusicConsent('no')} className="flex-1 rounded-full border border-white/30 px-5 py-3 text-white hover:border-gold hover:text-gold">Continuer sans musique</button>
      </div>
    </Modal>
  );
}
