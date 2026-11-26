import { apiClient } from '../api/baseApi';
import {
  CreateSoundPayload,
  PlaySource,
  SoundItem,
  SummaryStats,
  UpdateSoundPayload
} from '../types/sound.types';

export const soundService = {
  getAll: async (params?: { category?: string; search?: string; favorite?: string }): Promise<SoundItem[]> => {
    const { data } = await apiClient.get('/sounds', { params });
    return data;
  },
  getById: async (id: string): Promise<SoundItem> => {
    const { data } = await apiClient.get(`/sounds/${id}`);
    return data;
  },
  create: async (payload: CreateSoundPayload): Promise<SoundItem> => {
    const { data } = await apiClient.post('/sounds', payload);
    return data;
  },
  update: async (id: string, payload: UpdateSoundPayload): Promise<SoundItem> => {
    const { data } = await apiClient.patch(`/sounds/${id}`, payload);
    return data;
  },
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/sounds/${id}`);
  },
  play: async (id: string, source: PlaySource): Promise<SoundItem> => {
    const { data } = await apiClient.post(`/sounds/${id}/play`, { source });
    return data;
  },
  random: async (): Promise<SoundItem> => {
    const { data } = await apiClient.post('/sounds/random');
    return data;
  },
  getSummary: async (): Promise<SummaryStats> => {
    const { data } = await apiClient.get('/stats/summary');
    return data;
  }
};
