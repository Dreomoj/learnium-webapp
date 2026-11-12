<script setup>
defineProps({ variant: { type: String, default: 'primary' }, size: String, to: [String, Object], href: String, icon: Object, iconRight: Object, type: { type: String, default: 'button' } });
</script>
<template>
  <RouterLink v-if="to" :to="to" class="btn" :class="['btn-' + variant, size && 'btn-' + size]"><component :is="icon" v-if="icon" :size="16" /><slot /><component :is="iconRight" v-if="iconRight" :size="16" /></RouterLink>
  <a v-else-if="href" :href="href" target="_blank" rel="noopener noreferrer" class="btn" :class="['btn-' + variant, size && 'btn-' + size]"><component :is="icon" v-if="icon" :size="16" /><slot /><component :is="iconRight" v-if="iconRight" :size="16" /></a>
  <button v-else :type="type" class="btn" :class="['btn-' + variant, size && 'btn-' + size]"><component :is="icon" v-if="icon" :size="16" /><slot /><component :is="iconRight" v-if="iconRight" :size="16" /></button>
</template>
