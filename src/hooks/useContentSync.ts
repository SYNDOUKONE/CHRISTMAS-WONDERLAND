import { useEffect } from 'react';
import { fetchContent } from '../lib/content';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useExperienceStore } from '../store/experienceStore';

const tables = ['photos', 'videos', 'audio_tracks', 'gifts', 'messages', 'settings'] as const;

export function useContentSync() {
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      const onStorage = (event: StorageEvent) => {
        if (event.key === 'christmas-wonderland-demo') void useExperienceStore.persist.rehydrate();
      };
      window.addEventListener('storage', onStorage);
      return () => window.removeEventListener('storage', onStorage);
    }

    const client = supabase;
    let active = true;
    let loading = false;
    let pending = false;
    let firstLoad = true;

    const load = async () => {
      if (!active) return;
      if (loading) {
        pending = true;
        return;
      }
      loading = true;
      try {
        const content = await fetchContent(false);
        if (active && content) useExperienceStore.getState().replaceContent(content);
      } catch (cause) {
        if (active && firstLoad) {
          useExperienceStore.getState().showToast(cause instanceof Error ? cause.message : 'Impossible de charger les contenus Supabase.');
        }
      } finally {
        firstLoad = false;
        loading = false;
        if (active && pending) {
          pending = false;
          void load();
        }
      }
    };

    void load();
    const channel = client.channel('christmas-wonderland-public');
    tables.forEach((table) => {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => {
        void load();
      });
    });
    channel.subscribe();
    const interval = window.setInterval(() => void load(), 10000);

    return () => {
      active = false;
      window.clearInterval(interval);
      void client.removeChannel(channel);
    };
  }, []);
}
