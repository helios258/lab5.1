<script setup lang="ts">
import ToastContainer from './components/ToastContainer.vue';
</script>

<template>
  <div class="min-h-screen bg-base-200 text-base-content">
    <ToastContainer />
    <main>
      <router-view />
    </main>
  </div>
</template>
