import { useState } from 'react';
import type { FormEvent } from 'react';
import { submitVisitorGift, submitVisitorWish } from '../../lib/visitorSubmissions';
import { useExperienceStore } from '../../store/experienceStore';
import Modal from './Modal';
import VisitorImageInput from './VisitorImageInput';

export function VisitorGiftForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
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
    setBusy(true);
    setError('');
    try {
      const result = await submitVisitorGift({ title, message, imageUrl });
      if (result) {
        setError(result);
        return;
      }
      setTitle('');
      setMessage('');
      setImageUrl('');
      onClose();
      showToast('Merci ! Votre cadeau est en attente de modération.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Envoi impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} title="Ajouter un cadeau" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm text-white/70">Titre *<input required value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        <label className="block text-sm text-white/70">Message<textarea value={message} onChange={(event) => setMessage(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        <VisitorImageInput value={imageUrl} onChange={setImageUrl} />
        {error && <p role="alert" className="rounded-xl bg-festive/60 p-3 text-sm">{error}</p>}
        <button type="submit" disabled={busy} className="rounded-full bg-gold px-5 py-2 font-semibold text-night hover:bg-champagne disabled:opacity-50">{busy ? 'Envoi…' : 'Envoyer pour modération'}</button>
        <p className="text-xs text-white/50">Un cadeau par visiteur. Il sera visible après validation par l’administrateur.</p>
      </form>
    </Modal>
  );
}

export function VisitorWishForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [signature, setSignature] = useState('');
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
    setBusy(true);
    setError('');
    try {
      const result = await submitVisitorWish({ title, content, signature, imageUrl });
      if (result) {
        setError(result);
        return;
      }
      setTitle('');
      setContent('');
      setSignature('');
      setImageUrl('');
      onClose();
      showToast('Merci ! Votre vœu est en attente de modération.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Envoi impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} title="Laisser un vœu" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm text-white/70">Titre *<input required value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        <label className="block text-sm text-white/70">Vœu<textarea value={content} onChange={(event) => setContent(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        <label className="block text-sm text-white/70">Signature<input value={signature} onChange={(event) => setSignature(event.target.value)} placeholder="Anonyme" className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" /></label>
        <VisitorImageInput value={imageUrl} onChange={setImageUrl} />
        {error && <p role="alert" className="rounded-xl bg-festive/60 p-3 text-sm">{error}</p>}
        <button type="submit" disabled={busy} className="rounded-full bg-gold px-5 py-2 font-semibold text-night hover:bg-champagne disabled:opacity-50">{busy ? 'Envoi…' : 'Envoyer pour modération'}</button>
        <p className="text-xs text-white/50">Un vœu par visiteur. Plusieurs vœux de différents visiteurs seront affichés après modération.</p>
      </form>
    </Modal>
  );
}
