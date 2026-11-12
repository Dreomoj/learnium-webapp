<script setup>
defineProps({ modelValue: Boolean, label: String });
defineEmits(['update:modelValue']);
</script>
<template>
  <button type="button" role="switch" :aria-checked="modelValue" :aria-label="label" class="relative h-7 w-12 shrink-0 rounded-full transition" :class="modelValue ? 'bg-action' : 'bg-[#d9dbe2]'" @click="$emit('update:modelValue', !modelValue)">
    <span class="absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform" :class="modelValue ? 'translate-x-5' : ''" />
  </button>
</template>
