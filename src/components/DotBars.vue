<script setup>
import { computed } from 'vue';
// Dot-matrix bars: a quiet, friendly alternative to solid bar charts
const p = defineProps({ data: Array, color: { type: String, default: '#7c5cf0' }, rows: { type: Number, default: 7 }, labels: Array, height: { type: Number, default: 90 } });
const max = computed(() => Math.max(...p.data, 1));
</script>
<template>
  <div>
    <div class="flex items-end justify-between gap-1.5" :style="{ height: height + 'px' }">
      <div v-for="(v, i) in data" :key="i" class="flex flex-1 flex-col-reverse items-center gap-[3px]">
        <i v-for="r in rows" :key="r" class="block h-[6px] w-[6px] rounded-full" :style="{ background: r <= Math.round((v / max) * rows) ? color : '#e8e9ee' }" />
      </div>
    </div>
    <div v-if="labels" class="mt-2 flex justify-between text-[12px] text-soft"><span v-for="l in labels" :key="l" class="flex-1 text-center">{{ l }}</span></div>
  </div>
</template>
