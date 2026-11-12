<script setup>
import { ref, computed } from 'vue';
import { Lock, Check, Play, ArrowRight } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import Progress from '@/components/Progress.vue';
import SignClip from '@/components/SignClip.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import { levels, lessons, me } from '@/data/mock';
import { session } from '@/store/session';
const lv = ref('basic');
const L = computed(() => levels.find((l) => l.key === lv.value));
const list = computed(() => (lv.value === 'basic' ? lessons : []));
const tabs = levels.map((l) => ({ key: l.key, label: l.label }));
</script>
<template>
  <div>
    <PageHeader :title="session.state.role === 'guardian' ? 'Learn together' : 'Learn NSL'" sub="Nigerian Sign Language, one small lesson at a time." />
    <div class="px-5 sm:px-8">
      <Tabs v-model="lv" :items="tabs" />
      <div class="card mt-4 flex flex-wrap items-center gap-6 p-5">
        <div class="min-w-[200px] flex-1"><p class="text-[18px] font-medium tracking-[-0.02em]">{{ L.label }}</p><p class="text-[14px] text-mute">{{ L.blurb }}</p></div>
        <div class="w-full max-w-[280px]"><div class="mb-2 flex justify-between text-[12.5px] text-mute"><span>{{ L.done }} of {{ L.total }} lessons</span><span>{{ Math.round((L.done / L.total) * 100) }}%</span></div><Progress :value="(L.done / L.total) * 100" :tone="L.tone" /></div>
      </div>

      <div v-if="L.locked" class="mt-4 flex flex-col items-center rounded-[24px] border border-dashed border-line py-16 text-center"><span class="flex h-14 w-14 items-center justify-center rounded-full bg-wash"><Lock :size="22" /></span><h3 class="mt-4 text-[17px] font-medium">Finish Basic to unlock {{ L.label }}</h3><p class="mt-1 max-w-[320px] text-[14px] text-mute">Your teacher can also unlock this level for you.</p></div>

      <div v-else class="mt-4 grid gap-3 pb-4 sm:grid-cols-2 xl:grid-cols-3">
        <RouterLink v-for="(l, i) in list" :key="l.id" :to="`/app/learn/${l.id}`" class="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-float" :class="l.state === 'current' && 'ring-2 ring-brand/30'">
          <div class="h-[132px] p-3"><SignClip :tone="l.tone" :rounded="'18px'" /></div>
          <div class="px-5 pb-5 pt-1">
            <div class="flex items-center justify-between text-[12.5px] text-mute"><span>Lesson {{ i + 1 }} · {{ l.mins }} min</span><Pill v-if="l.state === 'done'" tone="ok"><Check :size="11" :stroke-width="3" />{{ l.score }}%</Pill><Pill v-else-if="l.state === 'current'" tone="blue">In progress</Pill></div>
            <h3 class="mt-2 text-[18px] font-medium tracking-[-0.02em]">{{ l.title }}</h3>
            <p class="mt-1 truncate text-[13.5px] text-mute">{{ l.words.join(' · ') }}</p>
            <div class="mt-4 flex items-center justify-between"><span class="text-[13.5px] font-medium text-brand">{{ l.state === 'done' ? 'Practise again' : l.state === 'current' ? 'Continue' : 'Start' }}</span><span class="flex h-9 w-9 items-center justify-center rounded-full bg-wash transition group-hover:bg-ink-deep group-hover:text-white"><ArrowRight :size="15" /></span></div>
          </div>
        </RouterLink>
      </div>
    </div>
  </div>
</template>
