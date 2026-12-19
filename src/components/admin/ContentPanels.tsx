import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
import { useExperienceStore } from '../../store/experienceStore';
import FileOrUrlInput from './FileOrUrlInput';
import type { Gift, YearMessage } from '../../types';

interface MessagePanelProps {
  message: YearMessage;
  onPublish: (message: YearMessage) => Promise<void>;
  session: Session | null;
}

export function MessagePanel({ message, onPublish, session }: MessagePanelProps) {
  const [draft, setDraft] = useState(message);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => setDraft(message), [message]);
  const update = (changes: Partial<YearMessage>) => setDraft((current) => ({ ...current, ...changes }));

  const publish = async () => {
    if (!draft.title.trim()) {
      setError('Le titre est obligatoire.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await onPublish({ ...draft, isDemo: false });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-display text-2xl text-champagne">Message de fin d’année</h3>
        <label className="block text-sm text-white/70">Titre<input required value={draft.title} onChange={(event) => update({ title: event.target.value })} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        <label className="block text-sm text-white/70">Texte<textarea value={draft.content} onChange={(event) => update({ content: event.target.value })} rows={5} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-white/70">Signature<input value={draft.signature} onChange={(event) => update({ signature: event.target.value })} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
          <label className="text-sm text-white/70">Année<input value={draft.year} onChange={(event) => update({ year: event.target.value })} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
          <label className="text-sm text-white/70">Date du compte à rebours<input type="datetime-local" value={draft.targetDate ?? ''} onChange={(event) => update({ targetDate: event.target.value })} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
          <label className="text-sm text-white/70">Date de publication<input type="datetime-local" value={draft.publicationDate ?? ''} onChange={(event) => update({ publicationDate: event.target.value })} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        </div>
        <FileOrUrlInput label="Image de fond" value={draft.backgroundUrl ?? ''} onChange={(backgroundUrl) => update({ backgroundUrl })} accept="image/jpeg,image/png,image/webp" bucket="christmas-thumbnails" userId={session?.user.id} />
        <label className="flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={draft.isPublished !== false} onChange={(event) => update({ isPublished: event.target.checked })} />Section publiée</label>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <button type="button" onClick={() => void publish()} disabled={busy} className="rounded-full bg-gold px-5 py-2 font-semibold text-night hover:bg-champagne disabled:opacity-50">{busy ? 'Publication…' : 'PUBLIER LE MESSAGE'}</button>
      </div>
      <div>
        <h3 className="mb-3 text-sm font-semibold text-champagne">Aperçu du brouillon</h3>
        <div className="rounded-3xl border border-gold/20 bg-night p-8 text-center" style={draft.backgroundUrl ? { backgroundImage: `linear-gradient(#08152eaa, #08152eea), url(${draft.backgroundUrl})`, backgroundSize: 'cover' } : undefined}>
          <p className="font-display text-2xl text-champagne">{draft.title}</p>
          <p className="mt-5 text-white/75">{draft.content || 'Votre message apparaîtra ici.'}</p>
          <p className="mt-6 text-sm text-white/50">{draft.signature} · {draft.year}</p>
        </div>
      </div>
    </section>
  );
}

interface GiftsPanelProps {
  session: Session | null;
  refresh: () => Promise<void>;
  notify: (text: string) => void;
  touch: () => void;
}

export function GiftsPanel({ session, refresh, notify, touch }: GiftsPanelProps) {
  const gifts = useExperienceStore((state) => state.gifts);
  const addGift = useExperienceStore((state) => state.addGift);
  const updateGift = useExperienceStore((state) => state.updateGift);
  const deleteGift = useExperienceStore((state) => state.deleteGift);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  const update = (id: string, changes: Partial<Gift>) => {
    updateGift(id, changes);
    if (supabase && session?.user) {
      const row: Record<string, string | boolean> = {};
      if (changes.title !== undefined) row.title = changes.title;
      if (changes.message !== undefined) row.message = changes.message;
      if (changes.imageUrl !== undefined) row.image_url = changes.imageUrl;
      if (changes.videoUrl !== undefined) row.video_url = changes.videoUrl;
      if (changes.isActive !== undefined) row.is_active = changes.isActive;
      void supabase.from('gifts').update(row).eq('id', id).then(({ error }) => {
        if (error) notify(error.message);
      });
    }
    touch();
  };

  const remove = async (id: string) => {
    deleteGift(id);
    if (supabase && session?.user) {
      const { error } = await supabase.from('gifts').delete().eq('id', id);
      if (error) notify(error.message);
    }
    touch();
    await refresh();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !message.trim()) {
      notify('Le cadeau demande un titre et un message.');
      return;
    }
    const gift: Gift = { id: '', title, message, imageUrl, videoUrl, isActive: true, displayOrder: gifts.length + 1, isDemo: false };
    if (supabase && session?.user) {
      const { error } = await supabase.from('gifts').insert({ title, message, image_url: imageUrl || null, video_url: videoUrl || null, is_active: true, display_order: gifts.length + 1 });
      if (error) notify(error.message);
    } else addGift(gift);
    setTitle('');
    setMessage('');
    setImageUrl('');
    setVideoUrl('');
    touch();
    await refresh();
  };

  return (
    <section className="space-y-6">
      <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-5 sm:grid-cols-2">
        <h3 className="font-display text-2xl text-champagne sm:col-span-2">Nouveau cadeau</h3>
        <label className="text-sm text-white/70">Titre<input required value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        <label className="text-sm text-white/70">Message<textarea value={message} onChange={(event) => setMessage(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        <FileOrUrlInput label="Image du cadeau" value={imageUrl} onChange={setImageUrl} accept="image/jpeg,image/png,image/webp" bucket="christmas-thumbnails" userId={session?.user.id} />
        <FileOrUrlInput label="Vidéo du cadeau" value={videoUrl} onChange={setVideoUrl} accept="video/mp4,video/webm" bucket="christmas-videos" userId={session?.user.id} />
        <button type="submit" className="rounded-full bg-gold px-5 py-2 font-semibold text-night hover:bg-champagne sm:col-span-2 sm:justify-self-start">Ajouter le cadeau</button>
      </form>
      <div className="space-y-3">
        {gifts.map((gift) => (
          <article key={gift.id} className="rounded-2xl border border-white/10 bg-night/60 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <input defaultValue={gift.title} aria-label="Titre du cadeau" onBlur={(event) => update(gift.id, { title: event.target.value })} className="rounded-lg bg-transparent px-2 py-1 font-semibold text-champagne hover:bg-white/5" />
              <input defaultValue={gift.message} aria-label="Message du cadeau" onBlur={(event) => update(gift.id, { message: event.target.value })} className="rounded-lg bg-transparent px-2 py-1 text-sm text-white/70 hover:bg-white/5" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => update(gift.id, { isActive: !gift.isActive })} className="rounded-full border border-white/20 px-3 py-1 text-xs text-white hover:border-gold">{gift.isActive ? 'Désactiver' : 'Activer'}</button>
              {!gift.isActive && !gift.isDemo && <span className="rounded-full bg-champagne/10 px-3 py-1 text-xs text-champagne">En attente</span>}
              {gift.isDemo && <span className="rounded-full bg-champagne/10 px-3 py-1 text-xs text-champagne">Démo</span>}
              <button type="button" onClick={() => void remove(gift.id)} className="rounded-full border border-festive/50 px-3 py-1 text-xs text-white hover:bg-festive">Supprimer</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
