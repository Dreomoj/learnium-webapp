<script setup>
import { snap } from '@/store/actions';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Plus, ClipboardCheck, Calendar } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import IconChip from '@/components/IconChip.vue';
import Progress from '@/components/Progress.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { assignments, classes, lessons } from '@/data/mock';
import { toast } from '@/store/toast';
import { record } from '@/store/actions';
const router = useRouter(); const f = ref('all'); const make = ref(false); const form = ref({ lesson: lessons[2].title, target: classes[0].name, start: '', due: '', note: '' });
function create() { const k = classes.find((c) => c.name === form.value.target); assignments.unshift({ id: 'a' + Date.now(), title: form.value.lesson, lesson: form.value.lesson, target: form.value.target, due: form.value.due, done: 0, total: k ? k.learners : 1, status: form.value.start && new Date(form.value.start) > new Date() ? 'Scheduled' : 'Active', tone: ['violet', 'peach', 'sky', 'pink'][assignments.length % 4] }); record('Created an assignment', `${form.value.lesson} for ${form.value.target}`); toast('Assignment created. Everyone has been notified.'); make.value = false; form.value.due = ''; form.value.note = ''; }
function cancel(a) { const i0 = assignments.indexOf(a); assignments.splice(i0, 1); record('Cancelled an assignment', a.title, undefined, () => assignments.splice(i0, 0, a)); toast('Assignment cancelled'); }
function extend(a) { const undo = snap(a, 'due', 'status'); const d = new Date(a.due); d.setDate(d.getDate() + 3); a.due = d.toISOString(); if (a.status === 'Overdue') a.status = 'Active'; record('Extended an assignment', a.title, undefined, undo); toast('Due date moved 3 days'); }
const list = computed(() => assignments.filter((a) => f.value === 'all' || a.status.toLowerCase() === f.value));
const tabs = computed(() => [{ key: 'all', label: 'All', count: assignments.length }, { key: 'active', label: 'Active' }, { key: 'overdue', label: 'Overdue' }, { key: 'scheduled', label: 'Scheduled' }]);
const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
</script>
<template>
  <div>
    <PageHeader title="Assignments" sub="Assign a lesson to a class, a group or one learner in under three minutes.">
      <template #actions><Btn variant="dark" :icon="Plus" @click="make = true">New assignment</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8">
      <Tabs v-model="f" :items="tabs" />
      <div class="mt-4 space-y-3"><div v-for="a in list" :key="a.id" class="card flex cursor-pointer flex-wrap items-center gap-4 p-4 transition hover:shadow-float sm:p-5" tabindex="0" @click="router.push(`/school/assignments/${a.id}`)" @keydown.enter="router.push(`/school/assignments/${a.id}`)"><IconChip :icon="ClipboardCheck" :tone="a.tone" :size="46" /><div class="min-w-[180px] flex-1"><p class="text-[16px] font-medium tracking-[-0.02em]">{{ a.title }}</p><p class="text-[13.5px] text-mute">{{ a.lesson }} · {{ a.target }}</p></div><span class="flex w-[110px] items-center gap-2 text-[13.5px] text-mute"><Calendar :size="14" />Due {{ fmt(a.due) }}</span><div class="w-[190px]"><div class="mb-1.5 flex justify-between text-[12.5px] text-mute"><span>{{ a.done }} of {{ a.total }} done</span><span>{{ Math.round((a.done / a.total) * 100) }}%</span></div><Progress :value="(a.done / a.total) * 100" :tone="a.tone" /></div><Pill :tone="a.status === 'Overdue' ? 'bad' : a.status === 'Active' ? 'blue' : 'ink'" dot>{{ a.status }}</Pill><div class="flex gap-1" @click.stop><Btn variant="ghost" size="sm" @click="extend(a)">Extend</Btn><Btn variant="ghost" size="sm" class="!text-bad" @click="cancel(a)">Cancel</Btn></div></div></div>
    </div>
    <Modal v-if="make" title="New assignment" sub="Learners and guardians are notified." @close="make = false" side width="460px">
      <div class="space-y-4"><Field label="Lesson"><select v-model="form.lesson" class="input"><option v-for="l in lessons" :key="l.id">{{ l.title }}</option></select></Field><Field label="Assign to"><select v-model="form.target" class="input"><option v-for="c in classes" :key="c.id">{{ c.name }}</option><option>A group inside a class</option><option>One learner</option></select></Field><div class="grid grid-cols-2 gap-3"><Field label="Starts"><input v-model="form.start" type="date" class="input" /></Field><Field label="Due"><input v-model="form.due" type="date" class="input" /></Field></div><Field label="Note to learners (optional)"><textarea v-model="form.note" class="input" rows="3" placeholder="Practise these with a family member." /></Field></div>
      <template #footer><Btn variant="light" @click="make = false">Cancel</Btn><Btn :disabled="!form.due" @click="create">Assign</Btn></template>
    </Modal>
  </div>
</template>
