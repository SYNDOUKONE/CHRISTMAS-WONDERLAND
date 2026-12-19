import { useExperienceStore } from '../store/experienceStore';
import { supabase } from './supabase';
import { getVisitorId } from './visitorId';

interface GiftInput {
  title: string;
  message: string;
}

interface WishInput {
  title: string;
  content: string;
  signature?: string;
}

const duplicateMessage = (kind: string) => `Vous avez déjà ajouté ${kind}.`;

export const submitVisitorGift = async (input: GiftInput) => {
  if (!input.title.trim()) return 'Le titre est obligatoire.';
  if (!supabase) return useExperienceStore.getState().submitGift(input);
  const { error } = await supabase.from('gifts').insert({
    title: input.title.trim(),
    message: input.message.trim(),
    is_active: false,
    display_order: 0,
    visitor_id: getVisitorId(),
  });
  if (error) return error.code === '23505' ? duplicateMessage('un cadeau') : error.message;
  return null;
};

export const submitVisitorWish = async (input: WishInput) => {
  if (!input.title.trim()) return 'Le titre est obligatoire.';
  if (!supabase) return useExperienceStore.getState().submitWish(input);
  const { error } = await supabase.from('messages').insert({
    title: input.title.trim(),
    content: input.content.trim(),
    signature: input.signature?.trim() || 'Anonyme',
    year: new Date().getFullYear().toString(),
    is_published: false,
    visitor_id: getVisitorId(),
  });
  if (error) return error.code === '23505' ? duplicateMessage('un vœu') : error.message;
  return null;
};
