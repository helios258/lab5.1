<script setup lang="ts">
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-vue-next';
import { useToasts } from '../composables/useToasts';

const { toasts, removeToast } = useToasts();

const alertClassMap: Record<string, string> = {
  success: 'alert-success',
  error: 'alert-error',
  warning: 'alert-warning',
  info: 'alert-info'
};
</script>

<template>
  <div class="toast toast-top toast-end z-50">
    <div
      v-for="item in toasts"
      :key="item.id"
      class="alert shadow-lg flex items-center gap-3 min-w-72 max-w-md"
      :class="alertClassMap[item.type]"
    >
      <CheckCircle2 v-if="item.type === 'success'" class="w-5 h-5 shrink-0" />
      <AlertCircle v-else-if="item.type === 'error'" class="w-5 h-5 shrink-0" />
      <AlertTriangle v-else-if="item.type === 'warning'" class="w-5 h-5 shrink-0" />
      <Info v-else class="w-5 h-5 shrink-0" />
      <span class="text-sm font-medium flex-1">{{ item.text }}</span>
      <button type="button" class="btn btn-ghost btn-xs btn-circle" @click="removeToast(item.id)">
        <X class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
