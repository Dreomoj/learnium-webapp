<script setup>
import { computed } from 'vue';
import { Users, CheckCircle2, Flame, Clock, Video, ArrowRight, ListChecks, Flag, School, Check, Plus, ChevronRight } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import Btn from '@/components/Btn.vue';
import Pill from '@/components/Pill.vue';
import Progress from '@/components/Progress.vue';
import DotBars from '@/components/DotBars.vue';
import IconChip from '@/components/IconChip.vue';
import { session } from '@/store/session';
import { schoolStats as st, weekly, checklist, alerts, liveSessions, classes, learners } from '@/data/mock';
function alertLink(a) { const l = learners.find((x) => x.name === a.who); if (l) return `/school/people/learners/${l.id}`; const c = classes.find((x) => x.name === a.klass); return c ? `/school/classes/${c.id}` : '/school/reports'; }
const admin = computed(() => session.state.role === 'schooladmin');
const first = session.user.value.name.replace('Mrs. ', '').split(' ')[0];
const done = checklist.filter((c) => c.done).length;
const hour = new Date().getHours();
const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
</script>
<template>
  <div>
    <PageHeader :title="`${hello}, ${first}!`" :sub="admin ? 'Here is how Greenfield Academy is learning this week.' : 'A few classes need your attention today.'">
      <template #actions><Btn variant="light" to="/school/live" :icon="Video">Live classes</Btn><Btn variant="dark" to="/school/assignments" :icon="Plus">New assignment</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-2 xl:grid-cols-4">
      <Stat to="/school/people" title="Active learners" :value="st.activeLearners" :sub="`of ${st.enrolled}`" :icon="Users" tone="blue" delta="6%" />
      <Stat to="/school/reports" title="Lessons completed" :value="st.completed.toLocaleString()" :icon="CheckCircle2" tone="green" delta="11%" />
      <Stat to="/school/reports" title="Average streak" :value="st.avgStreak" sub="days" :icon="Flame" tone="peach" delta="0.4" />
      <Stat to="/school/assignments" title="Assignments on time" :value="st.onTime" sub="%" :icon="Clock" tone="violet" delta="2%" :up="false" />

      <Card v-if="admin" class="md:col-span-2" title="Get your school started" :icon="ListChecks" tone="violet">
        <template #action><Pill tone="blue">{{ done }} of {{ checklist.length }}</Pill></template>
        <Progress :value="(done / checklist.length) * 100" tone="violet" />
        <ul class="mt-4 space-y-2.5"><li v-for="c in checklist" :key="c.id" class="flex items-center gap-3 text-[14.5px]"><i class="flex h-6 w-6 items-center justify-center rounded-full" :class="c.done ? 'bg-ok-bg text-ok' : 'border border-line'"><Check v-if="c.done" :size="13" :stroke-width="2.8" /></i><span :class="c.done && 'text-mute line-through decoration-[#d0d3da]'">{{ c.label }}</span><Btn v-if="!c.done" size="sm" variant="dark" class="ml-auto" to="/school/live">Do it now</Btn></li></ul>
      </Card>
      <Card :class="admin ? 'md:col-span-2' : 'md:col-span-2'" title="Learning this week" :icon="CheckCircle2" tone="blue">
        <template #action><Pill tone="ok">+11% vs last week</Pill></template>
        <DotBars :data="weekly.map((w) => w.v)" color="#5b7cf0" :rows="9" :height="120" :labels="weekly.map((w) => w.d)" />
      </Card>

      <Card class="md:col-span-2" title="Needs attention" :icon="Flag" tone="red">
        <template #action><Btn variant="ghost" size="sm" to="/school/reports" :icon-right="ChevronRight">Reports</Btn></template>
        <div class="space-y-2.5"><RouterLink v-for="a in alerts" :key="a.id" :to="alertLink(a)" class="row-card"><IconChip :icon="Flag" :tone="a.tone === 'bad' ? 'red' : 'amber'" /><div class="min-w-0 flex-1"><p class="truncate text-[14.5px] font-medium">{{ a.title }}</p><p class="text-[13px] text-mute">{{ a.klass }}</p></div><Pill :tone="a.tone">{{ a.kind }}</Pill></RouterLink></div>
      </Card>
      <Card class="md:col-span-2" title="Today's live classes" :icon="Video" tone="pink">
        <template #action><Btn variant="ghost" size="sm" to="/school/live" :icon-right="ChevronRight">All</Btn></template>
        <div class="space-y-2.5"><RouterLink v-for="s in liveSessions.slice(0, 3)" :key="s.id" :to="`/live/${s.id}`" class="row-card"><IconChip :icon="Video" :tone="s.tone" /><div class="min-w-0 flex-1"><p class="truncate text-[14.5px] font-medium">{{ s.title }}</p><p class="text-[13px] text-mute">{{ s.when }} · {{ s.mins }} min</p></div><Pill v-if="s.state === 'live'" tone="bad" dot>Live</Pill><ArrowRight v-else :size="16" class="text-soft" /></RouterLink></div>
      </Card>
      <Card class="col-span-full" title="Classes" :icon="School" tone="sky">
        <template #action><Btn variant="ghost" size="sm" to="/school/classes" :icon-right="ChevronRight">All classes</Btn></template>
        <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><RouterLink v-for="c in classes" :key="c.id" :to="`/school/classes/${c.id}`" class="rounded-[20px] border border-line p-4 transition hover:shadow-soft"><p class="text-[15px] font-medium">{{ c.name }}</p><p class="text-[13px] text-mute">{{ c.learners }} learners · {{ c.level }}</p><div class="mt-3"><Progress :value="c.progress" :tone="c.tone" /></div><p class="mt-1.5 text-[12px] text-mute">{{ c.progress }}% through Term 1</p></RouterLink></div>
      </Card>
    </div>
  </div>
</template>
