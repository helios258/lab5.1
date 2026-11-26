import { computed, Ref } from 'vue';
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { soundService } from '../services/soundService';
import {
  CreateSoundPayload,
  PlaySource,
  SoundItem,
  UpdateSoundPayload
} from '../types/sound.types';

export function useSounds(filters: Ref<{ category: string; search: string; favoriteOnly: boolean }>) {
  const queryParams = computed(() => ({
    category: filters.value.category,
    search: filters.value.search,
    favorite: filters.value.favoriteOnly ? 'true' : undefined
  }));

  return useQuery({
    queryKey: ['sounds', queryParams],
    queryFn: () => soundService.getAll(queryParams.value),
    staleTime: 60 * 1000
  });
}

export function useSummaryStats() {
  return useQuery({
    queryKey: ['summary-stats'],
    queryFn: () => soundService.getSummary(),
    staleTime: 30 * 1000
  });
}

export function useSoundMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['sounds'] });
    queryClient.invalidateQueries({ queryKey: ['summary-stats'] });
  };

  const createSound = useMutation({
    mutationFn: (payload: CreateSoundPayload) => soundService.create(payload),
    onSuccess: invalidateAll
  });

  const updateSound = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateSoundPayload }) =>
      soundService.update(id, payload),
    onSuccess: invalidateAll
  });

  const deleteSound = useMutation({
    mutationFn: (id: string) => soundService.delete(id),
    onSuccess: invalidateAll
  });

  const recordPlay = useMutation({
    mutationFn: ({ id, source }: { id: string; source: PlaySource }) =>
      soundService.play(id, source),
    onSuccess: (updatedSound: SoundItem) => {
      queryClient.setQueriesData<SoundItem[]>({ queryKey: ['sounds'] }, (old) => {
        if (!old) return old;
        return old.map((item) => (item.id === updatedSound.id ? updatedSound : item));
      });
      queryClient.invalidateQueries({ queryKey: ['summary-stats'] });
    }
  });

  return {
    createSound,
    updateSound,
    deleteSound,
    recordPlay
  };
}
