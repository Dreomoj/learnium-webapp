<script setup>
import { computed } from 'vue';
const p = defineProps({ parts: Array, size: { type: Number, default: 150 }, center: [String, Number], sub: String });
const r = 54, C = 2 * Math.PI * r;
const total = computed(() => p.parts.reduce((a, b) => a + b.v, 0) || 1);
const segs = computed(() => { let off = 0; return p.parts.map((s) => { const len = (s.v / total.value) * C; const o = { ...s, len, off }; off += len; return o; }); });
</script>
<template>
  <div class="relative" :style="{ width: size + 'px', height: size + 'px' }">
    <svg viewBox="0 0 140 140" class="-rotate-90"><circle cx="70" cy="70" :r="r" fill="none" stroke="#f1f2f5" stroke-width="9" /><circle v-for="s in segs" :key="s.label" cx="70" cy="70" :r="r" fill="none" :stroke="s.color" stroke-width="9" stroke-linecap="round" :stroke-dasharray="`${Math.max(0, s.len - 6)} ${C}`" :stroke-dashoffset="-s.off" /></svg>
    <div class="absolute inset-[16%] flex flex-col items-center justify-center text-center"><span class="font-medium leading-none tracking-[-0.04em]" :style="{ fontSize: Math.round(size * 0.2) + 'px' }">{{ center }}</span><span v-if="sub" class="mt-1 leading-none text-mute" :style="{ fontSize: Math.max(10, Math.round(size * 0.092)) + 'px' }">{{ sub }}</span></div>
  </div>
</template>
