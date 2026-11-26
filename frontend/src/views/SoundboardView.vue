<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import {
  Flame,
  Volume2,
  VolumeX,
  Search,
  Shuffle,
  Plus,
  Play,
  Star,
  BarChart3,
  Radio
} from 'lucide-vue-next';
import { useSoundMutations, useSounds, useSummaryStats } from '../composables/useSounds';
import { soundService } from '../services/soundService';
import { useToasts } from '../composables/useToasts';
import {
  CreateSoundPayload,
  PlaySource,
  SoundCategory,
  SoundItem
} from '../types/sound.types';
import SoundPadCard from '../components/SoundPadCard.vue';
import SoundFormModal from '../components/SoundFormModal.vue';

const { addToast } = useToasts();

const filters = ref<{
  category: string;
  search: string;
  favoriteOnly: boolean;
}>({
  category: 'all',
  search: '',
  favoriteOnly: false
});

const { data: sounds, isLoading, isError } = useSounds(filters);
const { data: summary } = useSummaryStats();
const { createSound, updateSound, deleteSound, recordPlay } = useSoundMutations();

const volume = ref(80);
const isMuted = ref(false);
const activeSoundId = ref<string | null>(null);
const isModalOpen = ref(false);
const editingSound = ref<SoundItem | null>(null);

let currentAudio: HTMLAudioElement | null = null;
let highlightTimer: number | null = null;

const categories: { id: string; label: string }[] = [
  { id: 'all', label: 'Всі' },
  { id: 'memes', label: 'Меми' },
  { id: 'games', label: 'Ігри' },
  { id: 'reactions', label: 'Реакції' },
  { id: 'anime', label: 'Аніме' },
  { id: 'cinema', label: 'Кіно' }
];

const categoryLabels: Record<SoundCategory, string> = {
  memes: 'Меми',
  games: 'Ігри',
  reactions: 'Реакції',
  anime: 'Аніме',
  cinema: 'Кіно'
};

const triggerSound = (sound: SoundItem, source: PlaySource) => {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }

  activeSoundId.value = sound.id;
  if (highlightTimer) {
    window.clearTimeout(highlightTimer);
  }
  highlightTimer = window.setTimeout(() => {
    activeSoundId.value = null;
  }, 650);

  const audio = new Audio(sound.audio_url);
  audio.volume = isMuted.value ? 0 : volume.value / 100;
  currentAudio = audio;

  audio.addEventListener('error', () => {
    addToast(`Помилка завантаження аудіофайлу для «${sound.title}»`, 'error');
  });

  audio.play().catch(() => {
    addToast(`Не вдалося відтворити аудіо «${sound.title}»`, 'error');
  });

  recordPlay.mutate({ id: sound.id, source });
};

const handleRandomPlay = async () => {
  try {
    const randomSound = await soundService.random();
    triggerSound(randomSound, 'random_mix');
  } catch {
    addToast('Не вдалося отримати випадковий звук', 'error');
  }
};

const handleGlobalKeydown = (event: KeyboardEvent) => {
  if (isModalOpen.value || event.repeat) return;

  const target = event.target as HTMLElement | null;
  if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
    return;
  }

  if (!sounds.value) return;
  const matched = sounds.value.find((s) => s.hotkey === event.code);
  if (matched) {
    event.preventDefault();
    triggerSound(matched, 'hotkey');
  }
};

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown);
});

const openCreateModal = () => {
  editingSound.value = null;
  isModalOpen.value = true;
};

const openEditModal = (sound: SoundItem) => {
  editingSound.value = sound;
  isModalOpen.value = true;
};

const handleSaveSound = async (payload: CreateSoundPayload) => {
  try {
    if (editingSound.value) {
      await updateSound.mutateAsync({ id: editingSound.value.id, payload });
      addToast(`Звук «${payload.title}» оновлено`, 'success');
    } else {
      await createSound.mutateAsync(payload);
      addToast(`Звук «${payload.title}» додано до бібліотеки`, 'success');
    }
    isModalOpen.value = false;
  } catch (err: any) {
    const status = err?.response?.status;
    if (status === 409) {
      addToast(err.response?.data?.error || 'Колізія гарячої клавіші', 'warning');
    } else {
      const msg = err?.response?.data?.errors?.[0] || err?.response?.data?.error || 'Помилка збереження звуку';
      addToast(msg, 'error');
    }
  }
};

const handleToggleFavorite = async (sound: SoundItem) => {
  try {
    await updateSound.mutateAsync({
      id: sound.id,
      payload: { is_favorite: !sound.is_favorite }
    });
  } catch {
    addToast('Не вдалося оновити статус обраного', 'error');
  }
};

const handleDeleteSound = async (sound: SoundItem) => {
  try {
    await deleteSound.mutateAsync(sound.id);
    addToast(`Звук «${sound.title}» видалено`, 'info');
  } catch {
    addToast('Помилка видалення звуку', 'error');
  }
};
</script>

<template>
  <div class="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
    <header class="card bg-base-100 shadow-md border border-base-300 p-4 md:p-6">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="p-3 rounded-2xl bg-primary text-primary-content">
            <Radio class="w-7 h-7" />
          </div>
          <div>
            <h1 class="text-2xl font-extrabold tracking-tight">Meme Soundboard & Audio Vault</h1>
            <p class="text-sm opacity-70">Студентський хаб мемних звуків та аудіоефектів</p>
          </div>
        </div>

        <div v-if="summary" class="flex flex-wrap items-center gap-3">
          <div
            v-if="summary.soundOfTheDay"
            class="flex items-center gap-3 px-4 py-2 rounded-xl bg-warning/15 border border-warning/40"
          >
            <Flame class="w-5 h-5 text-warning shrink-0" />
            <div class="text-xs">
              <div class="uppercase font-bold text-warning">Звук дня</div>
              <div class="font-semibold text-sm">
                {{ summary.soundOfTheDay.sound.title }} ({{ summary.soundOfTheDay.recentPlays }})
              </div>
            </div>
            <button
              type="button"
              class="btn btn-warning btn-xs btn-circle"
              title="Відтворити звук дня"
              @click="triggerSound(summary.soundOfTheDay.sound, 'click')"
            >
              <Play class="w-3.5 h-3.5 fill-current" />
            </button>
          </div>

          <div class="flex items-center gap-2 px-4 py-2 rounded-xl bg-base-200 text-xs">
            <BarChart3 class="w-4 h-4 text-primary" />
            <div>
              <div class="opacity-70">Всього запусків: <strong>{{ summary.totalPlays }}</strong></div>
              <div v-if="summary.topCategory" class="opacity-70">
                Топ категорія: <strong>{{ categoryLabels[summary.topCategory.category] }}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="divider my-3"></div>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div class="md:col-span-5 relative">
          <label class="input input-bordered flex items-center gap-2 w-full">
            <Search class="w-4 h-4 opacity-60" />
            <input
              v-model="filters.search"
              type="text"
              class="grow"
              placeholder="Пошук мемного звуку за назвою..."
            />
          </label>
        </div>

        <div class="md:col-span-3 flex items-center gap-2 bg-base-200 px-3 py-2 rounded-lg">
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-circle"
            @click="isMuted = !isMuted"
          >
            <VolumeX v-if="isMuted || volume === 0" class="w-5 h-5 text-error" />
            <Volume2 v-else class="w-5 h-5 text-primary" />
          </button>
          <input
            v-model.number="volume"
            type="range"
            min="0"
            max="100"
            class="range range-primary range-xs flex-1"
            @input="isMuted = false"
          />
          <span class="text-xs font-mono w-9 text-right">{{ isMuted ? '0%' : `${volume}%` }}</span>
        </div>

        <div class="md:col-span-4 flex flex-wrap justify-end gap-2">
          <button type="button" class="btn btn-secondary gap-2" @click="handleRandomPlay">
            <Shuffle class="w-4 h-4" />
            <span>Рандомний мем</span>
          </button>
          <button type="button" class="btn btn-primary gap-2" @click="openCreateModal">
            <Plus class="w-4 h-4" />
            <span>Додати звук</span>
          </button>
        </div>
      </div>
    </header>

    <div class="flex flex-wrap items-center justify-between gap-3">
      <div role="tablist" class="tabs tabs-boxed bg-base-100 p-1 shadow-sm">
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          role="tab"
          class="tab font-medium"
          :class="{ 'tab-active': filters.category === cat.id && !filters.favoriteOnly }"
          @click="filters.category = cat.id; filters.favoriteOnly = false"
        >
          {{ cat.label }}
        </button>
      </div>

      <button
        type="button"
        class="btn btn-sm gap-2"
        :class="filters.favoriteOnly ? 'btn-warning' : 'btn-outline'"
        @click="filters.favoriteOnly = !filters.favoriteOnly"
      >
        <Star class="w-4 h-4" :class="filters.favoriteOnly ? 'fill-current' : ''" />
        <span>Обрані звуки</span>
      </button>
    </div>

    <div v-if="isLoading" class="flex justify-center py-16">
      <span class="loading loading-spinner loading-lg text-primary"></span>
    </div>

    <div v-else-if="isError" class="alert alert-error">
      <span>Помилка підключення до сервера API. Переконайтеся, що бекенд запущено на порту 3000.</span>
    </div>

    <div v-else-if="!sounds || sounds.length === 0" class="card bg-base-100 p-12 text-center shadow-sm border border-base-300">
      <h3 class="text-xl font-bold mb-2">Звуків не знайдено</h3>
      <p class="opacity-70 mb-4">Спробуйте змінити фільтр категорії, пошуковий запит або додайте власний звук.</p>
      <div class="flex justify-center gap-3">
        <button
          type="button"
          class="btn btn-outline"
          @click="filters = { category: 'all', search: '', favoriteOnly: false }"
        >
          Скинути фільтри
        </button>
        <button type="button" class="btn btn-primary gap-2" @click="openCreateModal">
          <Plus class="w-4 h-4" />
          <span>Додати звук</span>
        </button>
      </div>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      <SoundPadCard
        v-for="sound in sounds"
        :key="sound.id"
        :sound="sound"
        :is-playing="activeSoundId === sound.id"
        @play="(item) => triggerSound(item, 'click')"
        @toggle-favorite="handleToggleFavorite"
        @edit="openEditModal"
        @delete="handleDeleteSound"
      />
    </div>

    <SoundFormModal
      :is-open="isModalOpen"
      :editing-sound="editingSound"
      :is-submitting="createSound.isPending.value || updateSound.isPending.value"
      @close="isModalOpen = false"
      @save="handleSaveSound"
    />
  </div>
</template>
