<script setup>
import { ref, computed } from 'vue';
import { Plus, ArrowUpRight } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import SearchInput from '@/components/SearchInput.vue';
import Progress from '@/components/Progress.vue';
import Pill from '@/components/Pill.vue';
import Avatar from '@/components/Avatar.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import IconChip from '@/components/IconChip.vue';
import { School } from 'lucide-vue-next';
import { classes, teachers } from '@/data/mock';
import { classMetrics, tierTone, tierShort } from '@/store/performance';
import { toast } from '@/store/toast';
import { record } from '@/store/actions';
const q = ref(''); const f = ref('all'); const add = ref(false); const nm = ref(''); const lvl = ref('Basic'); const term = ref('Term 1'); const tch = ref('Tunde Adebayo');
function create() { classes.unshift({ id: 'k' + Date.now(), name: nm.value, level: lvl.value, teacher: tch.value, learners: 0, progress: 0, active: 0, term: term.value, tone: ['blue', 'peach', 'violet', 'pink'][classes.length % 4] }); record('Created a class', nm.value); toast(`${nm.value} created`); add.value = false; nm.value = ''; }
const sort = ref('name');
const list = computed(() => [...classes.filter((c) => c.name.toLowerCase().includes(q.value.toLowerCase()) && (f.value === 'all' || c.level.toLowerCase() === f.value))].sort((a, b) => (sort.value === 'top' ? classMetrics(b).score - classMetrics(a).score : sort.value === 'low' ? classMetrics(a).score - classMetrics(b).score : 0)));
const tabs = computed(() => [{ key: 'all', label: 'All', count: classes.length }, { key: 'basic', label: 'Basic', count: classes.filter((c) => c.level === 'Basic').length }, { key: 'intermediate', label: 'Intermediate', count: classes.filter((c) => c.level === 'Intermediate').length }, { key: 'expert', label: 'Expert', count: classes.filter((c) => c.level === 'Expert').length }]);
</script>
<template>
  <div>
    <PageHeader title="Classes" sub="Every class, its teacher and how it is doing.">
      <template #actions><Btn variant="dark" :icon="Plus" @click="add = true">New class</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8">
      <div class="flex flex-wrap items-center justify-between gap-3"><Tabs v-model="f" :items="tabs" /><div class="flex w-full gap-2 sm:w-auto"><select v-model="sort" class="input h-10 w-[170px]" aria-label="Sort"><option value="name">Sort: default</option><option value="top">Top performing</option><option value="low">Needs support</option></select><div class="flex-1 sm:w-[240px]"><SearchInput v-model="q" placeholder="Search classes" /></div></div></div>
      <div class="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <RouterLink v-for="c in list" :key="c.id" :to="`/school/classes/${c.id}`" class="card group p-5 transition hover:shadow-float">
          <div class="flex items-start justify-between"><div class="flex items-center gap-3"><IconChip :icon="School" :tone="c.tone" :size="46" /><div><p class="text-[16px] font-medium tracking-[-0.02em]">{{ c.name }}</p><div class="mt-1 flex gap-1.5"><Pill tone="blue">{{ c.level }}</Pill><Pill :tone="tierTone(classMetrics(c).score)">{{ tierShort(classMetrics(c).score) }} · {{ classMetrics(c).score }}</Pill></div></div></div><span class="icon-btn h-9 w-9 transition group-hover:bg-ink-deep group-hover:text-white"><ArrowUpRight :size="15" /></span></div>
          <div class="mt-5 flex items-center justify-between rounded-2xl border border-line px-4 py-3 text-[14px]"><span class="text-mute">Learners</span><span class="font-medium">{{ c.learners }}</span></div>
          <div class="mt-4 flex items-center justify-between text-[12.5px] text-mute"><span>Active this week</span><span class="font-medium text-ok">{{ Math.round((c.active / c.learners) * 100) }}%</span></div><div class="mt-2"><Progress :value="(c.active / c.learners) * 100" :tone="c.tone" /></div>
          <div class="mt-4 flex items-center gap-2 text-[13px] text-mute"><Avatar :name="c.teacher" :size="24" />{{ c.teacher }}</div>
        </RouterLink>
      </div>
    </div>
    <Modal v-if="add" title="New class" sub="You can add learners next." @close="add = false">
      <div class="space-y-4"><Field label="Class name"><input v-model="nm" class="input" placeholder="JSS 3 Red" autofocus /></Field><div class="grid grid-cols-2 gap-3"><Field label="Level"><select v-model="lvl" class="input"><option>Basic</option><option>Intermediate</option><option>Expert</option></select></Field><Field label="Term"><select v-model="term" class="input"><option>Term 1</option><option>Term 2</option><option>Term 3</option></select></Field></div><Field label="Teacher"><select v-model="tch" class="input"><option v-for="t in teachers.filter((x) => x.status === 'Active')" :key="t.id">{{ t.name }}</option></select></Field></div>
      <template #footer><Btn variant="light" @click="add = false">Cancel</Btn><Btn :disabled="!nm" @click="create">Create class</Btn></template>
    </Modal>
  </div>
</template>
