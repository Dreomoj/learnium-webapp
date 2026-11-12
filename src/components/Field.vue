<script setup>
defineProps({ label: String, hint: String });
</script>
<template>
  <label class="block"><span class="label mb-1.5 block">{{ label }}</span><slot /><span v-if="hint" class="mt-1.5 block text-[12.5px] text-soft">{{ hint }}</span></label>
</template>
