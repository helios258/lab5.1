<script setup lang="ts">
import { ref, watch } from 'vue';
import { Keyboard, X, Save } from 'lucide-vue-next';
import {
  CreateSoundPayload,
  DaisyColor,
  SoundCategory,
  SoundItem
} from '../types/sound.types';

const props = defineProps<{
  isOpen: boolean;
  editingSound: SoundItem | null;
  isSubmitting: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', payload: CreateSoundPayload): void;
}>();

const title = ref('');
const audioUrl = ref('');
const category = ref<SoundCategory>('memes');
const color = ref<DaisyColor>('primary');
const hotkey = ref<string | null>(null);
const isFavorite = ref(false);
const isCapturingKey = ref(false);

const categories: { value: SoundCategory; label: string }[] = [
  { value: 'memes', label: 'Меми' },
  { value: 'games', label: 'Ігри' },
  { value: 'reactions', label: 'Реакції' },
  { value: 'anime', label: 'Аніме' },
  { value: 'cinema', label: 'Кіно' }
];

const colors: { value: DaisyColor; label: string; btnClass: string }[] = [
  { value: 'primary', label: 'Primary', btnClass: 'btn-primary' },
  { value: 'secondary', label: 'Secondary', btnClass: 'btn-secondary' },
  { value: 'accent', label: 'Accent', btnClass: 'btn-accent' },
  { value: 'info', label: 'Info', btnClass: 'btn-info' },
  { value: 'warning', label: 'Warning', btnClass: 'btn-warning' },
  { value: 'error', label: 'Error', btnClass: 'btn-error' }
];

watch(
  () => props.isOpen,
  (open) => {
    if (!open) {
      isCapturingKey.value = false;
      return;
    }
    if (props.editingSound) {
      title.value = props.editingSound.title;
      audioUrl.value = props.editingSound.audio_url;
      category.value = props.editingSound.category;
      color.value = props.editingSound.color;
      hotkey.value = props.editingSound.hotkey;
      isFavorite.value = props.editingSound.is_favorite;
    } else {
      title.value = '';
      audioUrl.value = '';
      category.value = 'memes';
      color.value = 'primary';
      hotkey.value = null;
      isFavorite.value = false;
    }
  }
);

const handleKeyCapture = (event: KeyboardEvent) => {
  if (!isCapturingKey.value) return;
  event.preventDefault();
  event.stopPropagation();

  if (event.code === 'Escape') {
    isCapturingKey.value = false;
    return;
  }
  hotkey.value = event.code;
  isCapturingKey.value = false;
};

const handleSubmit = () => {
  emit('save', {
    title: title.value.trim(),
    audio_url: audioUrl.value.trim(),
    category: category.value,
    color: color.value,
    hotkey: hotkey.value,
    is_favorite: isFavorite.value
  });
};
</script>

<template>
  <dialog v-if="isOpen" class="modal modal-open" @keydown="handleKeyCapture">
    <div class="modal-box max-w-lg">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-bold text-xl">
          {{ editingSound ? 'Редагувати звук' : 'Додати новий мем-звук' }}
        </h3>
        <button type="button" class="btn btn-sm btn-circle btn-ghost" @click="emit('close')">
          <X class="w-4 h-4" />
        </button>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div class="form-control">
          <label class="label">
            <span class="label-text font-medium">Назва звуку</span>
          </label>
          <input
            v-model="title"
            type="text"
            required
            maxlength="50"
            placeholder="Наприклад: Emotional Damage"
            class="input input-bordered w-full"
          />
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text font-medium">Прямий URL аудіофайлу (.mp3 / .wav)</span>
          </label>
          <input
            v-model="audioUrl"
            type="text"
            required
            placeholder="https://example.com/sound.mp3"
            class="input input-bordered w-full"
          />
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text font-medium">Категорія</span>
          </label>
          <select v-model="category" class="select select-bordered w-full">
            <option v-for="cat in categories" :key="cat.value" :value="cat.value">
              {{ cat.label }}
            </option>
          </select>
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text font-medium">Колір кнопки DaisyUI</span>
          </label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="item in colors"
              :key="item.value"
              type="button"
              class="btn btn-sm"
              :class="[item.btnClass, color === item.value ? 'ring-2 ring-offset-2 ring-base-content' : 'opacity-75']"
              @click="color = item.value"
            >
              {{ item.label }}
            </button>
          </div>
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text font-medium">Гаряча клавіша (Hotkey)</span>
          </label>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="btn flex-1 justify-start gap-2"
              :class="isCapturingKey ? 'btn-warning animate-pulse' : 'btn-outline'"
              @click="isCapturingKey = !isCapturingKey"
            >
              <Keyboard class="w-4 h-4" />
              <span v-if="isCapturingKey">Натисніть будь-яку клавішу на клавіатурі...</span>
              <span v-else-if="hotkey">Призначено: {{ hotkey }}</span>
              <span v-else>Натисніть, щоб прив’язати клавішу</span>
            </button>

            <button
              v-if="hotkey"
              type="button"
              class="btn btn-ghost btn-square"
              title="Очистити клавішу"
              @click="hotkey = null"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div class="modal-action">
          <button type="button" class="btn btn-ghost" @click="emit('close')">Скасувати</button>
          <button type="submit" class="btn btn-primary gap-2" :disabled="isSubmitting">
            <Save class="w-4 h-4" />
            <span>Зберегти</span>
          </button>
        </div>
      </form>
    </div>
    <form method="dialog" class="modal-backdrop">
      <button type="button" @click="emit('close')">close</button>
    </form>
  </dialog>
</template>
