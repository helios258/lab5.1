import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  DaisyColor,
  PlayHistoryItem,
  PlaySource,
  SoundCategory,
  SoundItem,
  SummaryStats
} from '../types/sound.types.js';

const SOUNDS_FILE = path.join(process.cwd(), 'sounds.json');
const HISTORY_FILE = path.join(process.cwd(), 'play_history.json');

const VALID_CATEGORIES: SoundCategory[] = ['memes', 'games', 'reactions', 'anime', 'cinema'];
const VALID_COLORS: DaisyColor[] = ['primary', 'secondary', 'accent', 'warning', 'error', 'info'];

export async function readSounds(): Promise<SoundItem[]> {
  try {
    const raw = await fs.readFile(SOUNDS_FILE, 'utf-8');
    return JSON.parse(raw) as SoundItem[];
  } catch {
    const now = Date.now();
    const initialSounds: SoundItem[] = [
      {
        id: uuidv4(),
        title: 'AK-47 CS:GO',
        category: 'games',
        audio_url: 'http://localhost:3000/audio/ak-47-zatvor-strelba-magazin-cs-go.mp3',
        hotkey: 'Digit1',
        color: 'warning',
        play_count: 12,
        is_favorite: true,
        created_at: new Date(now - 86400000 * 6).toISOString()
      },
      {
        id: uuidv4(),
        title: 'Apple Pay',
        category: 'reactions',
        audio_url: 'http://localhost:3000/audio/applepay.mp3',
        hotkey: 'Digit2',
        color: 'info',
        play_count: 9,
        is_favorite: false,
        created_at: new Date(now - 86400000 * 5).toISOString()
      },
      {
        id: uuidv4(),
        title: 'Hasta La Vista',
        category: 'cinema',
        audio_url: 'http://localhost:3000/audio/astalavista.mp3',
        hotkey: 'Digit3',
        color: 'error',
        play_count: 7,
        is_favorite: false,
        created_at: new Date(now - 86400000 * 4).toISOString()
      },
      {
        id: uuidv4(),
        title: 'Baby Laughing',
        category: 'memes',
        audio_url: 'http://localhost:3000/audio/baby-laughing-meme.mp3',
        hotkey: 'Digit4',
        color: 'secondary',
        play_count: 15,
        is_favorite: true,
        created_at: new Date(now - 86400000 * 3).toISOString()
      },
      {
        id: uuidv4(),
        title: 'Game Won',
        category: 'games',
        audio_url: 'http://localhost:3000/audio/game-won.mp3',
        hotkey: 'KeyQ',
        color: 'accent',
        play_count: 8,
        is_favorite: false,
        created_at: new Date(now - 86400000 * 2).toISOString()
      },
      {
        id: uuidv4(),
        title: 'Joker Laugh',
        category: 'cinema',
        audio_url: 'http://localhost:3000/audio/joker-smeh-1.mp3',
        hotkey: 'KeyW',
        color: 'primary',
        play_count: 10,
        is_favorite: false,
        created_at: new Date(now - 86400000 * 2).toISOString()
      },
      {
        id: uuidv4(),
        title: 'Хто пчелок уважает',
        category: 'memes',
        audio_url: 'http://localhost:3000/audio/kto-pchelok-uvazhaet.mp3',
        hotkey: 'KeyE',
        color: 'warning',
        play_count: 14,
        is_favorite: true,
        created_at: new Date(now - 86400000).toISOString()
      },
      {
        id: uuidv4(),
        title: 'M-E-O-W',
        category: 'reactions',
        audio_url: 'http://localhost:3000/audio/m-e-o-w.mp3',
        hotkey: 'KeyR',
        color: 'info',
        play_count: 6,
        is_favorite: false,
        created_at: new Date(now - 43200000).toISOString()
      },
      {
        id: uuidv4(),
        title: 'А вот так мне нравится',
        category: 'reactions',
        audio_url: 'http://localhost:3000/audio/ooo-a-vot-tak-mne-nravitsja.mp3',
        hotkey: 'KeyA',
        color: 'secondary',
        play_count: 11,
        is_favorite: true,
        created_at: new Date(now - 28800000).toISOString()
      },
      {
        id: uuidv4(),
        title: 'Sunstrike Dota 2',
        category: 'games',
        audio_url: 'http://localhost:3000/audio/sunstrike-dota2.mp3',
        hotkey: 'KeyS',
        color: 'error',
        play_count: 9,
        is_favorite: false,
        created_at: new Date(now - 14400000).toISOString()
      },
      {
        id: uuidv4(),
        title: 'Tiki Tiki Boosted',
        category: 'anime',
        audio_url: 'http://localhost:3000/audio/tiki-tiki-boosted.mp3',
        hotkey: 'KeyD',
        color: 'accent',
        play_count: 7,
        is_favorite: false,
        created_at: new Date(now - 7200000).toISOString()
      },
      {
        id: uuidv4(),
        title: 'Vine Boom',
        category: 'memes',
        audio_url: 'http://localhost:3000/audio/vine-boom.mp3',
        hotkey: 'KeyF',
        color: 'primary',
        play_count: 16,
        is_favorite: true,
        created_at: new Date(now - 3600000).toISOString()
      }
    ];
    await writeSounds(initialSounds);
    return initialSounds;
  }
}

export async function writeSounds(sounds: SoundItem[]): Promise<void> {
  await fs.writeFile(SOUNDS_FILE, JSON.stringify(sounds, null, 2), 'utf-8');
}

export async function readHistory(): Promise<PlayHistoryItem[]> {
  try {
    const raw = await fs.readFile(HISTORY_FILE, 'utf-8');
    return JSON.parse(raw) as PlayHistoryItem[];
  } catch {
    const sounds = await readSounds();
    const now = Date.now();
    const initialHistory: PlayHistoryItem[] = [];
    const sources: PlaySource[] = ['click', 'hotkey', 'random_mix'];

    sounds.forEach((sound, idx) => {
      for (let i = 0; i < sound.play_count; i++) {
        initialHistory.push({
          id: uuidv4(),
          sound_id: sound.id,
          timestamp: new Date(now - (i * 1800000 + idx * 600000)).toISOString(),
          source: sources[(i + idx) % sources.length]
        });
      }
    });

    await writeHistory(initialHistory);
    return initialHistory;
  }
}

export async function writeHistory(history: PlayHistoryItem[]): Promise<void> {
  await fs.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2), 'utf-8');
}

export function isValidAudioUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/audio/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateCreateSound(body: Record<string, unknown>): string[] {
  const errors: string[] = [];

  if (!body.title || typeof body.title !== 'string' || body.title.trim().length < 1 || body.title.trim().length > 50) {
    errors.push('Назва звуку обов’язкова (1–50 символів)');
  }
  if (!isValidAudioUrl(body.audio_url as string)) {
    errors.push('Вкажіть коректний URL аудіофайлу (http:// або https://)');
  }
  if (!VALID_CATEGORIES.includes(body.category as SoundCategory)) {
    errors.push('Оберіть коректну категорію');
  }
  if (body.color !== undefined && !VALID_COLORS.includes(body.color as DaisyColor)) {
    errors.push('Некоректний колір кнопки DaisyUI');
  }
  if (body.hotkey !== undefined && body.hotkey !== null && typeof body.hotkey !== 'string') {
    errors.push('Некоректний формат гарячої клавіші');
  }

  return errors;
}

export async function buildSummaryStats(): Promise<SummaryStats> {
  const sounds = await readSounds();
  const history = await readHistory();

  const totalPlays = sounds.reduce((sum, s) => sum + s.play_count, 0);

  if (sounds.length === 0) {
    return { totalPlays: 0, soundOfTheDay: null, topCategory: null };
  }

  const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
  const recentLogs = history.filter((h) => new Date(h.timestamp).getTime() >= dayAgo);

  const countsBySound = new Map<string, number>();
  for (const item of recentLogs) {
    countsBySound.set(item.sound_id, (countsBySound.get(item.sound_id) || 0) + 1);
  }

  let bestSound = sounds[0];
  let bestRecentCount = countsBySound.get(bestSound.id) || 0;

  for (const s of sounds) {
    const recent = countsBySound.get(s.id) || 0;
    if (recent > bestRecentCount || (recent === bestRecentCount && s.play_count > bestSound.play_count)) {
      bestSound = s;
      bestRecentCount = recent;
    }
  }

  const categoryCounts = new Map<SoundCategory, number>();
  for (const s of sounds) {
    categoryCounts.set(s.category, (categoryCounts.get(s.category) || 0) + s.play_count);
  }

  let topCategory: SoundCategory = sounds[0].category;
  let topCategoryPlays = -1;
  for (const [cat, plays] of categoryCounts.entries()) {
    if (plays > topCategoryPlays) {
      topCategory = cat;
      topCategoryPlays = plays;
    }
  }

  return {
    totalPlays,
    soundOfTheDay: {
      sound: bestSound,
      recentPlays: bestRecentCount > 0 ? bestRecentCount : bestSound.play_count
    },
    topCategory: {
      category: topCategory,
      plays: topCategoryPlays
    }
  };
}