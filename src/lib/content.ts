import { defaultMessage, defaultTreeSettings } from '../data/demo';
import type { AudioTrack, Gift, Photo, TreeSettings, VideoEntry, YearMessage } from '../types';
import { supabase } from './supabase';

interface PhotoRow {
  id: string;
  title: string;
  description: string;
  image_url: string;
  album: string;
  display_order: number;
  is_published: boolean;
  visitor_id?: string;
}

interface VideoRow {
  id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string;
  display_order: number;
  is_published: boolean;
}

interface AudioRow {
  id: string;
  title: string;
  audio_url: string;
  display_order: number;
  is_primary: boolean;
  is_published: boolean;
}

interface GiftRow {
  id: string;
  title: string;
  message: string;
  image_url?: string;
  video_url?: string;
  is_active: boolean;
  display_order: number;
  visitor_id?: string;
}

interface MessageRow {
  id: string;
  title: string;
  content: string;
  signature: string;
  year: string;
  target_date?: string;
  background_url?: string;
  is_published: boolean;
  publication_date?: string;
  visitor_id?: string;
  created_at?: string;
}

const photoFromRow = (row: PhotoRow): Photo => ({
  id: row.id,
  title: row.title,
  description: row.description,
  imageUrl: row.image_url,
  album: row.album,
  displayOrder: row.display_order,
  isPublished: row.is_published,
  visitorId: row.visitor_id,
});

const videoFromRow = (row: VideoRow): VideoEntry => ({
  id: row.id,
  title: row.title,
  description: row.description,
  videoUrl: row.video_url,
  thumbnailUrl: row.thumbnail_url,
  displayOrder: row.display_order,
  isPublished: row.is_published,
});

const audioFromRow = (row: AudioRow): AudioTrack => ({
  id: row.id,
  title: row.title,
  audioUrl: row.audio_url,
  displayOrder: row.display_order,
  isPrimary: row.is_primary,
  isPublished: row.is_published,
});

const giftFromRow = (row: GiftRow): Gift => ({
  id: row.id,
  title: row.title,
  message: row.message,
  imageUrl: row.image_url,
  videoUrl: row.video_url,
  isActive: row.is_active,
  displayOrder: row.display_order,
  visitorId: row.visitor_id,
});

const messageFromRow = (row: MessageRow): YearMessage => ({
  id: row.id,
  title: row.title,
  content: row.content,
  signature: row.signature,
  year: row.year,
  targetDate: row.target_date,
  backgroundUrl: row.background_url,
  isPublished: row.is_published,
  publicationDate: row.publication_date,
  visitorId: row.visitor_id,
  createdAt: row.created_at,
});

export const fetchContent = async (includeUnpublished = false) => {
  if (!supabase) return null;
  const published = includeUnpublished ? undefined : true;
  const photoQuery = supabase.from('photos').select('*').order('display_order');
  const videoQuery = supabase.from('videos').select('*').order('display_order');
  const audioQuery = supabase.from('audio_tracks').select('*').order('display_order');
  const giftQuery = supabase.from('gifts').select('*').order('display_order');
  const messageQuery = supabase.from('messages').select('*').order('created_at', { ascending: false });
  if (published !== undefined) {
    photoQuery.eq('is_published', published);
    videoQuery.eq('is_published', published);
    audioQuery.eq('is_published', published);
    messageQuery.eq('is_published', published);
  }
  if (!includeUnpublished) giftQuery.eq('is_active', true);
  const [photos, videos, audio, gifts, messages, setting] = await Promise.all([
    photoQuery,
    videoQuery,
    audioQuery,
    giftQuery,
    messageQuery,
    supabase.from('settings').select('setting_value').eq('setting_key', 'tree').maybeSingle(),
  ]);
  const failure = photos.error || videos.error || audio.error || gifts.error || messages.error || setting.error;
  if (failure) throw failure;
  let settings: TreeSettings = defaultTreeSettings;
  if (setting.data?.setting_value) {
    const value = typeof setting.data.setting_value === 'string' ? JSON.parse(setting.data.setting_value) : setting.data.setting_value;
    settings = { ...defaultTreeSettings, ...value };
  }
  const messageRows = (messages.data ?? []) as MessageRow[];
  const eventMessage = messageRows.find((row) => !row.visitor_id);
  const wishes = messageRows.filter((row) => row.visitor_id || row.id !== eventMessage?.id).map(messageFromRow);
  return {
    photos: (photos.data as PhotoRow[]).map(photoFromRow),
    videos: (videos.data as VideoRow[]).map(videoFromRow),
    audioTracks: (audio.data as AudioRow[]).map(audioFromRow),
    gifts: (gifts.data as GiftRow[]).map(giftFromRow),
    wishes,
    message: eventMessage ? messageFromRow(eventMessage) : { ...defaultMessage, content: '', signature: '', isDemo: false },
    settings,
  };
};

export const uploadToStorage = async (bucket: string, file: File, userId: string) => {
  if (!supabase) throw new Error('Supabase n’est pas configuré.');
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
  const path = `${userId}/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
};

export const fileToDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(file);
});
