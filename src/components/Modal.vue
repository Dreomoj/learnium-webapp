<script setup>
import { X } from 'lucide-vue-next';
import { onMounted, onBeforeUnmount } from 'vue';
const props = defineProps({ title: String, sub: String, width: { type: String, default: '480px' }, side: Boolean });
const emit = defineEmits(['close']);
const onKey = (e) => e.key === 'Escape' && emit('close');
onMounted(() => document.addEventListener('keydown', onKey));
onBeforeUnmount(() => document.removeEventListener('keydown', onKey));
</script>
<template>
  <Teleport to="body">
    <div class="fixed inset-0 z-[80] flex bg-ink/35 backdrop-blur-[2px]" :class="side ? 'justify-end' : 'items-end justify-center sm:items-center sm:p-6'" @mousedown.self="emit('close')">
      <div role="dialog" aria-modal="true" :aria-label="title" class="relative flex max-h-full w-full flex-col overflow-hidden bg-white shadow-float" :class="side ? 'h-full rounded-l-[28px]' : 'rounded-t-[28px] sm:rounded-[28px]'" :style="{ maxWidth: width }">
        <div class="flex items-start justify-between gap-4 px-6 pb-3 pt-6" style="background:linear-gradient(180deg,rgba(244,200,230,.45),rgba(255,255,255,0))">
          <div><h2 class="text-[21px] font-medium tracking-[-0.03em]">{{ title }}</h2><p v-if="sub" class="mt-1 text-[14px] text-mute">{{ sub }}</p></div>
          <button class="icon-btn" aria-label="Close" @click="emit('close')"><X :size="18" /></button>
        </div>
        <div class="flex-1 overflow-y-auto px-6 pb-6 pt-2"><slot /></div>
        <div v-if="$slots.footer" class="flex flex-wrap justify-end gap-2 border-t border-line px-6 py-4"><slot name="footer" /></div>
      </div>
    </div>
  </Teleport>
</template>
