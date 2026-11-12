<script setup>
import { computed } from 'vue';
import { Flame, Zap, Video, ArrowRight, Play, ClipboardCheck, Heart, MessageSquare, Languages, Sparkles, ChevronRight } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import Btn from '@/components/Btn.vue';
import Progress from '@/components/Progress.vue';
import SignClip from '@/components/SignClip.vue';
import Pill from '@/components/Pill.vue';
import Avatar from '@/components/Avatar.vue';
import IconChip from '@/components/IconChip.vue';
import { session } from '@/store/session';
import { me, lessons, myTasks, liveSessions, children, threads } from '@/data/mock';

const guardian = computed(() => session.state.role === 'guardian');
const first = computed(() => session.user.value.name.split(' ')[0]);
const hour = new Date().getHours();
const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
const next = lessons.find((l) => l.state === 'current');
const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const live = liveSessions[0];
</script>

<template>
  <div>
    <PageHeader :title="`${hello}, ${first}!`" :sub="guardian ? 'Here is how your children are doing this week.' : 'A few minutes of signing a day adds up. Here is what is next.'" />

    <!-- LEARNER -->
    <div v-if="!guardian" class="grid gap-4 px-5 sm:px-8 lg:grid-cols-3">
      <!-- live now -->
      <RouterLink :to="`/live/${live.id}`" class="card group relative col-span-full flex flex-wrap items-center justify-between gap-4 overflow-hidden p-5 transition hover:shadow-soft" style="background:linear-gradient(100deg,rgba(214,200,250,.5),rgba(255,205,190,.3) 70%,#fff)">
        <div class="flex items-center gap-4"><span class="relative flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-soft"><Video :size="20" /><i class="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-[#ff4d5e] ring-2 ring-white" /></span><div><Pill tone="bad" dot>Live now</Pill><p class="mt-1.5 text-[16px] font-medium tracking-[-0.02em]">{{ live.title }}</p><p class="text-[13.5px] text-mute">with {{ live.host }} · {{ live.attending }} in class</p></div></div>
        <span class="btn btn-dark">Join class<ArrowRight :size="16" /></span>
      </RouterLink>

      <Card class="lg:col-span-2" title="Next up" :icon="Play" tone="violet">
        <div class="grid gap-5 sm:grid-cols-[1fr_1.1fr]">
          <div class="h-[190px]"><SignClip tone="violet" playing label="Mother" /></div>
          <div class="flex flex-col"><p class="text-[13px] text-mute">Basic · Lesson 3 of 12</p><h3 class="mt-1 text-[26px] font-medium tracking-[-0.03em]">{{ next.title }}</h3><p class="mt-1 text-[14px] text-mute">{{ next.words.join(', ') }}</p><div class="mt-4"><Progress :value="40" tone="violet" /><p class="mt-2 text-[12.5px] text-mute">2 of 5 steps done · about {{ next.mins }} minutes</p></div><div class="mt-auto pt-5"><Btn variant="dark" size="lg" :to="`/app/learn/${next.id}`" :icon-right="ArrowRight">Continue lesson</Btn></div></div>
        </div>
      </Card>

      <Card title="Streak" :icon="Flame" tone="peach">
        <div class="flex items-baseline gap-2"><span class="big-num">{{ me.streak }}</span><span class="text-[14px] text-mute">days in a row</span></div>
        <div class="mt-5 grid grid-cols-7 gap-1.5"><div v-for="(d, i) in days" :key="i" class="flex flex-col items-center gap-1.5 text-[11.5px] text-mute"><span class="flex h-8 w-8 items-center justify-center rounded-full border text-white" :class="me.week[i] ? 'border-[#ff9d8a] bg-[#ff9d8a]' : 'border-line bg-white'"><Flame v-if="me.week[i]" :size="14" /></span>{{ d }}</div></div>
        <div class="mt-5"><div class="flex justify-between text-[12.5px] text-mute"><span>Today's goal</span><span>{{ me.todayMins }} of {{ me.goalMins }} min</span></div><div class="mt-2"><Progress :value="(me.todayMins / me.goalMins) * 100" tone="peach" /></div></div>
      </Card>

      <Card class="lg:col-span-2" title="Your assignments" :icon="ClipboardCheck" tone="blue">
        <template #action><Btn variant="ghost" size="sm" to="/app/assignments" :icon-right="ChevronRight">All</Btn></template>
        <div class="space-y-2.5">
          <RouterLink v-for="t in myTasks.slice(0, 3)" :key="t.id" to="/app/assignments" class="row-card">
            <IconChip :icon="ClipboardCheck" :tone="t.tone" /><div class="min-w-0 flex-1"><p class="truncate text-[14.5px] font-medium">{{ t.title }}</p><p class="text-[13px] text-mute">From {{ t.from }} · {{ t.due }}</p></div><Pill :tone="t.state === 'Late' ? 'bad' : t.state === 'Done' ? 'ok' : 'blue'">{{ t.state }}</Pill>
          </RouterLink>
        </div>
      </Card>
      <Stat title="XP this term" :value="me.xp.toLocaleString()" sub="xp" :icon="Zap" tone="amber" delta="12%"><span class="rounded-full bg-tint px-3 py-1.5 text-[12.5px] font-medium text-brand">Level 4</span></Stat>
    </div>

    <!-- GUARDIAN -->
    <div v-else class="grid gap-4 px-5 sm:px-8 lg:grid-cols-3">
      <RouterLink v-for="c in children" :key="c.id" to="/app/family" class="card group p-5 transition hover:shadow-soft">
        <div class="flex items-center justify-between"><div class="flex items-center gap-3"><Avatar :name="c.name" :size="44" /><div><p class="text-[15px] font-medium">{{ c.name }}</p><p class="text-[13px] text-mute">{{ c.klass }}</p></div></div><span class="icon-btn h-9 w-9 transition group-hover:bg-wash"><ArrowRight :size="15" class="-rotate-45" /></span></div>
        <div class="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-line p-3 text-center"><div><p class="text-[20px] font-medium tracking-[-0.03em]">{{ c.streak }}</p><p class="text-[12px] text-mute">day streak</p></div><div><p class="text-[20px] font-medium tracking-[-0.03em]">{{ c.week }}</p><p class="text-[12px] text-mute">lessons</p></div><div><p class="text-[20px] font-medium tracking-[-0.03em]" :class="c.overdue && 'text-bad'">{{ c.overdue }}</p><p class="text-[12px] text-mute">overdue</p></div></div>
        <div class="mt-4 flex justify-between text-[12.5px] text-mute"><span>{{ c.level }} level</span><span class="font-medium text-ok">{{ c.pct }}%</span></div><div class="mt-2"><Progress :value="c.pct" :tone="c.pct > 60 ? 'green' : 'blue'" /></div>
        <p class="mt-3 text-[12.5px] text-soft">Last practised {{ c.last }}</p>
      </RouterLink>
      <Card title="Learn together" :icon="Heart" tone="pink">
        <p class="text-[14px] leading-relaxed text-mute">Practise the same signs as Amara this week. Five minutes together is enough.</p>
        <div class="mt-4 h-[120px]"><SignClip tone="pink" playing label="Sister" /></div>
        <div class="mt-4"><Btn variant="dark" to="/app/learn" :icon-right="ArrowRight">Start together</Btn></div>
      </Card>
      <Card class="lg:col-span-2" title="From the school" :icon="MessageSquare" tone="violet">
        <template #action><Btn variant="ghost" size="sm" to="/app/messages" :icon-right="ChevronRight">Messages</Btn></template>
        <div class="space-y-2.5"><RouterLink v-for="t in threads" :key="t.id" to="/app/messages" class="row-card"><Avatar :name="t.who" :size="40" /><div class="min-w-0 flex-1"><p class="text-[14.5px] font-medium">{{ t.who }} <span class="font-normal text-soft">· about {{ t.about }}</span></p><p class="truncate text-[13px] text-mute">{{ t.last }}</p></div><span class="text-[12px] text-soft">{{ t.when }}</span></RouterLink></div>
      </Card>
      <Card title="This week's tip" :icon="Sparkles" tone="amber">
        <p class="text-[14.5px] leading-relaxed">Sign “good morning” to each other at breakfast. Short, daily use helps more than long sessions.</p>
        <div class="mt-4"><Btn variant="light" size="sm" to="/app/talk" :icon="Languages">Open Talk</Btn></div>
      </Card>
    </div>
  </div>
</template>
