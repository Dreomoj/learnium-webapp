<script setup>
import { Compass } from 'lucide-vue-next';
import EmptyState from '@/components/EmptyState.vue';
import Btn from '@/components/Btn.vue';
</script>
<template><div class="flex min-h-full items-center justify-center"><EmptyState :icon="Compass" title="We could not find that page" text="The link may be old, or you may not have access."><Btn to="/">Go home</Btn></EmptyState></div></template>
