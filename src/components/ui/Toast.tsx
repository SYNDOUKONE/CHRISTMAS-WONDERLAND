import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useExperienceStore } from '../../store/experienceStore';

export default function Toast() {
  const toast = useExperienceStore((state) => state.toast);
  const clearToast = useExperienceStore((state) => state.clearToast);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(clearToast, 3200);
    return () => window.clearTimeout(timeout);
  }, [toast, clearToast]);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div role="status" className="fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 rounded-full border border-gold/40 bg-night/95 px-5 py-3 text-sm text-champagne shadow-xl" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {toast.text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
