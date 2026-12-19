import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { defaultMessage, defaultTreeSettings, demoAudioTracks, demoGifts, demoPhotos } from '../data/demo';
import type { AudioTrack, Gift, Panel, Photo, ToastMessage, TreeSettings, VideoEntry, YearMessage } from '../types';

interface ExperienceState {
  hasEntered: boolean;
  activePanel: Panel;
  selectedPhotoId: string | null;
  activeGiftId: string | null;
  autoRotate: boolean;
  interactionPaused: boolean;
  musicConsent: 'pending' | 'yes' | 'no';
  isPlaying: boolean;
  currentTrackId: string | null;
  volume: number;
  gestureActive: boolean;
  gesturePaused: boolean;
  decorationPulse: number;
  toast: ToastMessage | null;
  photos: Photo[];
  videos: VideoEntry[];
  audioTracks: AudioTrack[];
  gifts: Gift[];
  message: YearMessage;
  settings: TreeSettings;
  previewSettings: TreeSettings | null;
  enter: () => void;
  setActivePanel: (panel: Panel) => void;
  nextPhoto: () => void;
  previousPhoto: () => void;
  openPhoto: (id: string) => void;
  closePhoto: () => void;
  openGift: (id: string) => void;
  closeGift: () => void;
  toggleAutoRotate: () => void;
  setInteractionPaused: (paused: boolean) => void;
  setMusicConsent: (consent: 'yes' | 'no') => void;
  togglePlay: () => void;
  selectTrack: (id: string) => void;
  nextTrack: () => void;
  setVolume: (volume: number) => void;
  setGestureActive: (active: boolean) => void;
  setGesturePaused: (paused: boolean) => void;
  pulseDecoration: () => void;
  showToast: (text: string) => void;
  clearToast: () => void;
  addPhoto: (photo: Photo) => void;
  updatePhoto: (id: string, changes: Partial<Photo>) => void;
  deletePhoto: (id: string) => void;
  addVideo: (video: VideoEntry) => void;
  updateVideo: (id: string, changes: Partial<VideoEntry>) => void;
  deleteVideo: (id: string) => void;
  addAudioTrack: (track: AudioTrack) => void;
  updateAudioTrack: (id: string, changes: Partial<AudioTrack>) => void;
  deleteAudioTrack: (id: string) => void;
  addGift: (gift: Gift) => void;
  updateGift: (id: string, changes: Partial<Gift>) => void;
  updateMessage: (changes: Partial<YearMessage>) => void;
  updateSettings: (changes: Partial<TreeSettings>) => void;
  replaceContent: (content: { photos?: Photo[]; videos?: VideoEntry[]; audioTracks?: AudioTrack[]; gifts?: Gift[]; message?: YearMessage; settings?: TreeSettings }) => void;
  setPreviewSettings: (settings: TreeSettings | null) => void;
}

const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const publishedPhotos = (photos: Photo[]) => photos.filter((photo) => photo.isPublished).sort((a, b) => a.displayOrder - b.displayOrder);
const publishedTracks = (tracks: AudioTrack[]) => tracks.filter((track) => track.isPublished).sort((a, b) => a.displayOrder - b.displayOrder);

export const useExperienceStore = create<ExperienceState>()(
  persist(
    (set, get) => ({
      hasEntered: false,
      activePanel: null,
      selectedPhotoId: null,
      activeGiftId: null,
      autoRotate: true,
      interactionPaused: false,
      musicConsent: 'pending',
      isPlaying: false,
      currentTrackId: demoAudioTracks[0]?.id ?? null,
      volume: 0.45,
      gestureActive: false,
      gesturePaused: false,
      decorationPulse: 0,
      toast: null,
      photos: demoPhotos,
      videos: [],
      audioTracks: demoAudioTracks,
      gifts: demoGifts,
      message: defaultMessage,
      settings: defaultTreeSettings,
      previewSettings: null,
      enter: () => set({ hasEntered: true }),
      setActivePanel: (activePanel) => set({ activePanel }),
      nextPhoto: () => {
        const photos = publishedPhotos(get().photos);
        if (!photos.length) return;
        const index = photos.findIndex((photo) => photo.id === get().selectedPhotoId);
        set({ selectedPhotoId: photos[(index + 1 + photos.length) % photos.length].id, activePanel: 'gallery' });
      },
      previousPhoto: () => {
        const photos = publishedPhotos(get().photos);
        if (!photos.length) return;
        const index = photos.findIndex((photo) => photo.id === get().selectedPhotoId);
        set({ selectedPhotoId: photos[(index - 1 + photos.length) % photos.length].id, activePanel: 'gallery' });
      },
      openPhoto: (selectedPhotoId) => set({ selectedPhotoId, activePanel: 'gallery' }),
      closePhoto: () => set({ selectedPhotoId: null }),
      openGift: (activeGiftId) => set({ activeGiftId, activePanel: null }),
      closeGift: () => set({ activeGiftId: null }),
      toggleAutoRotate: () => set((state) => ({ autoRotate: !state.autoRotate })),
      setInteractionPaused: (interactionPaused) => set({ interactionPaused }),
      setMusicConsent: (musicConsent) => {
        const tracks = publishedTracks(get().audioTracks);
        const current = tracks.some((track) => track.id === get().currentTrackId) ? get().currentTrackId : tracks[0]?.id ?? null;
        set({ musicConsent, isPlaying: musicConsent === 'yes' && tracks.length > 0, currentTrackId: current });
      },
      togglePlay: () => {
        const tracks = publishedTracks(get().audioTracks);
        if (!tracks.length) {
          set({ isPlaying: false, toast: { id: Date.now(), text: 'Ajoutez une musique publiée dans l’administration.' } });
          return;
        }
        const current = tracks.some((track) => track.id === get().currentTrackId) ? get().currentTrackId : tracks[0].id;
        set({ currentTrackId: current, isPlaying: !get().isPlaying });
      },
      selectTrack: (id) => set({ currentTrackId: id, isPlaying: true }),
      nextTrack: () => {
        const tracks = publishedTracks(get().audioTracks);
        if (!tracks.length) return;
        const index = tracks.findIndex((track) => track.id === get().currentTrackId);
        set({ currentTrackId: tracks[(index + 1) % tracks.length].id, isPlaying: true });
      },
      setVolume: (volume) => set({ volume: Math.max(0, Math.min(1, volume)) }),
      setGestureActive: (gestureActive) => set({ gestureActive, gesturePaused: false }),
      setGesturePaused: (gesturePaused) => set({ gesturePaused }),
      pulseDecoration: () => set((state) => ({ decorationPulse: state.decorationPulse + 1 })),
      showToast: (text) => set({ toast: { id: Date.now(), text } }),
      clearToast: () => set({ toast: null }),
      addPhoto: (photo) => set((state) => ({ photos: [...state.photos, { ...photo, id: photo.id || makeId('photo') }] })),
      updatePhoto: (id, changes) => set((state) => ({ photos: state.photos.map((photo) => photo.id === id ? { ...photo, ...changes } : photo) })),
      deletePhoto: (id) => set((state) => ({ photos: state.photos.filter((photo) => photo.id !== id), selectedPhotoId: state.selectedPhotoId === id ? null : state.selectedPhotoId })),
      addVideo: (video) => set((state) => ({ videos: [...state.videos, { ...video, id: video.id || makeId('video') }] })),
      updateVideo: (id, changes) => set((state) => ({ videos: state.videos.map((video) => video.id === id ? { ...video, ...changes } : video) })),
      deleteVideo: (id) => set((state) => ({ videos: state.videos.filter((video) => video.id !== id) })),
      addAudioTrack: (track) => set((state) => ({ audioTracks: [...state.audioTracks, { ...track, id: track.id || makeId('audio') }] })),
      updateAudioTrack: (id, changes) => set((state) => ({ audioTracks: state.audioTracks.map((track) => track.id === id ? { ...track, ...changes } : track) })),
      deleteAudioTrack: (id) => set((state) => ({ audioTracks: state.audioTracks.filter((track) => track.id !== id), currentTrackId: state.currentTrackId === id ? null : state.currentTrackId })),
      addGift: (gift) => set((state) => ({ gifts: [...state.gifts, { ...gift, id: gift.id || makeId('gift') }] })),
      updateGift: (id, changes) => set((state) => ({ gifts: state.gifts.map((gift) => gift.id === id ? { ...gift, ...changes } : gift) })),
      updateMessage: (changes) => set((state) => ({ message: { ...state.message, ...changes, isDemo: false } })),
      updateSettings: (changes) => set((state) => ({ settings: { ...state.settings, ...changes } })),
      replaceContent: (content) => set(content),
      setPreviewSettings: (previewSettings) => set({ previewSettings }),
    }),
    {
      name: 'christmas-wonderland-demo',
      partialize: (state) => ({
        photos: state.photos,
        videos: state.videos,
        audioTracks: state.audioTracks,
        gifts: state.gifts,
        message: state.message,
        settings: state.settings,
        musicConsent: state.musicConsent,
        volume: state.volume,
      }),
    },
  ),
);
