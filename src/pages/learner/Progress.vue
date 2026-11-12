<script setup>
import { Flame, Zap, Award, Target, Lock, TrendingUp } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import DotBars from '@/components/DotBars.vue';
import Progress from '@/components/Progress.vue';
import Donut from '@/components/Donut.vue';
import Btn from '@/components/Btn.vue';
import IconChip from '@/components/IconChip.vue';
import { me, badges, levels } from '@/data/mock';
const hard = [{ w: 'Sister', a: 58 }, { w: 'Please', a: 66 }, { w: 'Brother', a: 71 }];
</script>
<template>
  <div>
    <PageHeader title="Progress" sub="How you are doing, and what to practise next." />
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-3">
      <Stat title="Day streak" :value="me.streak" sub="days" :icon="Flame" tone="peach" delta="1 day" />
      <Stat title="XP" :value="me.xp.toLocaleString()" sub="xp" :icon="Zap" tone="amber" delta="12%" />
      <Stat title="Accuracy" value="92" sub="%" :icon="Target" tone="green" delta="3%" />

      <Card class="md:col-span-2" title="Minutes practised this week" :icon="TrendingUp" tone="violet"><DotBars :data="[8, 12, 10, 14, 0, 0, 0]" color="#7c5cf0" :rows="8" :height="110" :labels="['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" /></Card>
      <Card title="Levels" :icon="Award" tone="blue">
        <div class="flex items-center gap-5"><Donut :size="112" :center="'50%'" sub="Basic" :parts="[{ label: 'Done', v: 6, color: '#7c9cf5' }, { label: 'Left', v: 6, color: '#ececf1' }]" /><ul class="space-y-2 text-[13.5px]"><li v-for="l in levels" :key="l.key" class="flex items-center gap-2"><Lock v-if="l.locked" :size="13" class="text-soft" /><i v-else class="h-2 w-2 rounded-full bg-brand" />{{ l.label }}</li></ul></div>
      </Card>

      <Card class="md:col-span-2" title="Signs to practise" :icon="Target" tone="pink">
        <template #action><Btn size="sm" variant="dark" to="/app/learn/l3">Practise these</Btn></template>
        <div class="space-y-4"><div v-for="h in hard" :key="h.w"><div class="mb-1.5 flex justify-between text-[14px]"><span class="font-medium">{{ h.w }}</span><span class="text-mute">{{ h.a }}% right</span></div><Progress :value="h.a" tone="pink" /></div></div>
      </Card>
      <Card title="Badges" :icon="Award" tone="amber">
        <div class="grid grid-cols-3 gap-3"><div v-for="b in badges" :key="b.id" class="flex flex-col items-center text-center" :class="!b.got && 'opacity-45'"><IconChip :icon="Award" :tone="b.got ? b.tone : 'ink'" :size="48" /><span class="mt-1.5 text-[12px] leading-tight">{{ b.name }}</span></div></div>
      </Card>
    </div>
  </div>
</template>
