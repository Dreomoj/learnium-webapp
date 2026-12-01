<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Download, FileText, Users, TrendingUp, Target, Flag } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import Tabs from '@/components/Tabs.vue';
import Btn from '@/components/Btn.vue';
import Progress from '@/components/Progress.vue';
import Avatar from '@/components/Avatar.vue';
import Pill from '@/components/Pill.vue';
import DotBars from '@/components/DotBars.vue';
import Donut from '@/components/Donut.vue';
import { classes, learners, alerts, weekly, teachers } from '@/data/mock';
import { classMetrics, teacherMetrics, tierTone, tierShort } from '@/store/performance';
import { Trophy } from 'lucide-vue-next';
import { toast } from '@/store/toast';
import { record, download, toCsv, simplePdf } from '@/store/actions';
const router = useRouter(); const k = ref('all');
const tabs = [{ key: 'all', label: 'All classes' }, ...classes.map((c) => ({ key: c.id, label: c.name }))];
const topTeachers = computed(() => teachers.map((t) => ({ t, m: teacherMetrics(t) })).filter((r) => r.m.rated).sort((a, b) => b.m.score - a.m.score));
const topClasses = computed(() => classes.map((c) => ({ c, m: classMetrics(c) })).sort((a, b) => b.m.score - a.m.score));
const rows = computed(() => learners.filter((l) => k.value === 'all' || l.klass === classes.find((c) => c.id === k.value)?.name || true).slice(0, 8).sort((a, b) => a.pct - b.pct));
function exp(t) {
  const data = rows.value.map((l) => ({ Name: l.name, Class: l.klass, Progress: l.pct + '%', Accuracy: l.accuracy + '%', Streak: l.streak, LastActive: l.last, Status: l.status }));
  if (t === 'CSV') download('learner-report.csv', toCsv(data), 'text/csv');
  else download('learner-report.pdf', simplePdf('Learner report', data.map((d) => `${d.Name} - ${d.Class} - ${d.Progress} - ${d.Status}`)), 'application/pdf');
  record('Exported a report', t); toast(`${t} downloaded. It is recorded in the audit log.`);
}
</script>
<template>
  <div>
    <PageHeader title="Reports" sub="See who is moving and who is stuck. Export for parents' evenings.">
      <template #actions><Btn variant="light" :icon="Download" @click="exp('CSV')">Export CSV</Btn><Btn variant="dark" :icon="FileText" @click="exp('PDF')">Export PDF</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8">
      <Tabs v-model="k" :items="tabs" />
      <div class="mt-4 grid gap-4 md:grid-cols-3">
        <Stat to="/school/assignments" title="Completion rate" value="72" sub="%" :icon="Target" tone="green" delta="4%" /><Stat to="/school/people" title="Average accuracy" value="86" sub="%" :icon="TrendingUp" tone="blue" delta="2%" /><Stat to="/school/live" title="Live attendance" value="91" sub="%" :icon="Users" tone="violet" delta="1%" :up="false" />
        <Card class="md:col-span-2" title="Lessons completed per day" :icon="TrendingUp" tone="blue"><DotBars :data="weekly.map((w) => w.v)" color="#5b7cf0" :rows="9" :height="120" :labels="weekly.map((w) => w.d)" /></Card>
        <Card title="Where learners are" :icon="Users" tone="pink"><div class="flex items-center gap-5"><Donut :size="116" center="163" sub="active" :parts="[{ label: 'On track', v: 118, color: '#6bd49b' }, { label: 'Slipping', v: 34, color: '#f6c445' }, { label: 'Inactive', v: 11, color: '#f0697d' }]" /><ul class="space-y-2 text-[13px]"><li class="flex items-center gap-2"><i class="h-2 w-2 rounded-full bg-[#6bd49b]" />On track · 118</li><li class="flex items-center gap-2"><i class="h-2 w-2 rounded-full bg-[#f6c445]" />Slipping · 34</li><li class="flex items-center gap-2"><i class="h-2 w-2 rounded-full bg-[#f0697d]" />Inactive · 11</li></ul></div></Card>
        <Card class="md:col-span-2" title="Teachers" :icon="Trophy" tone="amber"><ul class="space-y-2.5"><li v-for="(r, i) in topTeachers" :key="r.t.id"><RouterLink :to="`/school/people/teachers/${r.t.id}`" class="row-card !p-3"><span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-medium" :class="i === 0 ? 'bg-ink-deep text-white' : 'bg-wash text-mute'">{{ i + 1 }}</span><div class="min-w-0 flex-1"><p class="truncate text-[14.5px] font-medium">{{ r.t.name }}</p><p class="text-[12.5px] text-mute">{{ r.m.classes }} classes · {{ r.m.learners }} learners · {{ r.m.progress }}% progress</p></div><Pill :tone="tierTone(r.m.score)">{{ tierShort(r.m.score) }} · {{ r.m.score }}</Pill></RouterLink></li></ul></Card>
        <Card title="Classes" :icon="Trophy" tone="violet"><ul class="space-y-2.5"><li v-for="(r, i) in topClasses" :key="r.c.id"><RouterLink :to="`/school/classes/${r.c.id}`" class="flex items-center gap-3 rounded-xl px-1.5 py-1.5 text-[14px] transition hover:bg-wash"><span class="w-5 text-[13px] text-mute">{{ i + 1 }}</span><span class="min-w-0 flex-1 truncate font-medium">{{ r.c.name }}</span><Pill :tone="tierTone(r.m.score)">{{ r.m.score }}</Pill></RouterLink></li></ul></Card>
        <Card class="col-span-full" title="Learners to check in with" :icon="Flag" tone="red" flush>
          <div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Learner</th><th>Class</th><th>Progress</th><th>Accuracy</th><th>Last active</th><th /></tr></thead><tbody><tr v-for="l in rows" :key="l.id" class="row-link" tabindex="0" @click="router.push(`/school/people/learners/${l.id}`)" @keydown.enter="router.push(`/school/people/learners/${l.id}`)"><td><div class="flex items-center gap-3"><Avatar :name="l.name" :size="34" /><span class="font-medium">{{ l.name }}</span></div></td><td class="text-mute">{{ l.klass }}</td><td class="w-[170px]"><Progress :value="l.pct" :tone="l.pct > 60 ? 'green' : l.pct > 30 ? 'blue' : 'amber'" /></td><td>{{ l.accuracy }}%</td><td class="text-mute">{{ l.last }}</td><td class="text-right" @click.stop><Btn variant="light" size="sm" to="/school/messages">Message guardian</Btn></td></tr></tbody></table></div>
        </Card>
      </div>
    </div>
  </div>
</template>
