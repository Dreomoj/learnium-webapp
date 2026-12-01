<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Trophy, Download, TrendingUp, AlertTriangle, Building2, GraduationCap } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Progress from '@/components/Progress.vue';
import Avatar from '@/components/Avatar.vue';
import SearchInput from '@/components/SearchInput.vue';
import { tenants, users } from '@/data/mock';
import { allClasses, allTeachers, allLearners, tenantOf, tenantMetrics, teacherMetrics, classMetrics, learnerScore, tier, tierTone, tierShort } from '@/store/performance';
import { download, toCsv } from '@/store/actions';
import { toast } from '@/store/toast';
const router = useRouter();
const tab = ref('tenants'); const q = ref(''); const fTenant = ref('all'); const fTier = ref('all');
const tName = (id) => tenantOf(id)?.name || '';
const tenantRows = computed(() => tenants.map((t) => ({ id: t.id, t, m: tenantMetrics(t), name: t.name })));
const teacherRows = computed(() => allTeachers().map((x) => ({ id: x.id, x, m: teacherMetrics(x), name: x.name, tid: x.tid })).filter((r) => r.m.rated));
const classRows = computed(() => allClasses().map((c) => ({ id: c.id, c, m: classMetrics(c), name: c.name, tid: c.tid })));
const learnerRows = computed(() => allLearners().map((l) => ({ id: l.id, l, s: learnerScore(l), name: l.name, tid: l.tid })));
const scoreOf = (r) => r.m?.score ?? r.s;
const base = computed(() => ({ tenants: tenantRows.value, teachers: teacherRows.value, classes: classRows.value, learners: learnerRows.value })[tab.value]);
const rows = computed(() => base.value.filter((r) => (fTenant.value === 'all' || (tab.value === 'tenants' ? r.id === fTenant.value : r.tid === fTenant.value)) && (fTier.value === 'all' || tierShort(scoreOf(r)).toLowerCase().replace(' ', '') === fTier.value) && r.name.toLowerCase().includes(q.value.toLowerCase())).sort((a, b) => scoreOf(b) - scoreOf(a)));
const tabs = computed(() => [{ key: 'tenants', label: 'Tenants', count: tenantRows.value.length }, { key: 'teachers', label: 'Teachers', count: teacherRows.value.length }, { key: 'classes', label: 'Classes', count: classRows.value.length }, { key: 'learners', label: 'Learners', count: learnerRows.value.length }]);
const avg = (a) => (a.length ? Math.round(a.reduce((n, x) => n + scoreOf(x), 0) / a.length) : 0);
const stat = computed(() => ({ avgTenant: avg(tenantRows.value.filter((r) => r.t.status !== 'Suspended')), highTenants: tenantRows.value.filter((r) => r.m.score >= 70).length, highTeachers: teacherRows.value.filter((r) => r.m.score >= 70).length, atRisk: tenantRows.value.filter((r) => r.m.score < 50).length }));
const topT = computed(() => [...tenantRows.value].sort((a, b) => b.m.score - a.m.score)[0]);
const topTeacher = computed(() => [...teacherRows.value].sort((a, b) => b.m.score - a.m.score)[0]);
const userFor = (r) => (tab.value === 'teachers' ? users.find((u) => u.email === r.x.email) : tab.value === 'learners' ? users.find((u) => u.learnerId === r.l.id) : null);
function go(r) { if (tab.value === 'tenants') return router.push(`/admin/tenants/${r.id}`); if (tab.value === 'classes') return router.push(`/admin/tenants/${r.tid}`); const u = userFor(r); if (u) router.push(`/admin/users/${u.id}`); else toast('No user account is linked to this person', 'bad'); }
const sel = (r) => tab.value === 'classes' || tab.value === 'tenants' || !!userFor(r);
function exportCsv() {
  const data = rows.value.map((r, i) => tab.value === 'tenants' ? { Rank: i + 1, Tenant: r.name, Score: r.m.score, Tier: tier(r.m.score), Progress: r.m.progress, Active: r.m.active, Accuracy: r.m.accuracy, SeatsUsed: r.m.fill } : tab.value === 'teachers' ? { Rank: i + 1, Teacher: r.name, Tenant: tName(r.tid), Classes: r.m.classes, Learners: r.m.learners, Score: r.m.score, Tier: tier(r.m.score) } : tab.value === 'classes' ? { Rank: i + 1, Class: r.name, Tenant: tName(r.tid), Teacher: r.c.teacher, Learners: r.c.learners, Score: r.m.score, Tier: tier(r.m.score) } : { Rank: i + 1, Learner: r.name, Tenant: tName(r.tid), Class: r.l.klass, Streak: r.l.streak, Progress: r.l.pct, Score: r.s });
  if (!data.length) return toast('Nothing to export', 'bad'); download(`performance-${tab.value}.csv`, toCsv(data), 'text/csv'); toast(`performance-${tab.value}.csv downloaded`);
}
const bar = (v) => (v >= 70 ? 'green' : v >= 50 ? 'blue' : 'amber');
</script>
<template>
  <div>
    <PageHeader title="Performance" sub="See which tenants, teachers, classes and learners are doing best, and who needs support.">
      <template #actions><Btn variant="light" :icon="Download" @click="exportCsv">Export CSV</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-2 xl:grid-cols-4">
      <Stat title="Average tenant score" :value="stat.avgTenant" sub="of 100" :icon="TrendingUp" tone="blue" />
      <Stat title="High performing tenants" :value="stat.highTenants" :sub="`of ${tenantRows.length}`" :icon="Trophy" tone="green" />
      <Stat title="High performing teachers" :value="stat.highTeachers" :sub="`of ${teacherRows.length}`" :icon="GraduationCap" tone="violet" />
      <Stat title="Tenants at risk" :value="stat.atRisk" sub="score below 50" :icon="AlertTriangle" tone="red" />
    </div>
    <div class="mt-4 grid gap-4 px-5 sm:px-8 md:grid-cols-2">
      <RouterLink v-if="topT" :to="`/admin/tenants/${topT.id}`" class="row-card"><span class="flex h-11 w-11 items-center justify-center rounded-full bg-ok-bg text-ok"><Building2 :size="20" /></span><div class="min-w-0 flex-1"><p class="text-[12.5px] text-mute">Top tenant</p><p class="truncate text-[15px] font-medium">{{ topT.name }}</p></div><Pill tone="ok">{{ topT.m.score }}</Pill></RouterLink>
      <RouterLink v-if="topTeacher" :to="`/admin/users/${users.find((u) => u.email === topTeacher.x.email)?.id}`" class="row-card"><span class="flex h-11 w-11 items-center justify-center rounded-full bg-tint text-brand"><GraduationCap :size="20" /></span><div class="min-w-0 flex-1"><p class="text-[12.5px] text-mute">Top teacher</p><p class="truncate text-[15px] font-medium">{{ topTeacher.name }} <span class="font-normal text-mute">· {{ tName(topTeacher.tid) }}</span></p></div><Pill tone="ok">{{ topTeacher.m.score }}</Pill></RouterLink>
    </div>
    <div class="mt-5 px-5 sm:px-8">
      <div class="flex flex-wrap items-center justify-between gap-3"><Tabs v-model="tab" :items="tabs" />
        <div class="flex w-full flex-wrap gap-2 sm:w-auto"><select v-if="tab !== 'tenants'" v-model="fTenant" class="input h-10 w-[170px]" aria-label="Tenant"><option value="all">All tenants</option><option v-for="t in tenants" :key="t.id" :value="t.id">{{ t.name }}</option></select><select v-model="fTier" class="input h-10 w-[150px]" aria-label="Rating"><option value="all">All ratings</option><option value="high">High</option><option value="ontrack">On track</option><option value="low">Low</option></select><div class="flex-1 sm:w-[220px]"><SearchInput v-model="q" :placeholder="`Search ${tab}`" /></div></div></div>
      <div class="card mt-4 overflow-x-auto p-2 sm:p-4">
        <table class="tbl"><thead><tr><th class="w-12">#</th><th>{{ { tenants: 'Tenant', teachers: 'Teacher', classes: 'Class', learners: 'Learner' }[tab] }}</th><th v-if="tab !== 'tenants'">Tenant</th><template v-if="tab === 'tenants'"><th>Learners</th><th>Progress</th><th>Active</th><th>Seats used</th></template><template v-else-if="tab === 'teachers'"><th>Classes</th><th>Learners</th><th>Progress</th><th>Active</th></template><template v-else-if="tab === 'classes'"><th>Teacher</th><th>Learners</th><th>Progress</th><th>Active</th></template><template v-else><th>Class</th><th>Streak</th><th>Progress</th><th>Accuracy</th></template><th>Score</th></tr></thead>
          <tbody><tr v-for="(r, i) in rows" :key="tab + r.id" :class="sel(r) && 'row-link'" :tabindex="sel(r) ? 0 : undefined" @click="go(r)" @keydown.enter="go(r)">
            <td><span class="flex h-7 w-7 items-center justify-center rounded-full text-[12.5px] font-medium" :class="i === 0 ? 'bg-ink-deep text-white' : 'bg-wash text-mute'">{{ i + 1 }}</span></td>
            <td><div class="flex items-center gap-3"><Avatar :name="r.name" :size="32" /><span class="font-medium">{{ r.name }}</span></div></td>
            <td v-if="tab !== 'tenants'" class="text-mute">{{ tName(r.tid) }}</td>
            <template v-if="tab === 'tenants'"><td>{{ r.t.learners }}</td><td class="w-[150px]"><div class="flex items-center gap-2"><Progress :value="r.m.progress" :tone="bar(r.m.progress)" /><span class="w-9 text-[12.5px] text-mute">{{ r.m.progress }}%</span></div></td><td>{{ r.m.active }}%</td><td>{{ r.m.fill }}%</td></template>
            <template v-else-if="tab === 'teachers'"><td>{{ r.m.classes }}</td><td>{{ r.m.learners }}</td><td class="w-[150px]"><div class="flex items-center gap-2"><Progress :value="r.m.progress" :tone="bar(r.m.progress)" /><span class="w-9 text-[12.5px] text-mute">{{ r.m.progress }}%</span></div></td><td>{{ r.m.active }}%</td></template>
            <template v-else-if="tab === 'classes'"><td>{{ r.c.teacher }}</td><td>{{ r.c.learners }}</td><td class="w-[150px]"><div class="flex items-center gap-2"><Progress :value="r.m.progress" :tone="bar(r.m.progress)" /><span class="w-9 text-[12.5px] text-mute">{{ r.m.progress }}%</span></div></td><td>{{ r.m.active }}%</td></template>
            <template v-else><td class="text-mute">{{ r.l.klass }}</td><td>{{ r.l.streak }} d</td><td class="w-[150px]"><div class="flex items-center gap-2"><Progress :value="r.l.pct" :tone="bar(r.l.pct)" /><span class="w-9 text-[12.5px] text-mute">{{ r.l.pct }}%</span></div></td><td>{{ r.l.accuracy }}%</td></template>
            <td><Pill :tone="tierTone(scoreOf(r))">{{ tierShort(scoreOf(r)) }} · {{ scoreOf(r) }}</Pill></td></tr></tbody></table>
        <p v-if="!rows.length" class="py-12 text-center text-[14px] text-mute">Nothing matches.</p>
      </div>
      <p class="mt-3 text-[12.5px] text-soft">Score = 50% progress, 30% weekly activity, 20% accuracy. Tenants also count seat use. High is 70 and above, low is below 50.</p>
    </div>
  </div>
</template>
