import { useExperienceStore } from '../../store/experienceStore';
import Modal from './Modal';

const commands = [
  ['Tourner le sapin', 'Glissez avec la souris ou un doigt.'],
  ['Zoomer', 'Utilisez la molette ou pincez avec deux doigts.'],
  ['Photos', 'Balayez la galerie ou utilisez les flèches.'],
  ['Cadeaux', 'Cliquez sur un cadeau autour du sapin.'],
  ['Ambiance', 'Utilisez le lecteur musical discret.'],
];

export default function HelpPanel() {
  const open = useExperienceStore((state) => state.activePanel === 'help');
  const setActivePanel = useExperienceStore((state) => state.setActivePanel);

  return (
    <Modal open={open} title="Comment interagir avec la magie ?" onClose={() => setActivePanel(null)}>
      <dl className="space-y-4">
        {commands.map(([term, description]) => (
          <div key={term} className="grid gap-1 rounded-2xl bg-white/5 p-4 sm:grid-cols-[180px_1fr]">
            <dt className="font-semibold text-champagne">{term}</dt>
            <dd className="text-sm text-white/75">{description}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-sm text-white/55">La souris et le tactile restent toujours disponibles, sans caméra ni enregistrement d’image.</p>
    </Modal>
  );
}
