import type { Session } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
import { useExperienceStore } from '../../store/experienceStore';

interface VisitorWishesPanelProps {
  session: Session | null;
  refresh: () => Promise<void>;
  notify: (text: string) => void;
  touch: () => void;
}

export default function VisitorWishesPanel({ session, refresh, notify, touch }: VisitorWishesPanelProps) {
  const wishes = useExperienceStore((state) => state.wishes);
  const updateWish = useExperienceStore((state) => state.updateWish);
  const deleteWish = useExperienceStore((state) => state.deleteWish);

  const update = (id: string, changes: { title?: string; content?: string; signature?: string; isPublished?: boolean }) => {
    updateWish(id, changes);
    if (supabase && session?.user) {
      const row: Record<string, string | boolean> = {};
      if (changes.title !== undefined) row.title = changes.title;
      if (changes.content !== undefined) row.content = changes.content;
      if (changes.signature !== undefined) row.signature = changes.signature;
      if (changes.isPublished !== undefined) row.is_published = changes.isPublished;
      void supabase.from('messages').update(row).eq('id', id).then(({ error }) => {
        if (error) notify(error.message);
      });
    }
    touch();
  };

  const remove = async (id: string) => {
    deleteWish(id);
    if (supabase && session?.user) {
      const { error } = await supabase.from('messages').delete().eq('id', id);
      if (error) notify(error.message);
    }
    touch();
    await refresh();
  };

  return (
    <section>
      <h3 className="font-display text-2xl text-champagne">Vœux des visiteurs</h3>
      <p className="mt-2 text-sm text-white/50">Publiez les vœux pour les afficher publiquement. Chaque visiteur ne peut en envoyer qu’un.</p>
      <div className="mt-5 space-y-3">
        {[...wishes].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')).map((wish) => (
          <article key={wish.id} className="rounded-2xl border border-white/10 bg-night/60 p-4">
            {wish.backgroundUrl && <img src={wish.backgroundUrl} alt={wish.title} className="mb-3 max-h-48 w-full rounded-xl object-cover" />}
            <div className="grid gap-3 sm:grid-cols-2">
              <input required defaultValue={wish.title} aria-label="Titre du vœu" onBlur={(event) => {
                if (!event.target.value.trim()) {
                  notify('Le titre est obligatoire.');
                  event.target.value = wish.title;
                  return;
                }
                update(wish.id!, { title: event.target.value });
              }} className="rounded-lg bg-transparent px-2 py-1 font-semibold text-champagne hover:bg-white/5" />
              <input defaultValue={wish.signature} aria-label="Signature" onBlur={(event) => update(wish.id!, { signature: event.target.value })} className="rounded-lg bg-transparent px-2 py-1 text-sm text-white/60 hover:bg-white/5" />
            </div>
            <textarea defaultValue={wish.content} aria-label="Contenu du vœu" onBlur={(event) => update(wish.id!, { content: event.target.value })} className="mt-2 w-full rounded-lg bg-transparent px-2 py-1 text-sm text-white/70 hover:bg-white/5" />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {!wish.isPublished && <span className="rounded-full bg-champagne/10 px-3 py-1 text-xs text-champagne">En attente</span>}
              <button type="button" onClick={() => update(wish.id!, { isPublished: !wish.isPublished })} className="rounded-full border border-white/20 px-3 py-1 text-xs text-white hover:border-gold">{wish.isPublished ? 'Dépublier' : 'Publier'}</button>
              <button type="button" onClick={() => void remove(wish.id!)} className="rounded-full border border-festive/50 px-3 py-1 text-xs text-white hover:bg-festive">Supprimer</button>
            </div>
          </article>
        ))}
        {!wishes.length && <p className="rounded-2xl bg-white/5 p-8 text-center text-white/50">Aucun vœu visiteur pour le moment.</p>}
      </div>
    </section>
  );
}
