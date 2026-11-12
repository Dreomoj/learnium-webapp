<script setup>
import { Hand, Play } from 'lucide-vue-next';
import { tone } from './tones';
defineProps({ tone: { type: String, default: 'violet' }, label: String, playing: Boolean, rounded: { type: String, default: '20px' }, mini: Boolean });
</script>
<template>
  <div class="relative flex h-full w-full items-center justify-center overflow-hidden" :style="{ borderRadius: rounded, background: `linear-gradient(160deg, ${tone($props.tone).wash}, #fff 90%)` }">
    <div class="absolute inset-x-0 bottom-0 h-1/2" style="background:linear-gradient(0deg,rgba(21,23,28,.08),transparent)" />
    <Hand :size="mini ? 22 : 64" :stroke-width="1.2" class="clip-hand" :style="{ color: tone($props.tone).fg }" :class="playing ? 'is-playing' : ''" />
    <span v-if="!playing && !mini" class="absolute flex h-12 w-12 items-center justify-center rounded-full bg-white/90 shadow-float"><Play :size="18" fill="currentColor" /></span>
    <span v-if="label && !mini" class="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[12px] font-medium">{{ label }}</span>
    <span v-if="!mini" class="absolute right-3 top-3 rounded-full bg-white/80 px-2.5 py-1 text-[11px] text-mute">Preview clip</span>
  </div>
</template>
<style scoped>
.clip-hand { transform-origin: 50% 90%; }
.is-playing { animation: wave 1.6s ease-in-out infinite; }
@keyframes wave { 0%,100% { transform: rotate(-8deg) } 50% { transform: rotate(14deg) translateY(-4px) } }
</style>
