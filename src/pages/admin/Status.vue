<script setup>
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Pill from '@/components/Pill.vue';
import DotBars from '@/components/DotBars.vue';
import { Activity, Gauge, Mail, HardDrive } from 'lucide-vue-next';
import { systemStatus } from '@/data/mock';
</script>
<template>
  <div>
    <PageHeader title="System status" sub="Live health of every part of Learnium." />
    <div class="grid gap-4 px-5 sm:px-8 lg:grid-cols-2">
      <Card class="lg:col-span-2" title="Services" :icon="Activity" tone="green" flush><div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Service</th><th>Status</th><th>Response</th></tr></thead><tbody><tr v-for="s in systemStatus" :key="s.name"><td class="font-medium">{{ s.name }}</td><td><Pill :tone="s.state === 'Operational' ? 'ok' : 'warn'" dot>{{ s.state }}</Pill></td><td class="text-mute">{{ s.ms }}</td></tr></tbody></table></div></Card>
      <Card title="Error rate, last 7 days" :icon="Gauge" tone="red"><DotBars :data="[3, 2, 4, 2, 6, 3, 2]" color="#f0697d" :rows="7" :height="90" :labels="['M', 'T', 'W', 'T', 'F', 'S', 'S']" /></Card>
      <Card title="Live class minutes" :icon="HardDrive" tone="violet"><DotBars :data="[420, 610, 580, 720, 640, 120, 90]" color="#7c5cf0" :rows="7" :height="90" :labels="['M', 'T', 'W', 'T', 'F', 'S', 'S']" /></Card>
    </div>
  </div>
</template>
