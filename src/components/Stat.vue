<script setup>
import IconChip from './IconChip.vue';
defineProps({ to: String, title: String, value: [String, Number], sub: String, icon: Object, tone: { type: String, default: 'blue' }, delta: String, up: { type: Boolean, default: true } });
</script>
<template>
  <component :is="to ? 'RouterLink' : 'section'" :to="to" class="card card-pad block" :class="to && 'transition hover:shadow-float'">
    <div class="flex items-center gap-3"><IconChip v-if="icon" :icon="icon" :tone="tone" :size="36" /><h3 class="text-[15px] font-medium tracking-[-0.01em]">{{ title }}</h3></div>
    <div class="mt-6 flex items-end justify-between gap-3">
      <div>
        <div class="flex items-baseline gap-2"><span class="big-num">{{ value }}</span><span v-if="sub" class="text-[14px] text-mute">{{ sub }}</span></div>
        <p v-if="delta" class="mt-2 text-[13px]" :class="up ? 'text-ok' : 'text-bad'">{{ up ? '▲' : '▼' }} {{ delta }} <span class="text-mute">vs last week</span></p>
      </div>
      <slot />
    </div>
  </component>
</template>
