<script setup>
import IconChip from './IconChip.vue';
defineProps({ icon: Object, title: String, text: String, tone: { type: String, default: 'violet' } });
</script>
<template>
  <div class="flex flex-col items-center px-6 py-14 text-center"><IconChip :icon="icon" :tone="tone" :size="56" /><h3 class="mt-4 text-[17px] font-medium tracking-[-0.02em]">{{ title }}</h3><p class="mt-1 max-w-[340px] text-[14px] text-mute">{{ text }}</p><div class="mt-5"><slot /></div></div>
</template>
