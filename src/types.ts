export type Panel = 'gallery' | 'videos' | 'music' | 'wishes' | 'help' | 'gifts' | null;

export interface Photo {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  album: string;
  displayOrder: number;
  isPublished: boolean;
  visitorId?: string;
  isDemo?: boolean;
}

export interface VideoEntry {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  displayOrder: number;
  isPublished: boolean;
  isDemo?: boolean;
}

export interface AudioTrack {
  id: string;
  title: string;
  audioUrl: string;
  displayOrder: number;
  isPrimary: boolean;
  isPublished: boolean;
  isDemo?: boolean;
}

export interface Gift {
  id: string;
  title: string;
  message: string;
  imageUrl?: string;
  videoUrl?: string;
  isActive: boolean;
  displayOrder: number;
  visitorId?: string;
  isDemo?: boolean;
}

export interface YearMessage {
  id?: string;
  title: string;
  content: string;
  signature: string;
  year: string;
  targetDate?: string;
  backgroundUrl?: string;
  isPublished?: boolean;
  publicationDate?: string;
  visitorId?: string;
  createdAt?: string;
  isDemo?: boolean;
}

export interface TreeSettings {
  treeScale: number;
  lightIntensity: number;
  garlandColor: string;
  rotationSpeed: number;
  snowAmount: number;
  particleDensity: number;
  ornamentPalette: string;
  starType: 'classic' | 'future';
  giftsVisible: boolean;
  angelVisible: boolean;
  appleVisible: boolean;
  miniTreesVisible: boolean;
  snowGlobeVisible: boolean;
  angelScale: number;
  appleScale: number;
  miniTreesScale: number;
  snowGlobeScale: number;
  theme: string;
}

export interface ToastMessage {
  id: number;
  text: string;
}
