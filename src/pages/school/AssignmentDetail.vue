<script setup>
import { snap } from '@/store/actions';
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { CalendarPlus, Bell, Trash2, Check, Users, Pencil } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Stat from '@/components/Stat.vue';
import Avatar from '@/components/Avatar.vue';
import Progress from '@/components/Progress.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { assignments, learners, lessons } from '@/data/mock';
import { record } from '@/store/actions';
import { toast } from '@/store/toast';
const route = useRoute(); const router = useRouter();
const a = computed(() => assignments.find((x) => x.id === route.params.id) || assignments[0]);
// Build the learner list once per assignment
if (!a.value.results) {
  const pool = learners.filter((l) => l.klass === a.value.target); const roster = pool.length ? pool : learners;
  a.value.results = Array.from({ length: a.value.total }, (_, i) => { const l = roster[i % roster.length]; return { key: a.value.id + i, id: i < roster.length ? l.id : null, name: i < roster.length ? l.name : `${l.name.split(' ')[0]} ${['Ade', 'Musa', 'Eze', 'Bello'][i % 4]}`, guardian: l.guardian, state: i < a.value.done ? 'Done' : i < a.value.done + Math.ceil((a.value.total - a.value.done) / 3) ? 'In progress' : 'Not started', score: i < a.value.done ? 60 + ((i * 17) % 40) : null }; });
}
const res = computed(() => a.value.results);
const doneN = computed(() => res.value.filter((r) => r.state === 'Done').length);
const f = ref('all');
const rows = computed(() => res.value.filter((r) => f.value === 'all' || r.state === f.value));
const sTone = { Done: 'ok', 'In progress': 'blue', 'Not started': 'warn' };
const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const avg = computed(() => { const s = res.value.filter((r) => r.score); return s.length ? Math.round(s.reduce((n, r) => n + r.score, 0) / s.length) : 0; });
function sync() { a.value.done = doneN.value; }
function markDone(r) { const undo = snap(r, 'state', 'score'); r.state = 'Done'; r.score = r.score || 70; sync(); record('Marked work done', `${r.name}: ${a.value.title}`, undefined, () => { undo(); sync(); }); toast(`${r.name} marked done`); }
function extend() { const x = a.value; const undo = snap(x, 'due', 'status'); const d = new Date(a.value.due); d.setDate(d.getDate() + 3); a.value.due = d.toISOString(); if (a.value.status === 'Overdue') a.value.status = 'Active'; record('Extended an assignment', a.value.title, undefined, undo); toast('Due date moved 3 days'); }
function remind() { const n = res.value.filter((r) => r.state !== 'Done').length; record('Sent reminders', `${n} for ${a.value.title}`); toast(`Reminder sent to ${n} learners and guardians`); }
const edit = ref(false); const form = ref({});
function openEdit() { form.value = { title: a.value.title, due: new Date(a.value.due).toISOString().slice(0, 10), lesson: a.value.lesson }; edit.value = true; }
function save() { const undo = snap(a.value, 'title', 'lesson', 'due'); Object.assign(a.value, { title: form.value.title, lesson: form.value.lesson, due: new Date(form.value.due).toISOString() }); record('Edited an assignment', a.value.title, undefined, undo); toast('Assignment updated'); edit.value = false; }
const del = ref(false);
function cancel() { const x = a.value; const i0 = assignments.indexOf(x); assignments.splice(i0, 1); record('Cancelled an assignment', x.title, undefined, () => assignments.splice(i0, 0, x)); toast('Assignment cancelled'); router.push('/school/assignments'); }
</script>
<template>
  <div>
    <PageHeader :title="a.title" :sub="`${a.lesson} · ${a.target} · Due ${fmt(a.due)}`" back="/school/assignments">
      <template #actions><Pill :tone="a.status === 'Overdue' ? 'bad' : a.status === 'Active' ? 'blue' : 'ink'" dot>{{ a.status }}</Pill><Btn variant="light" :icon="Pencil" @click="openEdit">Edit</Btn><Btn variant="light" :icon="CalendarPlus" @click="extend">Extend 3 days</Btn><Btn variant="light" :icon="Bell" :disabled="doneN === res.length" @click="remind">Remind</Btn><Btn variant="danger" :icon="Trash2" @click="del = true">Cancel</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8">
      <div class="grid gap-4 md:grid-cols-3"><Stat title="Completed" :value="doneN" :sub="`of ${res.length}`" :icon="Check" tone="green"><Progress class="w-24" :value="(doneN / res.length) * 100" :tone="a.tone" /></Stat><Stat title="Average score" :value="avg" sub="%" :icon="Users" tone="blue" /><Stat title="Not started" :value="res.filter((r) => r.state === 'Not started').length" sub="learners" :icon="Bell" tone="peach" /></div>
      <div class="mt-5 flex flex-wrap gap-2"><button v-for="s in ['all', 'Done', 'In progress', 'Not started']" :key="s" class="rounded-full border px-4 py-2 text-[13.5px] transition" :class="f === s ? 'border-ink-deep bg-ink-deep text-white' : 'border-line hover:bg-wash'" @click="f = s">{{ s === 'all' ? 'Everyone' : s }}</button></div>
      <div class="card mt-4 overflow-x-auto p-2 sm:p-4"><table class="tbl"><thead><tr><th>Learner</th><th>Status</th><th>Score</th><th /></tr></thead><tbody><tr v-for="r in rows" :key="r.key" :class="r.id && 'row-link'" :tabindex="r.id ? 0 : undefined" @click="r.id && router.push(`/school/people/learners/${r.id}`)"><td><div class="flex items-center gap-3"><Avatar :name="r.name" :size="34" /><div><p class="font-medium">{{ r.name }}</p><p class="text-[12.5px] text-mute">{{ r.guardian }}</p></div></div></td><td><Pill :tone="sTone[r.state]" dot>{{ r.state }}</Pill></td><td>{{ r.score ? r.score + '%' : '—' }}</td><td class="text-right" @click.stop><Btn v-if="r.state !== 'Done'" variant="light" size="sm" @click="markDone(r)">Mark done</Btn></td></tr></tbody></table></div>
    </div>
    <Modal v-if="edit" title="Edit assignment" @close="edit = false"><div class="space-y-4"><Field label="Title"><input v-model="form.title" class="input"></Field><Field label="Lesson"><select v-model="form.lesson" class="input"><option v-for="l in lessons" :key="l.id">{{ l.title }}</option></select></Field><Field label="Due"><input v-model="form.due" type="date" class="input"></Field></div><template #footer><Btn variant="light" @click="edit = false">Cancel</Btn><Btn :disabled="!form.title || !form.due" @click="save">Save</Btn></template></Modal>
    <Modal v-if="del" :title="`Cancel ${a.title}?`" @close="del = false"><p class="text-[14px] text-mute">Learners and guardians stop seeing it. Results already recorded are kept in reports.</p><template #footer><Btn variant="light" @click="del = false">Keep it</Btn><Btn variant="danger" @click="cancel">Cancel assignment</Btn></template></Modal>
  </div>
</template>
