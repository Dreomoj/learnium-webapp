<script setup>
import { Search } from 'lucide-vue-next';
defineProps({ modelValue: String, placeholder: { type: String, default: 'Search' } });
defineEmits(['update:modelValue']);
</script>
<template>
  <label class="relative block">
    <Search :size="16" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-soft" />
    <input class="input pl-10" type="search" :value="modelValue" :placeholder="placeholder" :aria-label="placeholder" @input="$emit('update:modelValue', $event.target.value)" />
  </label>
</template>
