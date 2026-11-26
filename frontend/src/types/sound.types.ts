export type SoundCategory = 'memes' | 'games' | 'reactions' | 'anime' | 'cinema';
export type DaisyColor = 'primary' | 'secondary' | 'accent' | 'warning' | 'error' | 'info';
export type PlaySource = 'click' | 'hotkey' | 'random_mix';

export interface SoundItem {
  id: string;
  title: string;
  category: SoundCategory;
  audio_url: string;
  hotkey: string | null;
  color: DaisyColor;
  play_count: number;
  is_favorite: boolean;
  created_at: string;
}

export interface CreateSoundPayload {
  title: string;
  category: SoundCategory;
  audio_url: string;
  hotkey: string | null;
  color: DaisyColor;
  is_favorite?: boolean;
}

export interface UpdateSoundPayload {
  title?: string;
  category?: SoundCategory;
  audio_url?: string;
  hotkey?: string | null;
  color?: DaisyColor;
  is_favorite?: boolean;
}

export interface SummaryStats {
  totalPlays: number;
  soundOfTheDay: {
    sound: SoundItem;
    recentPlays: number;
  } | null;
  topCategory: {
    category: SoundCategory;
    plays: number;
  } | null;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  text: string;
}
