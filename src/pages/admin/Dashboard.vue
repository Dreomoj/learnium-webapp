<script setup>
import { Building2, Users, CheckCircle2, CircleDollarSign, TrendingUp, Flag, LifeBuoy, ArrowRight, ListChecks } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import DotBars from '@/components/DotBars.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Progress from '@/components/Progress.vue';
import IconChip from '@/components/IconChip.vue';
import { platform as p, tenants, waitlist, reviewQueue, supportTickets, systemStatus } from '@/data/mock';
const needs = tenants.filter((t) => t.active < 60 || t.status === 'Past due');
</script>
<template>
  <div>
    <PageHeader title="Platform overview" sub="Schools, learners, content and health across Learnium.">
      <template #actions><Btn variant="light" to="/admin/status">System status</Btn><Btn variant="dark" to="/admin/tenants">Manage tenants</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-2 xl:grid-cols-4">
      <Stat to="/admin/tenants" title="Active tenants" :value="p.tenants" :icon="Building2" tone="blue" delta="5 this month"><DotBars :data="p.growth" color="#5b7cf0" :rows="6" :height="48" class="w-24" /></Stat>
      <Stat to="/admin/users" title="Learners" :value="p.learners.toLocaleString()" :icon="Users" tone="violet" delta="9%" />
      <Stat to="/admin/content" title="Lessons completed" :value="p.lessonsDone.toLocaleString()" :icon="CheckCircle2" tone="green" delta="14%" />
      <Stat to="/admin/billing" title="Monthly revenue" :value="p.mrr" :icon="CircleDollarSign" tone="peach" delta="7%" />

      <Card class="md:col-span-2" title="Tenant growth" :icon="TrendingUp" tone="blue"><template #action><Pill tone="ok">+19 since May</Pill></template><DotBars :data="p.growth" color="#7c5cf0" :rows="9" :height="130" :labels="p.labels" /></Card>
      <Card class="md:col-span-2" title="Needs attention" :icon="Flag" tone="red"><div class="space-y-2.5"><RouterLink v-for="t in needs" :key="t.id" :to="`/admin/tenants/${t.id}`" class="row-card"><IconChip :icon="Building2" :tone="t.tone" /><div class="min-w-0 flex-1"><p class="truncate text-[14.5px] font-medium">{{ t.name }}</p><p class="text-[13px] text-mute">{{ t.status === 'Past due' ? 'Payment overdue' : `${t.active}% of learners active` }} · last active {{ t.last }}</p></div><Pill :tone="t.status === 'Past due' ? 'bad' : 'warn'">{{ t.status === 'Past due' ? 'Past due' : 'Low use' }}</Pill></RouterLink></div></Card>

      <Card title="Waitlist" :icon="ListChecks" tone="pink"><template #action><Btn variant="ghost" size="sm" to="/admin/waitlist">All</Btn></template><ul class="space-y-3"><li v-for="w in waitlist.slice(0, 4)" :key="w.id" class="flex items-center justify-between gap-3 text-[14px]"><RouterLink :to="`/admin/waitlist/${w.id}`" class="min-w-0 flex-1 rounded-xl transition hover:bg-wash"><span class="min-w-0"><span class="block truncate font-medium">{{ w.name }}</span><span class="text-[12.5px] text-mute">{{ w.who }} · {{ w.when }}</span></span></RouterLink><Btn variant="light" size="sm" :to="`/admin/waitlist/${w.id}`">Invite</Btn></li></ul></Card>
      <Card title="Review queue" :icon="Flag" tone="amber"><template #action><Btn variant="ghost" size="sm" to="/admin/review">Open</Btn></template><ul class="space-y-3"><li v-for="r in reviewQueue.slice(0, 4)" :key="r.id"><RouterLink to="/admin/review" class="flex items-center justify-between gap-3 rounded-xl text-[14px] transition hover:bg-wash"><span class="font-medium">{{ r.sign }} <span class="font-normal text-mute">· {{ r.lesson }}</span></span><Pill :tone="r.status === 'Flagged' ? 'bad' : 'warn'">{{ r.status }}</Pill></RouterLink></li></ul></Card>
      <Card title="Open tickets" :icon="LifeBuoy" tone="sky"><template #action><Btn variant="ghost" size="sm" to="/admin/support">All</Btn></template><ul class="space-y-3"><li v-for="t in supportTickets.filter((x) => x.state !== 'Resolved')" :key="t.id"><RouterLink :to="`/admin/support/${t.id}`" class="block rounded-xl text-[14px] transition hover:bg-wash"><p class="truncate font-medium">{{ t.subject }}</p><p class="text-[12.5px] text-mute">{{ t.tenant }} · {{ t.when }}</p></RouterLink></li></ul></Card>
      <Card class="md:col-span-2 xl:col-span-3" title="System health" :icon="CheckCircle2" tone="green"><div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><RouterLink v-for="s in systemStatus" :key="s.name" to="/admin/status" class="flex items-center justify-between rounded-2xl border border-line px-4 py-3 transition hover:bg-wash"><span class="min-w-0 truncate pr-3 text-[14px]">{{ s.name }}</span><Pill :tone="s.state === 'Operational' ? 'ok' : 'warn'" dot>{{ s.state }}</Pill></RouterLink></div></Card>
    </div>
  </div>
</template>
