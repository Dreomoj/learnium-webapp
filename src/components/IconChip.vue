<script setup>
import { tone } from './tones';
defineProps({ icon: Object, tone: { type: String, default: 'blue' }, size: { type: Number, default: 40 } });
</script>
<template>
  <span class="inline-flex shrink-0 items-center justify-center rounded-full" :style="{ width: size + 'px', height: size + 'px', background: tone($props.tone).bg, color: tone($props.tone).fg }">
    <component :is="icon" :size="size * 0.46" :stroke-width="1.8" />
  </span>
</template>
