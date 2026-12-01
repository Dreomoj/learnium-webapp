<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { BookOpenCheck, Layers, ListTree, Video, Download, Clock } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import Progress from '@/components/Progress.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import { CLASSES, STAGES, subjectsOf, topicsOf, coverage, classCoverage, hasData, stateOf, STATUSES, UNPUBLISHED } from '@/data/curriculum';
import { download, toCsv } from '@/store/actions';
import { toast } from '@/store/toast';
const route = useRoute(); const router = useRouter();
const base = computed(() => (route.path.startsWith('/admin') ? '/admin/curriculum' : '/school/curriculum'));
const stage = ref(route.query.stage || 'primary'); const cls = ref(route.query.cls || 'pry_1');
const inStage = computed(() => CLASSES.filter((c) => c.stage === stage.value));
function pickStage(k) { stage.value = k; cls.value = CLASSES.find((c) => c.stage === k).key; }
const cur = computed(() => CLASSES.find((c) => c.key === cls.value));
const subjects = computed(() => subjectsOf(cls.value));
const all = computed(() => CLASSES.filter((c) => hasData(c.key)));
const totals = computed(() => { const t = all.value.flatMap((c) => subjectsOf(c.key).flatMap(topicsOf)); const cv = coverage(t); return { classes: all.value.length, subjects: all.value.reduce((n, c) => n + subjectsOf(c.key).length, 0), topics: cv.n, cv }; });
const tabs = computed(() => STAGES.map((s) => ({ key: s.key, label: s.label })));
const tone = (p) => (p >= 70 ? 'green' : p >= 25 ? 'blue' : 'amber');
function exportCsv() {
  const rows = [];
  for (const c of all.value) for (const s of subjectsOf(c.key)) s.themes.forEach((th) => th.topics.forEach((t) => rows.push({ Class: c.label, Subject: s.name, Theme: th.name, Topic: t.name, Status: stateOf(t.id) })));
  download('learnium-curriculum.csv', toCsv(rows), 'text/csv'); toast(`Exported ${rows.length} topics`);
}
</script>
<template>
  <div>
    <PageHeader title="Curriculum" sub="The Nigerian curriculum, signed class by class, subject by subject and topic by topic.">
      <template #actions><Btn variant="light" :icon="Download" @click="exportCsv">Export CSV</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-2 xl:grid-cols-4">
      <Stat title="Classes loaded" :value="totals.classes" :sub="`of ${CLASSES.length}`" :icon="Layers" tone="blue" />
      <Stat title="Subjects" :value="totals.subjects" :icon="BookOpenCheck" tone="violet" />
      <Stat title="Topics" :value="totals.topics" :icon="ListTree" tone="peach" />
      <Stat title="Signed and live" :value="totals.cv.pct" sub="%" :icon="Video" tone="green"><Progress class="w-24" :value="totals.cv.pct" tone="green" /></Stat>
    </div>
    <div class="mt-5 px-5 sm:px-8">
      <Tabs :model-value="stage" :items="tabs" @update:model-value="pickStage" />
      <div class="mt-3 flex flex-wrap gap-2"><button v-for="c in inStage" :key="c.key" class="rounded-full border px-4 py-2 text-[13.5px] font-medium transition" :class="cls === c.key ? 'border-ink-deep bg-ink-deep text-white' : 'border-line hover:bg-wash'" @click="cls = c.key">{{ c.label }}<span v-if="hasData(c.key)" class="ml-1.5 opacity-70">{{ classCoverage(c.key).pct }}%</span><span v-else class="ml-1.5 opacity-60">{{ UNPUBLISHED.includes(c.key) ? 'not published' : 'loading' }}</span></button></div>

      <Card v-if="!subjects.length" class="mt-5" :title="UNPUBLISHED.includes(cur.key) ? 'Not published yet' : 'Still being loaded'" :icon="Clock" tone="amber"><p class="text-[14px] text-mute">{{ UNPUBLISHED.includes(cur.key) ? `NERDC has not published the revised ${cur.label} curriculum on its portal yet. We will load it as soon as it is available.` : `The revised ${cur.label} curriculum is published by NERDC, but its topics have not been loaded into Learnium yet.` }} Nothing is shown for this class so the numbers stay honest.</p></Card>
      <div v-else class="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <RouterLink v-for="s in subjects" :key="s.slug" :to="`${base}/${cur.key}/${s.slug}`" class="card group p-5 transition hover:shadow-float">
          <div class="flex items-start justify-between gap-3"><div class="min-w-0"><p class="truncate text-[15.5px] font-medium tracking-[-0.01em]">{{ s.name }}</p><p class="mt-0.5 text-[13px] text-mute">{{ cur.label }}</p></div><Pill v-if="s.pending" tone="warn">Topics being added</Pill><Pill v-else-if="s.source === 'previous'" tone="violet">Previous curriculum</Pill><Pill v-else-if="s.source === 'framework'" tone="warn">Draft framework</Pill><Pill v-else :tone="coverage(topicsOf(s)).pct >= 70 ? 'ok' : 'blue'">{{ coverage(topicsOf(s)).pct }}% live</Pill></div>
          <div v-if="!s.pending" class="mt-4"><Progress :value="coverage(topicsOf(s)).pct" :tone="tone(coverage(topicsOf(s)).pct)" /></div>
          <div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-mute"><span>{{ s.themes.length }} theme{{ s.themes.length === 1 ? '' : 's' }} · {{ topicsOf(s).length }} topics</span><span v-if="coverage(topicsOf(s)).started">{{ coverage(topicsOf(s)).started }} in progress or live</span></div>
        </RouterLink>
      </div>
      <p class="mt-6 text-[12.5px] text-soft">Source: NERDC New Revised Basic Education Curriculum (September 2025) and the New Revised Senior Secondary Curriculum. Where NERDC has not published a class or subject, or its file could not be read, the previous NERDC curriculum is used and tagged "Previous curriculum". NERDC publishes no Nursery 1 to 3 curriculum, so those classes are a draft built on the NERDC pre-primary and model-school subject list, tagged "Draft framework", and need expert review. Production status is mock data for now.</p>
    </div>
  </div>
</template>
