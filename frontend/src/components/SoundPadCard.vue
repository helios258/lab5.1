<script setup lang="ts">
import { computed } from 'vue';
import { Volume2, Star, Pencil, Trash2, Keyboard, Play } from 'lucide-vue-next';
import { DaisyColor, SoundCategory, SoundItem } from '../types/sound.types';

const props = defineProps<{
  sound: SoundItem;
  isPlaying: boolean;
}>();

const emit = defineEmits<{
  (e: 'play', sound: SoundItem): void;
  (e: 'toggle-favorite', sound: SoundItem): void;
  (e: 'edit', sound: SoundItem): void;
  (e: 'delete', sound: SoundItem): void;
}>();

const colorStyleMap: Record<DaisyColor, string> = {
  primary: 'bg-primary text-primary-content border-primary',
  secondary: 'bg-secondary text-secondary-content border-secondary',
  accent: 'bg-accent text-accent-content border-accent',
  warning: 'bg-warning text-warning-content border-warning',
  error: 'bg-error text-error-content border-error',
  info: 'bg-info text-info-content border-info'
};

const categoryLabels: Record<SoundCategory, string> = {
  memes: 'Меми',
  games: 'Ігри',
  reactions: 'Реакції',
  anime: 'Аніме',
  cinema: 'Кіно'
};

const formattedHotkey = computed(() => {
  if (!props.sound.hotkey) return null;
  return props.sound.hotkey.replace(/^Key/, '').replace(/^Digit/, '');
});
</script>

<template>
  <div
    role="button"
    tabindex="0"
    @click="emit('play', sound)"
    @keydown.enter.prevent="emit('play', sound)"
    class="card border-2 shadow-md cursor-pointer select-none transition-all duration-150 hover:brightness-105 active:scale-95"
    :class="[
      colorStyleMap[sound.color] || colorStyleMap.primary,
      isPlaying ? 'scale-95 ring-4 ring-base-content/70 animate-pulse' : ''
    ]"
  >
    <div class="card-body p-4 justify-between gap-3">
      <div class="flex items-start justify-between gap-2">
        <span class="badge badge-neutral badge-sm font-medium">
          {{ categoryLabels[sound.category] }}
        </span>

        <div class="flex items-center gap-1" @click.stop>
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-circle"
            title="В обране"
            @click="emit('toggle-favorite', sound)"
          >
            <Star class="w-4 h-4" :class="sound.is_favorite ? 'fill-current' : ''" />
          </button>
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-circle"
            title="Редагувати"
            @click="emit('edit', sound)"
          >
            <Pencil class="w-4 h-4" />
          </button>
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-circle"
            title="Видалити"
            @click="emit('delete', sound)"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>

      <div class="flex items-center gap-3 my-1">
        <div class="p-2.5 rounded-xl bg-black/15">
          <Play v-if="isPlaying" class="w-6 h-6 fill-current" />
          <Volume2 v-else class="w-6 h-6" />
        </div>
        <h2 class="card-title text-lg leading-tight break-words">{{ sound.title }}</h2>
      </div>

      <div class="flex items-center justify-between pt-2 border-t border-black/15 text-xs font-semibold">
        <div v-if="formattedHotkey" class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/20">
          <Keyboard class="w-3.5 h-3.5" />
          <span>[ {{ formattedHotkey }} ]</span>
        </div>
        <div v-else class="opacity-70">Без клавіші</div>

        <div class="inline-flex items-center gap-1">
          <Volume2 class="w-3.5 h-3.5" />
          <span>{{ sound.play_count }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
