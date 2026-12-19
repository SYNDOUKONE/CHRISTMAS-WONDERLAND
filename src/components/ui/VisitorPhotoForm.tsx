import { useState } from 'react';
import type { FormEvent } from 'react';
import { submitVisitorPhoto } from '../../lib/visitorSubmissions';
import { useExperienceStore } from '../../store/experienceStore';
import Modal from './Modal';
import VisitorImageInput from './VisitorImageInput';

export default function VisitorPhotoForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const showToast = useExperienceStore((state) => state.showToast);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('Le titre est obligatoire.');
      return;
    }
    if (!imageUrl) {
      setError('Une image est obligatoire.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const result = await submitVisitorPhoto({ title, description, imageUrl });
      if (result) {
        setError(result);
        return;
      }
      setTitle('');
      setDescription('');
      setImageUrl('');
      onClose();
      showToast('Merci ! Votre image est en attente de modération.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Envoi impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} title="Ajouter une image à la galerie" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm text-white/70">Titre *<input required value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        <label className="block text-sm text-white/70">Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        <VisitorImageInput required value={imageUrl} onChange={setImageUrl} />
        {error && <p role="alert" className="rounded-xl bg-festive/60 p-3 text-sm">{error}</p>}
        <button type="submit" disabled={busy} className="rounded-full bg-gold px-5 py-2 font-semibold text-night hover:bg-champagne disabled:opacity-50">{busy ? 'Envoi…' : 'Envoyer pour modération'}</button>
        <p className="text-xs text-white/50">Image de 2 Mo maximum. Elle apparaîtra dans la galerie après validation.</p>
      </form>
    </Modal>
  );
}
