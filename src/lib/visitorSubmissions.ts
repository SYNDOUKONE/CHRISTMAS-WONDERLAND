import { useExperienceStore } from '../store/experienceStore';
import { supabase } from './supabase';
import { getVisitorId } from './visitorId';

interface PhotoInput {
  title: string;
  description: string;
  imageUrl: string;
}

interface GiftInput {
  title: string;
  message: string;
  imageUrl?: string;
}

interface WishInput {
  title: string;
  content: string;
  signature?: string;
  imageUrl?: string;
}

const duplicateMessage = (kind: string) => `Vous avez déjà ajouté ${kind}.`;

export const submitVisitorPhoto = async (input: PhotoInput) => {
  if (!input.title.trim()) return 'Le titre est obligatoire.';
  if (!input.imageUrl) return 'Une image est obligatoire.';
  if (!supabase) return useExperienceStore.getState().submitPhoto(input);
  const { error } = await supabase.from('photos').insert({
    title: input.title.trim(),
    description: input.description.trim(),
    image_url: input.imageUrl,
    album: 'Visiteurs',
    display_order: 0,
    is_published: false,
    visitor_id: getVisitorId(),
  });
  if (error) return error.message;
  return null;
};

export const submitVisitorGift = async (input: GiftInput) => {
  if (!input.title.trim()) return 'Le titre est obligatoire.';
  if (!supabase) return useExperienceStore.getState().submitGift(input);
  const { error } = await supabase.from('gifts').insert({
    title: input.title.trim(),
    message: input.message.trim(),
    image_url: input.imageUrl || null,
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
    background_url: input.imageUrl || null,
    year: new Date().getFullYear().toString(),
    is_published: false,
    visitor_id: getVisitorId(),
  });
  if (error) return error.code === '23505' ? duplicateMessage('un vœu') : error.message;
  return null;
};
