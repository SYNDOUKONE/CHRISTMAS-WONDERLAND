import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import MediaManager from '../components/admin/MediaManager';
import { GiftsPanel, MessagePanel } from '../components/admin/ContentPanels';
import TreeSettingsPanel from '../components/admin/TreeSettingsPanel';
import VisitorWishesPanel from '../components/admin/VisitorWishesPanel';
import { fetchContent } from '../lib/content';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useExperienceStore } from '../store/experienceStore';
import type { TreeSettings, YearMessage } from '../types';

type Tab = 'dashboard' | 'photos' | 'videos' | 'audio' | 'tree' | 'messages' | 'wishes' | 'gifts';

const tabs: Array<{ id: Tab; label: string }> = [
  { id: 'dashboard', label: 'Tableau de bord' },
  { id: 'photos', label: 'Photos' },
  { id: 'videos', label: 'Vidéos' },
  { id: 'audio', label: 'Musiques' },
  { id: 'tree', label: 'Sapin et thèmes' },
  { id: 'messages', label: 'Messages' },
  { id: 'wishes', label: 'Vœux visiteurs' },
  { id: 'gifts', label: 'Cadeaux' },
];

export default function Admin() {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [lastModified, setLastModified] = useState(() => localStorage.getItem('christmas-last-modified') ?? '');
  const settings = useExperienceStore((state) => state.settings);
  const message = useExperienceStore((state) => state.message);
  const photos = useExperienceStore((state) => state.photos);
  const videos = useExperienceStore((state) => state.videos);
  const audioTracks = useExperienceStore((state) => state.audioTracks);
  const gifts = useExperienceStore((state) => state.gifts);
  const wishes = useExperienceStore((state) => state.wishes);

  const touch = useCallback(() => {
    const value = new Date().toISOString();
    localStorage.setItem('christmas-last-modified', value);
    setLastModified(value);
  }, []);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    try {
      const content = await fetchContent(true);
      if (content) useExperienceStore.getState().replaceContent(content);
    } catch (cause) {
      setNotice(cause instanceof Error ? cause.message : 'Impossible de synchroniser les contenus.');
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setAuthReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });
    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session) void refresh();
  }, [session, refresh]);

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    setNotice('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setNotice(error.message);
  };

  const publishSettings = async (next: TreeSettings) => {
    if (supabase && session?.user) {
      const { error } = await supabase.from('settings').upsert({ setting_key: 'tree', setting_value: next, updated_at: new Date().toISOString() }, { onConflict: 'setting_key' });
      if (error) throw error;
    }
    useExperienceStore.getState().updateSettings(next);
    localStorage.removeItem('christmas-wonderland-preview');
    touch();
    setNotice('Réglages du sapin publiés.');
  };

  const previewSettings = (next: TreeSettings) => {
    localStorage.setItem('christmas-wonderland-preview', JSON.stringify(next));
    window.open('/?preview=1', '_blank', 'noopener,noreferrer');
    setNotice('Aperçu du brouillon ouvert dans un nouvel onglet.');
  };

  const publishMessage = async (next: YearMessage) => {
    if (supabase && session?.user) {
      const row = {
        id: next.id ?? crypto.randomUUID(),
        title: next.title,
        content: next.content,
        signature: next.signature,
        year: next.year,
        target_date: next.targetDate || null,
        publication_date: next.publicationDate || null,
        background_url: next.backgroundUrl || null,
        is_published: next.isPublished !== false,
      };
      const { error } = await supabase.from('messages').upsert(row);
      if (error) throw error;
    }
    useExperienceStore.getState().updateMessage(next);
    touch();
    setNotice('Message publié.');
  };

  if (!authReady) return <main className="grid min-h-screen place-items-center bg-night text-champagne">Chargement de l’administration…</main>;

  if (isSupabaseConfigured && !session) {
    return (
      <main className="grid min-h-screen place-items-center bg-night p-6 text-white">
        <form onSubmit={signIn} className="w-full max-w-md rounded-3xl border border-white/10 bg-fir p-8">
          <a href="/" className="text-sm text-champagne hover:text-gold">← Retour au site</a>
          <h1 className="mt-6 font-display text-3xl text-champagne">Administration</h1>
          <p className="mt-2 text-sm text-white/60">Connectez-vous avec un compte administrateur Supabase.</p>
          <label className="mt-6 block text-sm text-white/70">E-mail<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
          <label className="mt-4 block text-sm text-white/70">Mot de passe<input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
          {notice && <p role="alert" className="mt-4 rounded-xl bg-festive/70 p-3 text-sm">{notice}</p>}
          <button type="submit" className="mt-6 w-full rounded-full bg-gold px-5 py-3 font-semibold text-night hover:bg-champagne">Se connecter</button>
        </form>
      </main>
    );
  }

  const counts = [
    ['Photos publiées', photos.filter((photo) => photo.isPublished).length],
    ['Vidéos publiées', videos.filter((video) => video.isPublished).length],
    ['Fichiers audio', audioTracks.length],
    ['Cadeaux actifs', gifts.filter((gift) => gift.isActive).length],
    ['Messages', message.content ? 1 : 0],
    ['Vœux visiteurs', wishes.length],
  ] as const;

  return (
    <main className="min-h-screen bg-night text-white">
      <header className="border-b border-white/10 bg-fir/70">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <div>
            <a href="/" className="text-sm text-champagne hover:text-gold">← Voir le site</a>
            <h1 className="mt-1 font-display text-3xl text-champagne">Christmas Wonderland · Administration</h1>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => void refresh()} className="rounded-full border border-white/20 px-4 py-2 text-sm hover:border-gold">Synchroniser</button>
            {session && <button type="button" onClick={() => void supabase?.auth.signOut()} className="rounded-full border border-white/20 px-4 py-2 text-sm hover:border-gold">Se déconnecter</button>}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-6">
        {!isSupabaseConfigured && <p role="note" className="mb-5 rounded-2xl border border-champagne/30 bg-champagne/10 p-4 text-sm text-champagne">Mode démonstration local : les modifications restent dans ce navigateur et ne constituent pas un back-office sécurisé. Configurez Supabase pour l’authentification et le stockage réels.</p>}
        {notice && <p role="status" className="mb-5 rounded-2xl border border-gold/30 bg-gold/10 p-4 text-sm text-champagne">{notice}</p>}
        <nav aria-label="Sections administration" className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {tabs.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${tab === item.id ? 'bg-gold font-semibold text-night' : 'border border-white/15 text-white/70 hover:border-gold hover:text-gold'}`}>{item.label}</button>)}
        </nav>
        {tab === 'dashboard' && (
          <section>
            <h2 className="font-display text-3xl text-champagne">Tableau de bord</h2>
            <p className="mt-2 text-sm text-white/50">Dernière modification : {lastModified ? new Date(lastModified).toLocaleString('fr-FR') : 'aucune'}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {counts.map(([label, count]) => <button key={label} type="button" onClick={() => setTab(label === 'Photos publiées' ? 'photos' : label === 'Vidéos publiées' ? 'videos' : label === 'Fichiers audio' ? 'audio' : label === 'Cadeaux actifs' ? 'gifts' : label === 'Vœux visiteurs' ? 'wishes' : 'messages')} className="rounded-3xl border border-white/10 bg-white/5 p-5 text-left hover:border-gold"><span className="text-4xl text-gold">{count}</span><span className="mt-2 block text-sm text-white/60">{label}</span></button>)}
            </div>
          </section>
        )}
        {tab === 'photos' && <MediaManager kind="photos" session={session} refresh={refresh} notify={setNotice} touch={touch} />}
        {tab === 'videos' && <MediaManager kind="videos" session={session} refresh={refresh} notify={setNotice} touch={touch} />}
        {tab === 'audio' && <MediaManager kind="audio" session={session} refresh={refresh} notify={setNotice} touch={touch} />}
        {tab === 'tree' && <TreeSettingsPanel settings={settings} onPreview={previewSettings} onPublish={publishSettings} />}
        {tab === 'messages' && <MessagePanel message={message} onPublish={publishMessage} session={session} />}
        {tab === 'wishes' && <VisitorWishesPanel session={session} refresh={refresh} notify={setNotice} touch={touch} />}
        {tab === 'gifts' && <GiftsPanel session={session} refresh={refresh} notify={setNotice} touch={touch} />}
      </div>
    </main>
  );
}
