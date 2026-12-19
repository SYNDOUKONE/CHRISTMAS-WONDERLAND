import { AnimatePresence, motion } from 'framer-motion';
import { useExperienceStore } from '../../store/experienceStore';

export default function PhotoBauble() {
  const photo = useExperienceStore((state) => state.photoBauble);
  const showPhotoBauble = useExperienceStore((state) => state.showPhotoBauble);
  const closePhotoBauble = useExperienceStore((state) => state.closePhotoBauble);

  return (
    <AnimatePresence>
      {photo && (
        <motion.div className="fixed inset-0 z-[65] grid place-items-center bg-night/45 p-6 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closePhotoBauble}>
          <motion.div role="dialog" aria-label="Boule photo" className="relative flex flex-col items-center" initial={{ scale: 0.6, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0.7, opacity: 0 }} onClick={(event) => event.stopPropagation()}>
            <div className="absolute -top-14 h-12 w-10 rounded-full border-4 border-white/60" />
            <div className="absolute -top-5 h-8 w-14 rounded-t-xl border-4 border-b-0 border-white/60 bg-white/20" />
            <button type="button" onClick={showPhotoBauble} className="relative h-64 w-64 overflow-hidden rounded-full border-[6px] border-white/60 bg-white/10 shadow-[0_0_60px_#ffd70055] sm:h-80 sm:w-80" aria-label="Afficher une autre photo aléatoire">
              <img src={photo.imageUrl} alt={photo.title} className="h-full w-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/90 to-transparent px-6 pb-6 pt-12 text-left">
                <span className="block font-display text-xl text-champagne">{photo.title}</span>
                <span className="mt-1 block text-xs text-white/60">Toucher pour une autre photo</span>
              </span>
            </button>
            <button type="button" onClick={closePhotoBauble} className="mt-5 rounded-full border border-white/30 bg-night/80 px-5 py-2 text-sm text-white hover:border-gold hover:text-gold">Fermer</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
