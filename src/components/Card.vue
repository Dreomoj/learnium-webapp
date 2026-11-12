<script setup>
import IconChip from './IconChip.vue';
defineProps({ title: String, icon: Object, tone: { type: String, default: 'blue' }, flush: Boolean });
</script>
<template>
  <section class="card" :class="flush ? '' : 'card-pad'">
    <header v-if="title || $slots.action" class="flex items-center justify-between gap-3" :class="flush ? 'px-5 pt-5 sm:px-6 sm:pt-6' : ''">
      <div class="flex min-w-0 items-center gap-3">
        <IconChip v-if="icon" :icon="icon" :tone="tone" :size="36" />
        <h2 class="truncate text-[15px] font-medium tracking-[-0.01em]">{{ title }}</h2>
      </div>
      <div v-if="$slots.action" class="flex shrink-0 items-center gap-2"><slot name="action" /></div>
    </header>
    <div :class="[(title || $slots.action) && 'mt-5', flush && 'px-5 pb-5 sm:px-6 sm:pb-6']"><slot /></div>
  </section>
</template>
