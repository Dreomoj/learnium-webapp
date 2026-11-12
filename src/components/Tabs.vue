<script setup>
defineProps({ items: Array, modelValue: String });
defineEmits(['update:modelValue']);
</script>
<template>
  <div class="flex gap-2 overflow-x-auto pb-1" role="tablist">
    <button v-for="t in items" :key="t.key" role="tab" :aria-selected="modelValue === t.key" class="shrink-0 rounded-full px-4 py-2 text-[13.5px] font-medium transition" :class="modelValue === t.key ? 'bg-ink-deep text-white' : 'bg-wash text-mute hover:text-ink'" @click="$emit('update:modelValue', t.key)">
      {{ t.label }}<span v-if="t.count !== undefined" class="ml-1.5 opacity-70">({{ t.count }})</span>
    </button>
  </div>
</template>
