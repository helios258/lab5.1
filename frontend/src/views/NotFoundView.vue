<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next';
</script>

<template>
  <div class="hero min-h-[75vh]">
    <div class="hero-content text-center">
      <div class="max-w-md">
        <h1 class="text-6xl font-extrabold text-error">404</h1>
        <p class="py-6 text-lg">Сторінку не знайдено у Meme Soundboard.</p>
        <router-link to="/" class="btn btn-primary gap-2">
          <ArrowLeft class="w-4 h-4" />
          <span>Повернутися до саундборду</span>
        </router-link>
      </div>
    </div>
  </div>
</template>
