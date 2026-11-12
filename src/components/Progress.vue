<script setup>
import { tone as t } from './tones';
defineProps({ value: Number, tone: { type: String, default: 'blue' }, height: { type: Number, default: 8 } });
</script>
<template>
  <div class="w-full overflow-hidden rounded-full bg-wash" :style="{ height: height + 'px' }" role="progressbar" :aria-valuenow="value" aria-valuemin="0" aria-valuemax="100">
    <div class="h-full rounded-full transition-all duration-700" :style="{ width: Math.max(2, value) + '%', background: t(tone).bar }" />
  </div>
</template>
