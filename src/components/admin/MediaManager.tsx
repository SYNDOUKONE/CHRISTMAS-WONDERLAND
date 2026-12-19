import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { fileToDataUrl, uploadToStorage } from '../../lib/content';
import { supabase } from '../../lib/supabase';
import { useExperienceStore } from '../../store/experienceStore';

export type MediaKind = 'photos' | 'videos' | 'audio';

interface MediaManagerProps {
  kind: MediaKind;
  session: Session | null;
  refresh: () => Promise<void>;
  notify: (text: string) => void;
  touch: () => void;
}

const configuration = {
  photos: { table: 'photos', bucket: 'christmas-photos', accept: 'image/jpeg,image/png,image/webp', label: 'photo', maxSize: 8 * 1024 * 1024 },
  videos: { table: 'videos', bucket: 'christmas-videos', accept: 'video/mp4,video/webm', label: 'vidéo', maxSize: 200 * 1024 * 1024 },
  audio: { table: 'audio_tracks', bucket: 'christmas-audio', accept: 'audio/mpeg,audio/wav,audio/ogg', label: 'musique', maxSize: 30 * 1024 * 1024 },
};

export default function MediaManager({ kind, session, refresh, notify, touch }: MediaManagerProps) {
  const config = configuration[kind];
  const photos = useExperienceStore((state) => state.photos);
  const videos = useExperienceStore((state) => state.videos);
  const audioTracks = useExperienceStore((state) => state.audioTracks);
  const addPhoto = useExperienceStore((state) => state.addPhoto);
  const addVideo = useExperienceStore((state) => state.addVideo);
  const addAudioTrack = useExperienceStore((state) => state.addAudioTrack);
  const updatePhoto = useExperienceStore((state) => state.updatePhoto);
  const updateVideo = useExperienceStore((state) => state.updateVideo);
  const updateAudioTrack = useExperienceStore((state) => state.updateAudioTrack);
  const deletePhoto = useExperienceStore((state) => state.deletePhoto);
  const deleteVideo = useExperienceStore((state) => state.deleteVideo);
  const deleteAudioTrack = useExperienceStore((state) => state.deleteAudioTrack);
  const items = kind === 'photos' ? photos : kind === 'videos' ? videos : audioTracks;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [album, setAlbum] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [published, setPublished] = useState(true);
  const [primary, setPrimary] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const updateItem = (id: string, changes: { title?: string; description?: string; isPublished?: boolean; displayOrder?: number; isPrimary?: boolean }) => {
    if (kind === 'photos') updatePhoto(id, changes);
    else if (kind === 'videos') updateVideo(id, changes);
    else updateAudioTrack(id, changes);
    if (supabase && session?.user) {
      const row: Record<string, string | number | boolean> = {};
      if (changes.title !== undefined) row.title = changes.title;
      if (changes.description !== undefined) row.description = changes.description;
      if (changes.isPublished !== undefined) row.is_published = changes.isPublished;
      if (changes.displayOrder !== undefined) row.display_order = changes.displayOrder;
      if (changes.isPrimary !== undefined) row.is_primary = changes.isPrimary;
      void supabase.from(config.table).update(row).eq('id', id).then(({ error }) => {
        if (error) notify(error.message);
      });
    }
    touch();
  };

  const remove = async (id: string) => {
    if (kind === 'photos') deletePhoto(id);
    else if (kind === 'videos') deleteVideo(id);
    else deleteAudioTrack(id);
    if (supabase && session?.user) {
      const { error } = await supabase.from(config.table).delete().eq('id', id);
      if (error) notify(error.message);
    }
    touch();
    await refresh();
  };

  const reorder = (targetId: string) => {
    if (!draggedId || draggedId === targetId) return;
    const ordered = [...items].sort((a, b) => a.displayOrder - b.displayOrder);
    const from = ordered.findIndex((item) => item.id === draggedId);
    const to = ordered.findIndex((item) => item.id === targetId);
    if (from < 0 || to < 0) return;
    const [moved] = ordered.splice(from, 1);
    ordered.splice(to, 0, moved);
    ordered.forEach((item, index) => updateItem(item.id, { displayOrder: index + 1 }));
    setDraggedId(null);
  };

  const move = (id: string, direction: number) => {
    const ordered = [...items].sort((a, b) => a.displayOrder - b.displayOrder);
    const index = ordered.findIndex((item) => item.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= ordered.length) return;
    [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
    ordered.forEach((item, position) => updateItem(item.id, { displayOrder: position + 1 }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file) {
      notify(`Choisissez un fichier ${config.label}.`);
      return;
    }
    if (file.size > config.maxSize) {
      notify(`Le fichier ${config.label} dépasse la taille maximale autorisée.`);
      return;
    }
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const validType = kind === 'photos'
      ? ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || ['jpg', 'jpeg', 'png', 'webp'].includes(extension)
      : kind === 'videos'
        ? ['video/mp4', 'video/webm'].includes(file.type) || ['mp4', 'webm'].includes(extension)
        : ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/x-wav'].includes(file.type) || ['mp3', 'wav', 'ogg'].includes(extension);
    if (!validType) {
      notify(`Format ${config.label} non pris en charge.`);
      return;
    }
    if (!title.trim()) {
      notify('Ajoutez un titre.');
      return;
    }
    setBusy(true);
    try {
      if (supabase && session?.user) {
        const userId = session.user.id;
        const mediaUrl = await uploadToStorage(config.bucket, file, userId);
        const thumbnailUrl = kind === 'videos' && thumbnailFile
          ? await uploadToStorage('christmas-thumbnails', thumbnailFile, userId)
          : '';
        if (kind === 'photos') {
          const { error } = await supabase.from('photos').insert({ title, description, image_url: mediaUrl, album, display_order: items.length + 1, is_published: published });
          if (error) throw error;
        } else if (kind === 'videos') {
          const { error } = await supabase.from('videos').insert({ title, description, video_url: mediaUrl, thumbnail_url: thumbnailUrl, display_order: items.length + 1, is_published: published });
          if (error) throw error;
        } else {
          const { error } = await supabase.from('audio_tracks').insert({ title, audio_url: mediaUrl, display_order: items.length + 1, is_primary: primary, is_published: published });
          if (error) throw error;
        }
      } else {
        const dataUrl = await fileToDataUrl(file);
        const base = { id: '', title, description, displayOrder: items.length + 1, isPublished: published, isDemo: false };
        if (kind === 'photos') addPhoto({ ...base, imageUrl: dataUrl, album: album || 'Mes souvenirs' });
        else if (kind === 'videos') addVideo({ ...base, videoUrl: dataUrl, thumbnailUrl: '' });
        else addAudioTrack({ id: '', title, audioUrl: dataUrl, displayOrder: items.length + 1, isPrimary: primary, isPublished: published, isDemo: false });
      }
      setTitle('');
      setDescription('');
      setAlbum('');
      setFile(null);
      setThumbnailFile(null);
      setPrimary(false);
      notify(`${config.label[0].toUpperCase()}${config.label.slice(1)} importé${kind === 'videos' || kind === 'audio' ? 'e' : ''}.`);
      touch();
      await refresh();
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : 'Import impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <form onSubmit={submit} className="rounded-3xl border border-white/10 bg-white/5 p-5" onDragOver={(event) => event.preventDefault()} onDrop={(event) => {
        event.preventDefault();
        const dropped = event.dataTransfer.files[0];
        if (dropped) setFile(dropped);
      }}>
        <h3 className="font-display text-2xl text-champagne">Importer une {config.label}</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-white/70">Titre<input required value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
          <label className="text-sm text-white/70">Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
          {kind === 'photos' && <label className="text-sm text-white/70">Album<input value={album} onChange={(event) => setAlbum(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>}
          {kind === 'audio' && <label className="flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={primary} onChange={(event) => setPrimary(event.target.checked)} />Musique principale</label>}
        </div>
        <label className="mt-4 block cursor-pointer rounded-2xl border border-dashed border-champagne/40 p-5 text-center text-sm text-champagne hover:bg-champagne/5">
          {file ? file.name : `Glisser-déposer ou choisir une ${config.label}`}
          <input type="file" accept={config.accept} className="sr-only" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
        </label>
        {kind === 'videos' && <label className="mt-4 block text-sm text-white/70">Miniature (facultative)<input type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full text-xs" onChange={(event) => setThumbnailFile(event.target.files?.[0] ?? null)} /></label>}
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} />Publier</label>
          <button type="submit" disabled={busy} className="rounded-full bg-gold px-5 py-2 font-semibold text-night hover:bg-champagne disabled:opacity-50">{busy ? 'Import en cours…' : `Importer la ${config.label}`}</button>
        </div>
        <p className="mt-3 text-xs text-white/40">Formats et tailles contrôlés. En mode démo, les fichiers sont stockés localement dans ce navigateur.</p>
      </form>
      <div className="mt-6 space-y-3">
        {[...items].sort((a, b) => a.displayOrder - b.displayOrder).map((item) => (
          <article key={item.id} draggable onDragStart={() => setDraggedId(item.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => reorder(item.id)} className="rounded-2xl border border-white/10 bg-night/60 p-4">
            <div className="flex flex-col gap-4 sm:flex-row">
              {kind === 'photos' && 'imageUrl' in item && <img src={item.imageUrl} alt="" className="h-24 w-32 rounded-xl object-cover" />}
              {kind === 'videos' && 'videoUrl' in item && <video src={item.videoUrl} controls preload="metadata" className="h-24 w-32 rounded-xl bg-black object-cover" />}
              {kind === 'audio' && 'audioUrl' in item && <audio src={item.audioUrl} controls preload="metadata" className="h-10 w-full sm:w-64" />}
              <div className="min-w-0 flex-1">
                <input defaultValue={item.title} aria-label="Titre" onBlur={(event) => updateItem(item.id, { title: event.target.value })} className="w-full rounded-lg bg-transparent px-2 py-1 font-semibold text-champagne hover:bg-white/5" />
                {'description' in item && <textarea defaultValue={item.description} aria-label="Description" onBlur={(event) => updateItem(item.id, { description: event.target.value })} className="mt-1 w-full rounded-lg bg-transparent px-2 py-1 text-sm text-white/60 hover:bg-white/5" />}
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-white/10 px-2 py-1 text-white/60">Ordre {item.displayOrder}</span>
                  {'isDemo' in item && item.isDemo && <span className="rounded-full bg-champagne/10 px-2 py-1 text-champagne">Démo</span>}
                  <button type="button" onClick={() => updateItem(item.id, { isPublished: !item.isPublished })} className="rounded-full border border-white/20 px-3 py-1 text-white hover:border-gold">{item.isPublished ? 'Dépublier' : 'Publier'}</button>
                  {kind === 'audio' && 'isPrimary' in item && <button type="button" onClick={() => updateItem(item.id, { isPrimary: !item.isPrimary })} className="rounded-full border border-white/20 px-3 py-1 text-white hover:border-gold">{item.isPrimary ? 'Principale' : 'Définir principale'}</button>}
                  <button type="button" onClick={() => move(item.id, -1)} className="rounded-full border border-white/20 px-3 py-1 text-white hover:border-gold" aria-label="Monter">↑</button>
                  <button type="button" onClick={() => move(item.id, 1)} className="rounded-full border border-white/20 px-3 py-1 text-white hover:border-gold" aria-label="Descendre">↓</button>
                  <button type="button" onClick={() => void remove(item.id)} className="rounded-full border border-festive/50 px-3 py-1 text-white hover:bg-festive">Supprimer</button>
                </div>
              </div>
            </div>
          </article>
        ))}
        {!items.length && <p className="rounded-2xl bg-white/5 p-8 text-center text-white/50">Aucun {config.label} pour le moment.</p>}
      </div>
    </section>
  );
}
