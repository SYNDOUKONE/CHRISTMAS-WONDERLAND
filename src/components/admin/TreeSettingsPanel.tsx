import { useEffect, useState } from 'react';
import type { TreeSettings } from '../../types';

interface TreeSettingsPanelProps {
  settings: TreeSettings;
  onPreview: (settings: TreeSettings) => void;
  onPublish: (settings: TreeSettings) => Promise<void>;
}

const decorationFields = [
  { label: 'Ange irisé', visible: 'angelVisible', scale: 'angelScale' },
  { label: 'Pomme dorée', visible: 'appleVisible', scale: 'appleScale' },
  { label: 'Mini-sapins en verre', visible: 'miniTreesVisible', scale: 'miniTreesScale' },
  { label: 'Globe avec renne', visible: 'snowGlobeVisible', scale: 'snowGlobeScale' },
] as const;

const themes: Array<{ id: string; label: string; changes: Partial<TreeSettings> }> = [
  { id: 'traditionnel', label: 'Noël traditionnel', changes: { garlandColor: '#FFD700', ornamentPalette: 'traditionnel', theme: 'traditionnel' } },
  { id: 'dore', label: 'Noël doré luxueux', changes: { garlandColor: '#F5D98B', ornamentPalette: 'doré', theme: 'dore' } },
  { id: 'blanc', label: 'Noël blanc et argent', changes: { garlandColor: '#F5F5F5', ornamentPalette: 'argent', theme: 'blanc' } },
  { id: 'rouge', label: 'Noël rouge et vert', changes: { garlandColor: '#B71C2C', ornamentPalette: 'rougeVert', theme: 'rouge' } },
  { id: 'futuriste', label: 'Noël futuriste', changes: { garlandColor: '#65E8FF', ornamentPalette: 'futuriste', starType: 'future', theme: 'futuriste' } },
];

function RangeField({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void }) {
  return (
    <label className="block text-sm text-white/70">
      <span className="flex justify-between">{label}<span className="text-champagne">{value.toFixed(2)}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="mt-2 w-full accent-gold" />
    </label>
  );
}

export default function TreeSettingsPanel({ settings, onPreview, onPublish }: TreeSettingsPanelProps) {
  const [draft, setDraft] = useState(settings);
  const [busy, setBusy] = useState(false);

  useEffect(() => setDraft(settings), [settings]);
  const update = (changes: Partial<TreeSettings>) => setDraft((current) => ({ ...current, ...changes }));

  const publish = async () => {
    setBusy(true);
    try {
      await onPublish(draft);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h3 className="font-display text-2xl text-champagne">Thèmes</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {themes.map((theme) => <button key={theme.id} type="button" onClick={() => update(theme.changes)} className={`rounded-full border px-4 py-2 text-sm ${draft.theme === theme.id ? 'border-gold bg-gold text-night' : 'border-white/20 text-white hover:border-gold'}`}>{theme.label}</button>)}
        </div>
      </div>
      <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-display text-2xl text-champagne">Décorations 3D</h3>
        <p className="mt-1 text-sm text-white/50">Activez, désactivez ou ajustez la taille de chaque décoration.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {decorationFields.map((field) => <div key={field.visible} className="rounded-2xl bg-night/50 p-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-champagne">
              <input type="checkbox" checked={draft[field.visible] ?? true} onChange={(event) => update({ [field.visible]: event.target.checked })} />
              {field.label}
            </label>
            <div className="mt-3">
              <RangeField label="Taille" value={draft[field.scale] ?? (field.scale === 'miniTreesScale' ? 0.75 : 1)} min={0.4} max={1.8} step={0.05} onChange={(value) => update({ [field.scale]: value })} />
            </div>
          </div>)}
        </div>
      </div>
      <div className="grid gap-5 rounded-3xl border border-white/10 bg-white/5 p-5 sm:grid-cols-2">
        <RangeField label="Taille du sapin" value={draft.treeScale} min={0.7} max={1.3} step={0.01} onChange={(treeScale) => update({ treeScale })} />
        <RangeField label="Intensité des lumières" value={draft.lightIntensity} min={0} max={2} step={0.05} onChange={(lightIntensity) => update({ lightIntensity })} />
        <RangeField label="Vitesse de rotation" value={draft.rotationSpeed} min={0} max={2} step={0.05} onChange={(rotationSpeed) => update({ rotationSpeed })} />
        <RangeField label="Quantité de neige" value={draft.snowAmount} min={0} max={1} step={0.01} onChange={(snowAmount) => update({ snowAmount })} />
        <RangeField label="Densité des particules" value={draft.particleDensity} min={0} max={1} step={0.01} onChange={(particleDensity) => update({ particleDensity })} />
        <label className="text-sm text-white/70">Couleur des guirlandes<input type="color" value={draft.garlandColor} onChange={(event) => update({ garlandColor: event.target.value })} className="mt-2 h-10 w-full rounded-lg bg-night" /></label>
        <label className="text-sm text-white/70">Couleurs des décorations<select value={draft.ornamentPalette} onChange={(event) => update({ ornamentPalette: event.target.value })} className="mt-2 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white"><option value="traditionnel">Rouge, or, argent</option><option value="doré">Doré luxueux</option><option value="argent">Blanc et argent</option><option value="rougeVert">Rouge et vert</option><option value="futuriste">Futuriste</option></select></label>
        <label className="text-sm text-white/70">Type d’étoile<select value={draft.starType} onChange={(event) => update({ starType: event.target.value as TreeSettings['starType'] })} className="mt-2 w-full rounded-xl border border-white/15 bg-night px-3 py-2 text-white"><option value="classic">Étoile classique</option><option value="future">Étoile futuriste</option></select></label>
        <label className="flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={draft.giftsVisible} onChange={(event) => update({ giftsVisible: event.target.checked })} />Afficher les cadeaux</label>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => onPreview(draft)} className="rounded-full border border-champagne/40 px-5 py-2 text-champagne hover:bg-champagne hover:text-night">PRÉVISUALISER LE SITE</button>
        <button type="button" onClick={() => void publish()} disabled={busy} className="rounded-full bg-gold px-5 py-2 font-semibold text-night hover:bg-champagne disabled:opacity-50">{busy ? 'Publication…' : 'PUBLIER LES MODIFICATIONS'}</button>
      </div>
      <p className="text-xs text-white/40">L’aperçu utilise un brouillon local. Seule la publication modifie les réglages visibles par les visiteurs.</p>
    </section>
  );
}
