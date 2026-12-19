import { useEffect } from 'react';
import { fetchContent } from '../lib/content';
import { isSupabaseConfigured } from '../lib/supabase';
import { useExperienceStore } from '../store/experienceStore';

export function useContentSync() {
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    fetchContent(false)
      .then((content) => {
        if (active && content) useExperienceStore.getState().replaceContent(content);
      })
      .catch((cause: unknown) => {
        if (active) useExperienceStore.getState().showToast(cause instanceof Error ? cause.message : 'Impossible de charger les contenus Supabase.');
      });
    return () => {
      active = false;
    };
  }, []);
}
