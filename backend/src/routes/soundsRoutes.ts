import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { DaisyColor, PlayHistoryItem, PlaySource, SoundCategory, SoundItem } from '../types/sound.types.js';
import {
  buildSummaryStats,
  isValidAudioUrl,
  readHistory,
  readSounds,
  validateCreateSound,
  writeHistory,
  writeSounds
} from '../services/soundStorageService.js';

const router = Router();

const VALID_CATEGORIES: SoundCategory[] = ['memes', 'games', 'reactions', 'anime', 'cinema'];
const VALID_COLORS: DaisyColor[] = ['primary', 'secondary', 'accent', 'warning', 'error', 'info'];
const VALID_SOURCES: PlaySource[] = ['click', 'hotkey', 'random_mix'];

router.get('/sounds', async (req: Request, res: Response) => {
  const sounds = await readSounds();
  const { category, search, favorite } = req.query;

  let filtered = [...sounds];

  if (typeof category === 'string' && category !== 'all' && category.trim() !== '') {
    filtered = filtered.filter((s) => s.category === category);
  }

  if (typeof search === 'string' && search.trim() !== '') {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter((s) => s.title.toLowerCase().includes(q));
  }

  if (favorite === 'true') {
    filtered = filtered.filter((s) => s.is_favorite);
  }

  res.json(filtered);
});

router.get('/sounds/:id', async (req: Request, res: Response) => {
  const sounds = await readSounds();
  const sound = sounds.find((s) => s.id === req.params.id);
  if (!sound) {
    return res.status(404).json({ error: 'Звук не знайдено' });
  }
  res.json(sound);
});

router.post('/sounds', async (req: Request, res: Response) => {
  const errors = validateCreateSound(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const sounds = await readSounds();
  const normalizedHotkey =
    typeof req.body.hotkey === 'string' && req.body.hotkey.trim() !== '' ? req.body.hotkey.trim() : null;

  if (normalizedHotkey) {
    const duplicate = sounds.find((s) => s.hotkey === normalizedHotkey);
    if (duplicate) {
      return res.status(409).json({
        error: `Гаряча клавіша ${normalizedHotkey} вже зайнята звуком «${duplicate.title}»`
      });
    }
  }

  const newSound: SoundItem = {
    id: uuidv4(),
    title: req.body.title.trim(),
    category: req.body.category,
    audio_url: req.body.audio_url.trim(),
    hotkey: normalizedHotkey,
    color: VALID_COLORS.includes(req.body.color) ? req.body.color : 'primary',
    play_count: 0,
    is_favorite: Boolean(req.body.is_favorite),
    created_at: new Date().toISOString()
  };

  sounds.push(newSound);
  await writeSounds(sounds);
  res.status(201).json(newSound);
});

router.patch('/sounds/:id', async (req: Request, res: Response) => {
  const sounds = await readSounds();
  const index = sounds.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Звук не знайдено' });
  }

  const current = sounds[index];
  const updates: Partial<SoundItem> = {};

  if (req.body.title !== undefined) {
    if (typeof req.body.title !== 'string' || req.body.title.trim().length < 1 || req.body.title.trim().length > 50) {
      return res.status(400).json({ errors: ['Назва звуку має бути від 1 до 50 символів'] });
    }
    updates.title = req.body.title.trim();
  }

  if (req.body.audio_url !== undefined) {
    if (!isValidAudioUrl(req.body.audio_url)) {
      return res.status(400).json({ errors: ['Некоректний URL аудіофайлу'] });
    }
    updates.audio_url = req.body.audio_url.trim();
  }

  if (req.body.category !== undefined) {
    if (!VALID_CATEGORIES.includes(req.body.category)) {
      return res.status(400).json({ errors: ['Некоректна категорія'] });
    }
    updates.category = req.body.category;
  }

  if (req.body.color !== undefined) {
    if (!VALID_COLORS.includes(req.body.color)) {
      return res.status(400).json({ errors: ['Некоректний колір кнопки'] });
    }
    updates.color = req.body.color;
  }

  if (req.body.is_favorite !== undefined) {
    updates.is_favorite = Boolean(req.body.is_favorite);
  }

  if (req.body.hotkey !== undefined) {
    const normalizedHotkey =
      typeof req.body.hotkey === 'string' && req.body.hotkey.trim() !== '' ? req.body.hotkey.trim() : null;

    if (normalizedHotkey) {
      const duplicate = sounds.find((s) => s.hotkey === normalizedHotkey && s.id !== current.id);
      if (duplicate) {
        return res.status(409).json({
          error: `Гаряча клавіша ${normalizedHotkey} вже зайнята звуком «${duplicate.title}»`
        });
      }
    }
    updates.hotkey = normalizedHotkey;
  }

  sounds[index] = { ...current, ...updates };
  await writeSounds(sounds);
  res.json(sounds[index]);
});

router.delete('/sounds/:id', async (req: Request, res: Response) => {
  const sounds = await readSounds();
  const exists = sounds.some((s) => s.id === req.params.id);
  if (!exists) {
    return res.status(404).json({ error: 'Звук не знайдено' });
  }

  const remainingSounds = sounds.filter((s) => s.id !== req.params.id);
  await writeSounds(remainingSounds);

  const history = await readHistory();
  const remainingHistory = history.filter((h) => h.sound_id !== req.params.id);
  await writeHistory(remainingHistory);

  res.status(204).send();
});

router.post('/sounds/:id/play', async (req: Request, res: Response) => {
  const sounds = await readSounds();
  const index = sounds.findIndex((s) => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Звук не знайдено' });
  }

  const source: PlaySource = VALID_SOURCES.includes(req.body?.source) ? req.body.source : 'click';

  sounds[index] = {
    ...sounds[index],
    play_count: sounds[index].play_count + 1
  };
  await writeSounds(sounds);

  const history = await readHistory();
  const event: PlayHistoryItem = {
    id: uuidv4(),
    sound_id: sounds[index].id,
    timestamp: new Date().toISOString(),
    source
  };
  history.push(event);
  await writeHistory(history);

  res.json(sounds[index]);
});

router.post('/sounds/random', async (_req: Request, res: Response) => {
  const sounds = await readSounds();
  if (sounds.length === 0) {
    return res.status(404).json({ error: 'Бібліотека звуків порожня' });
  }
  const randomIndex = Math.floor(Math.random() * sounds.length);
  res.json(sounds[randomIndex]);
});

router.get('/stats/summary', async (_req: Request, res: Response) => {
  const summary = await buildSummaryStats();
  res.json(summary);
});

export default router;
