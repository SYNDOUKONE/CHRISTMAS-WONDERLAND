import { useState } from 'react';
import { fileToDataUrl, uploadToStorage } from '../../lib/content';
import { supabase } from '../../lib/supabase';

interface FileOrUrlInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  accept: string;
  bucket: string;
  userId?: string;
}

export default function FileOrUrlInput({ label, value, onChange, accept, bucket, userId }: FileOrUrlInputProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setError('Le fichier ne doit pas dépasser 25 Mo.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const url = supabase && userId ? await uploadToStorage(bucket, file, userId) : await fileToDataUrl(file);
      onChange(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Import impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm text-white/70">
        {label} (URL)
        <input type="text" value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white" />
      </label>
      <label className="block cursor-pointer rounded-xl border border-dashed border-champagne/30 p-3 text-center text-xs text-champagne hover:bg-champagne/5">
        {busy ? 'Import en cours…' : `Ou importer un fichier local`}
        <input type="file" accept={accept} className="sr-only" disabled={busy} onChange={(event) => void importFile(event.target.files?.[0])} />
      </label>
      {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
    </div>
  );
}
