<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { Layers, ListTree, Video, Plus } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import Progress from '@/components/Progress.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { subjectOf, classOf, topicsOf, coverage, stateOf, topicState, customTopics, STATUSES, statusTone } from '@/data/curriculum';
import { lessonOf, textbooks } from '@/data/lessons';
import { record } from '@/store/actions';
import { toast } from '@/store/toast';
const route = useRoute();
const admin = computed(() => route.path.startsWith('/admin'));
const base = computed(() => (admin.value ? '/admin/curriculum' : '/school/curriculum'));
const cls = computed(() => classOf(route.params.cls)); const s = computed(() => subjectOf(route.params.cls, route.params.subject));
const cv = computed(() => coverage(topicsOf(s.value)));
const themeTopics = (ti) => [...s.value.themes[ti].topics, ...(customTopics[`${s.value.cls}/${s.value.slug}/${ti + 1}`] || [])];
const themeCv = (ti) => coverage(themeTopics(ti));
function setStatus(t, v) { const was = stateOf(t.id); if (was === v) return; if (v === 'Not started') delete topicState[t.id]; else topicState[t.id] = v; record('Changed a topic status', `${cls.value.label} ${s.value.name}: ${t.name}, ${was} to ${v}`, 'Platform', () => { if (was === 'Not started') delete topicState[t.id]; else topicState[t.id] = was; }); toast(`${t.name}: ${v}`); }
function bulk(ti, v) {
  const prev = themeTopics(ti).map((t) => [t.id, stateOf(t.id)]); const targets = themeTopics(ti).filter((t) => stateOf(t.id) === 'Not started');
  if (!targets.length) return toast('Every topic here has already started');
  targets.forEach((t) => { topicState[t.id] = v; });
  record('Started production for a theme', `${cls.value.label} ${s.value.name}: ${s.value.themes[ti].name} (${targets.length} topics)`, 'Platform', () => prev.forEach(([id, st]) => { if (st === 'Not started') delete topicState[id]; else topicState[id] = st; })); toast(`${targets.length} topics moved to ${v}`);
}
const open = ref(null); const books = computed(() => textbooks[`${s.value.cls}/${s.value.slug}`] || []);
const add = ref(null); const nm = ref('');
function addTopic() { const key = `${s.value.cls}/${s.value.slug}/${add.value + 1}`; const list = (customTopics[key] ||= []); const t = { id: `${key}.c${Date.now()}`, name: nm.value.trim() }; list.push(t); record('Added a curriculum topic', `${cls.value.label} ${s.value.name}: ${t.name}`, 'Platform', () => { const i = list.indexOf(t); if (i > -1) list.splice(i, 1); }); toast('Topic added'); add.value = null; nm.value = ''; }
</script>
<template>
  <div v-if="s">
    <PageHeader :title="s.name" :sub="`${cls.label} · ${s.source === 'framework' ? 'Draft framework from the NERDC pre-primary subject list (no official Nursery curriculum), needs expert review' : s.source === 'previous' ? 'NERDC previous curriculum (the revised one is not available for this subject)' : 'NERDC revised curriculum'}`" :back="base">
      <template #actions><Pill :tone="cv.pct >= 70 ? 'ok' : 'blue'">{{ cv.pct }}% live</Pill></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-3">
      <Stat title="Themes" :value="s.themes.length" :icon="Layers" tone="violet" />
      <Stat title="Topics" :value="cv.n" :icon="ListTree" tone="peach" />
      <Stat title="Signed and live" :value="cv.live" :sub="`of ${cv.n}`" :icon="Video" tone="green"><Progress class="w-24" :value="cv.pct" tone="green" /></Stat>
    </div>
    <div class="mt-4 flex flex-wrap gap-2 px-5 sm:px-8"><Pill v-for="x in STATUSES" :key="x" :tone="statusTone[x]">{{ x }}: {{ cv.counts[x] }}</Pill></div>
    <p v-if="s.pending" class="mx-5 mt-4 rounded-2xl bg-wash p-4 text-[14px] text-mute sm:mx-8">The topic list for this subject has not been loaded yet. Its NERDC document is either a scanned image or uses a layout we could not read automatically, so the topics will be added from a clean copy of the file.</p>
    <div class="mt-4 space-y-4 px-5 pb-10 sm:px-8">
      <Card v-for="(th, ti) in s.themes" :key="ti" :title="th.name || `Theme ${ti + 1}`" :icon="Layers" tone="blue">
        <template #action><span class="mr-2 text-[12.5px] text-mute">{{ themeCv(ti).live }}/{{ themeCv(ti).n }} live</span><template v-if="admin"><Btn size="sm" variant="light" @click="bulk(ti, 'Scripting')">Start production</Btn><Btn size="sm" variant="ghost" :icon="Plus" @click="add = ti">Topic</Btn></template></template>
        <ul class="divide-y divide-line">
          <li v-for="(t, i) in themeTopics(ti)" :key="t.id" class="flex flex-wrap items-center gap-3 py-3 text-[14.5px]"><span class="w-6 shrink-0 text-[12.5px] text-soft">{{ i + 1 }}</span><span class="min-w-0 flex-1">{{ t.name }}</span><Btn v-if="lessonOf(t.id)" size="sm" variant="light" @click="open = t">Lesson notes</Btn><Pill v-else tone="ink">No notes yet</Pill>
            <select v-if="admin" :value="stateOf(t.id)" class="input !h-9 !w-auto text-[13px]" :aria-label="`Status of ${t.name}`" @change="setStatus(t, $event.target.value)"><option v-for="x in STATUSES" :key="x">{{ x }}</option></select>
            <Pill v-else :tone="statusTone[stateOf(t.id)]" dot>{{ stateOf(t.id) }}</Pill></li>
        </ul>
      </Card>
    </div>
    <Modal v-if="open" :title="open.name" :sub="`${cls.label} ${s.name} · Draft lesson notes, pending teacher review`" @close="open = null">
      <div class="max-h-[65vh] space-y-4 overflow-y-auto pr-1 text-[14.5px] leading-relaxed">
        <section><h4 class="font-medium">Objectives</h4><ul class="list-disc pl-5"><li v-for="o in lessonOf(open.id).objectives" :key="o">{{ o }}</li></ul></section>
        <section><h4 class="font-medium">Key words</h4><p>{{ lessonOf(open.id).vocab.join(', ') }}</p></section>
        <template v-if="lessonOf(open.id).segments"><section v-if="lessonOf(open.id).signsNote"><h4 class="font-medium">Signing note</h4><p class="text-mute">{{ lessonOf(open.id).signsNote }}</p></section><section><h4 class="font-medium">Signing script ({{ lessonOf(open.id).segments.length }} clips)</h4><div v-for="(g, gi) in lessonOf(open.id).segments" :key="gi" class="mt-2 rounded-2xl border border-line p-3"><p class="font-medium">Clip {{ gi + 1 }}: {{ g.title }}</p><p v-for="l in g.script" :key="l" class="mt-0.5">{{ l }}</p><p class="mt-1 text-[13px] text-mute">On screen: {{ g.visual }}</p></div></section></template>
        <section><h4 class="font-medium">Lesson</h4><p v-for="p in lessonOf(open.id).teach" :key="p" class="mt-1">{{ p }}</p></section>
        <section><h4 class="font-medium">Examples</h4><ul class="list-disc pl-5"><li v-for="e in lessonOf(open.id).examples" :key="e">{{ e }}</li></ul></section>
        <section v-if="lessonOf(open.id).activities"><h4 class="font-medium">Activities</h4><ul class="list-disc pl-5"><li v-for="a in lessonOf(open.id).activities" :key="a">{{ a }}</li></ul></section><section v-else><h4 class="font-medium">Activity</h4><p>{{ lessonOf(open.id).activity }}</p></section>
        <section v-if="lessonOf(open.id).practice"><h4 class="font-medium">Practice questions</h4><ol class="list-decimal pl-5"><li v-for="q in lessonOf(open.id).practice" :key="q[0]">{{ q[0] }} <span class="text-mute">Answer: {{ q[1] }}</span></li></ol></section><section v-else><h4 class="font-medium">Check understanding</h4><ol class="list-decimal pl-5"><li v-for="q in lessonOf(open.id).quiz" :key="q.q">{{ q.q }} <span class="text-mute">Answer: {{ q.a }}</span></li></ol></section>
        <section v-if="lessonOf(open.id).mistakes"><h4 class="font-medium">Common mistakes</h4><ul class="list-disc pl-5"><li v-for="m in lessonOf(open.id).mistakes" :key="m">{{ m }}</li></ul></section><section v-if="lessonOf(open.id).recap"><h4 class="font-medium">Recap</h4><ul class="list-disc pl-5"><li v-for="r in lessonOf(open.id).recap" :key="r">{{ r }}</li></ul></section>
        <section><h4 class="font-medium">Teacher's note</h4><p class="text-mute">{{ lessonOf(open.id).note }}</p></section>
        <section v-if="books.length"><h4 class="font-medium">Recommended reading (FG approved list 2026 to 2028)</h4><ul class="list-disc pl-5 text-mute"><li v-for="b in books" :key="b">{{ b }}</li></ul></section>
      </div>
      <template #footer><Btn variant="light" @click="open = null">Close</Btn></template>
    </Modal>
    <Modal v-if="add !== null" title="Add a topic" :sub="s.themes[add].name" @close="add = null"><Field label="Topic name"><input v-model="nm" class="input" autofocus></Field><template #footer><Btn variant="light" @click="add = null">Cancel</Btn><Btn :disabled="!nm.trim()" @click="addTopic">Add topic</Btn></template></Modal>
  </div>
  <div v-else class="px-5 py-10 sm:px-8"><p class="text-mute">Subject not found.</p></div>
</template>
