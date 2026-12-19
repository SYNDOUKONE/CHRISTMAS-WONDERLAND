import type { AudioTrack, Gift, Photo, TreeSettings, YearMessage } from '../types';

export const demoPhotos: Photo[] = [
  {
    id: 'demo-souvenir-1',
    title: 'Lumière de démonstration',
    description: 'Visuel vectoriel de démonstration — remplacez-le par vos photos dans l’administration.',
    imageUrl: '/demo/souvenir-1.svg',
    album: 'Démonstration',
    displayOrder: 1,
    isPublished: true,
    isDemo: true,
  },
  {
    id: 'demo-souvenir-2',
    title: 'Étoile de démonstration',
    description: 'Visuel vectoriel de démonstration — remplacez-le par vos photos dans l’administration.',
    imageUrl: '/demo/souvenir-2.svg',
    album: 'Démonstration',
    displayOrder: 2,
    isPublished: true,
    isDemo: true,
  },
  {
    id: 'demo-souvenir-3',
    title: 'Hiver de démonstration',
    description: 'Visuel vectoriel de démonstration — remplacez-le par vos photos dans l’administration.',
    imageUrl: '/demo/souvenir-3.svg',
    album: 'Démonstration',
    displayOrder: 3,
    isPublished: true,
    isDemo: true,
  },
];

export const demoAudioTracks: AudioTrack[] = [
  {
    id: 'demo-ambiance',
    title: 'Ambiance de démonstration',
    audioUrl: '/demo/noel-ambiance.wav',
    displayOrder: 1,
    isPrimary: true,
    isPublished: true,
    isDemo: true,
  },
];

export const demoGifts: Gift[] = [
  {
    id: 'demo-gift-1',
    title: 'Cadeau de démonstration 1',
    message: 'Ce message est un exemple. L’administrateur pourra le remplacer par un souvenir personnel.',
    isActive: true,
    displayOrder: 1,
    isDemo: true,
  },
  {
    id: 'demo-gift-2',
    title: 'Cadeau de démonstration 2',
    message: 'Un vœu de démonstration pour illustrer l’ouverture interactive des cadeaux.',
    isActive: true,
    displayOrder: 2,
    isDemo: true,
  },
  {
    id: 'demo-gift-3',
    title: 'Cadeau de démonstration 3',
    message: 'Que cette nouvelle année vous apporte douceur, lumière et belles rencontres.',
    isActive: true,
    displayOrder: 3,
    isDemo: true,
  },
];

export const defaultMessage: YearMessage = {
  title: 'Un nouveau chapitre commence...',
  content: 'Que la magie de Noël illumine vos souvenirs et que cette nouvelle année soit remplie de bonheur.',
  signature: 'L’équipe Christmas Wonderland',
  year: new Date().getFullYear().toString(),
  isDemo: true,
};

export const defaultTreeSettings: TreeSettings = {
  treeScale: 1,
  lightIntensity: 1,
  garlandColor: '#FFD700',
  rotationSpeed: 0.6,
  snowAmount: 0.65,
  particleDensity: 0.5,
  ornamentPalette: 'traditionnel',
  starType: 'classic',
  giftsVisible: true,
  angelVisible: true,
  appleVisible: true,
  miniTreesVisible: true,
  snowGlobeVisible: true,
  angelScale: 1,
  appleScale: 1,
  miniTreesScale: 0.75,
  snowGlobeScale: 1,
  theme: 'traditionnel',
};
