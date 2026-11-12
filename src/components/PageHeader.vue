<script setup>
import { computed } from 'vue';
import { session } from '@/store/session';
const p = defineProps({ title: String, sub: String, eyebrow: String, wash: String, back: String });
const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const side = computed(() => p.wash || ({ app: 'peach', school: 'violet', admin: 'sky' }[session.user.value?.side] || 'peach'));
const bg = computed(() => ({ peach: 'linear-gradient(180deg,rgba(255,205,190,.55) 0%,rgba(244,205,236,.3) 55%,rgba(255,255,255,0) 100%)', violet: 'linear-gradient(180deg,rgba(214,200,250,.55) 0%,rgba(190,206,250,.28) 55%,rgba(255,255,255,0) 100%)', sky: 'linear-gradient(180deg,rgba(191,227,247,.65) 0%,rgba(217,182,245,.28) 55%,rgba(255,255,255,0) 100%)' }[side.value] || ''));
</script>
<template>
  <header class="relative px-5 pb-6 pt-6 sm:px-8 sm:pt-8" :style="{ background: bg }">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div class="min-w-0">
        <RouterLink v-if="back" :to="back" class="mb-3 inline-flex items-center gap-1 text-[13px] text-mute hover:text-ink">← Back</RouterLink>
        <p class="text-[14px] text-mute">{{ eyebrow || date }}</p>
        <h1 class="h-title mt-1">{{ title }}</h1>
        <p v-if="sub" class="h-sub mt-2 max-w-[620px]">{{ sub }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2"><slot name="actions" /></div>
    </div>
  </header>
</template>
