<script setup>
import { computed } from 'vue';
import { tone, hashTone } from './tones';
const p = defineProps({ name: String, size: { type: Number, default: 40 }, ring: Boolean });
const ini = computed(() => (p.name || '?').split(' ').filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase());
const t = computed(() => tone(hashTone(p.name)));
</script>
<template>
  <span class="inline-flex shrink-0 select-none items-center justify-center rounded-full font-medium" :class="ring ? 'ring-2 ring-white' : ''" :style="{ width: size + 'px', height: size + 'px', fontSize: size * 0.38 + 'px', background: t.bg, color: t.fg }">{{ ini }}</span>
</template>
