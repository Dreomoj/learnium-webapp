<script setup>
import { computed } from 'vue';
const p = defineProps({ tone: { type: String, default: 'ink' }, dot: Boolean });
const map = { ok: 'bg-ok-bg text-ok', warn: 'bg-warn-bg text-warn', bad: 'bg-bad-bg text-bad', blue: 'bg-tint text-brand', ink: 'bg-wash text-mute', violet: 'bg-[#ece5fd] text-[#5a3fc0]', pink: 'bg-[#fbe3ef] text-[#a8286f]' };
const cls = computed(() => map[p.tone] || map.ink);
</script>
<template>
  <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium" :class="cls"><i v-if="dot" class="h-1.5 w-1.5 rounded-full bg-current" /><slot /></span>
</template>
