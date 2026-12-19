import { useState } from 'react';
import { readVisitorImage } from '../../lib/visitorImage';

interface VisitorImageInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}

export default function VisitorImageInput({ value, onChange, required = false }: VisitorImageInputProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const selectImage = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      onChange(await readVisitorImage(file));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Image impossible à lire.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block cursor-pointer rounded-xl border border-dashed border-champagne/30 p-3 text-center text-xs text-champagne hover:bg-champagne/5">
        {busy ? 'Lecture de l’image…' : `${required ? 'Image *' : 'Image facultative'} · JPG, PNG ou WebP · 2 Mo maximum`}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(event) => void selectImage(event.target.files?.[0])} />
      </label>
      {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
      {value && <div className="flex items-center gap-3">
        <img src={value} alt="Aperçu de l’image visiteurs" className="h-20 w-24 rounded-xl object-cover" />
        <button type="button" onClick={() => onChange('')} className="text-xs text-white/60 hover:text-gold">Retirer l’image</button>
      </div>}
    </div>
  );
}
