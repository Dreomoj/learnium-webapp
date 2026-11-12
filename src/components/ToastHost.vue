<script setup>
import { toasts } from '@/store/toast';
import { Check, TriangleAlert } from 'lucide-vue-next';
</script>
<template>
  <div class="pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex flex-col items-center gap-2 px-4" aria-live="polite">
    <TransitionGroup name="page">
      <div v-for="t in toasts" :key="t.id" class="pointer-events-auto flex items-center gap-2 rounded-full bg-ink-deep px-4 py-2.5 text-[14px] text-white shadow-float">
        <component :is="t.tone === 'ok' ? Check : TriangleAlert" :size="16" :class="t.tone === 'ok' ? 'text-[#7be0aa]' : 'text-[#ffb3a6]'" />{{ t.text }}
      </div>
    </TransitionGroup>
  </div>
</template>
