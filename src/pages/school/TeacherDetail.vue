<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Mail, Trash2, BookOpen, Plus, Pencil, Award, Users, Target, TrendingUp, Flame, UserX, UserCheck } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Progress from '@/components/Progress.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { teachers, classes } from '@/data/mock';
import { record, snap } from '@/store/actions';
import { toast } from '@/store/toast';
import { teacherMetrics, classMetrics, tier, tierTone, rankOf } from '@/store/performance';
import { setLead, removeLead, addCo, removeCo, syncTeacherCounts } from '@/store/assign';
const route = useRoute(); const router = useRouter();
const t = computed(() => teachers.find((x) => x.id === route.params.id) || teachers[0]);
const m = computed(() => teacherMetrics(t.value));
const board = computed(() => teachers.map((x) => ({ x, m: teacherMetrics(x) })).filter((r) => r.m.rated));
const rank = computed(() => (m.value.rated ? rankOf(board.value, board.value.find((r) => r.x === t.value) || { m: m.value }, (r) => r.m.score) : null));
const led = computed(() => m.value.led.map((c) => ({ c, m: classMetrics(c) })));
const co = computed(() => m.value.coClasses.map((c) => ({ c, m: classMetrics(c) })));

// Assign a class
const modal = ref(null); const form = ref({});
const open = (type, init = {}) => { modal.value = type; form.value = { ...init }; };
const close = () => { modal.value = null; form.value = {}; };
const assignable = computed(() => classes.filter((c) => c.teacher !== t.value.name && !(c.coTeachers || []).includes(t.value.name)));
const pickedClass = computed(() => classes.find((c) => c.name === form.value.cls));
function assign() { const c = pickedClass.value; if (form.value.role === 'Lead') setLead(c, t.value.name); else addCo(c, t.value.name); close(); }
function edit() { const x = t.value; const undo = snap(x, 'name', 'email'); const old = x.name; classes.forEach((c) => { if (c.teacher === old) c.teacher = form.value.name.trim(); c.coTeachers = (c.coTeachers || []).map((n) => (n === old ? form.value.name.trim() : n)); }); Object.assign(x, { name: form.value.name.trim(), email: form.value.email.trim() }); record('Edited a teacher', x.name, undefined, () => { undo(); classes.forEach((c) => { if (c.teacher === x.name) c.teacher = old; c.coTeachers = (c.coTeachers || []).map((n) => (n === x.name ? old : n)); }); }); toast('Teacher updated'); close(); }
function setStatus() { const x = t.value; const undo = snap(x, 'status'); x.status = x.status === 'Inactive' ? 'Active' : 'Inactive'; record(x.status === 'Inactive' ? 'Deactivated a teacher' : 'Reactivated a teacher', x.name, undefined, undo); toast(`${x.name} ${x.status === 'Inactive' ? 'deactivated' : 'reactivated'}`); }
function remove() { const x = t.value; const i0 = teachers.indexOf(x); const un = classes.filter((c) => c.teacher === x.name); un.forEach((c) => { c.teacher = 'Unassigned'; }); teachers.splice(i0, 1); syncTeacherCounts(); record('Removed a teacher', x.name, undefined, () => { teachers.splice(i0, 0, x); un.forEach((c) => { c.teacher = x.name; }); syncTeacherCounts(); }); toast(`${x.name} removed. Their classes are unassigned.`); router.push('/school/people'); }
const bar = (v) => (v > 60 ? 'green' : v > 35 ? 'blue' : 'amber');
</script>
<template>
  <div>
    <PageHeader :title="t.name" :sub="t.email" back="/school/people">
      <template #actions><Pill :tone="t.status === 'Active' ? 'ok' : t.status === 'Invited' ? 'warn' : 'ink'" dot>{{ t.status }}</Pill><Pill v-if="m.rated" :tone="tierTone(m.score)">{{ tier(m.score) }}</Pill><Btn variant="light" :icon="Pencil" @click="open('edit', { name: t.name, email: t.email })">Edit</Btn><Btn v-if="t.status === 'Invited'" variant="light" :icon="Mail" @click="record('Resent an invitation', t.email); toast(`Invitation resent to ${t.email}`)">Resend invitation</Btn><Btn v-if="t.status !== 'Invited'" variant="light" :icon="t.status === 'Inactive' ? UserCheck : UserX" @click="setStatus">{{ t.status === 'Inactive' ? 'Reactivate' : 'Deactivate' }}</Btn><Btn variant="danger" :icon="Trash2" @click="open('remove')">Remove</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-2 xl:grid-cols-4">
      <Stat title="Performance score" :value="m.rated ? m.score : '—'" :sub="m.rated ? `Rank ${rank} of ${board.length}` : 'no classes yet'" :icon="Award" :tone="m.rated ? (m.score >= 70 ? 'green' : m.score >= 50 ? 'blue' : 'red') : 'blue'" />
      <Stat title="Average progress" :value="m.progress" sub="%" :icon="TrendingUp" tone="blue"><Progress class="w-24" :value="m.progress" tone="blue" /></Stat>
      <Stat title="Active this week" :value="m.active" sub="%" :icon="Flame" tone="peach" />
      <Stat title="Learners taught" :value="m.learners" :sub="`in ${m.classes} class${m.classes === 1 ? '' : 'es'}`" :icon="Users" tone="violet" />
      <Card class="col-span-full" title="Classes they lead" :icon="BookOpen" tone="violet"><template #action><Btn size="sm" variant="dark" :icon="Plus" @click="open('assign', { cls: assignable[0]?.name || '', role: 'Lead' })">Assign a class</Btn></template>
        <div v-if="led.length" class="overflow-x-auto"><table class="tbl"><thead><tr><th>Class</th><th>Learners</th><th>Progress</th><th>Active</th><th>Accuracy</th><th>Score</th><th /></tr></thead><tbody><tr v-for="r in led" :key="r.c.id" class="row-link" tabindex="0" @click="router.push(`/school/classes/${r.c.id}`)"><td><p class="font-medium">{{ r.c.name }}</p><p class="text-[12.5px] text-mute">{{ r.c.level }} · {{ r.c.term }}</p></td><td>{{ r.c.learners }}</td><td class="w-[170px]"><div class="flex items-center gap-3"><Progress :value="r.m.progress" :tone="bar(r.m.progress)" /><span class="w-9 text-[12.5px] text-mute">{{ r.m.progress }}%</span></div></td><td>{{ r.m.active }}%</td><td>{{ r.m.accuracy }}%</td><td><Pill :tone="tierTone(r.m.score)">{{ r.m.score }}</Pill></td><td class="text-right" @click.stop><Btn variant="ghost" size="sm" class="!text-bad" @click="removeLead(r.c)">Unassign</Btn></td></tr></tbody></table></div>
        <p v-else class="text-[14px] text-mute">No classes yet. {{ t.status === 'Invited' ? 'Assign one now so it is ready when they join.' : 'Assign a class to get started.' }}</p>
      </Card>
      <Card v-if="co.length" class="col-span-full" title="Classes they co-teach" :icon="BookOpen" tone="sky"><ul class="space-y-3"><li v-for="r in co" :key="r.c.id" class="flex flex-wrap items-center justify-between gap-3 text-[14px]"><RouterLink :to="`/school/classes/${r.c.id}`" class="link font-medium">{{ r.c.name }}</RouterLink><span class="text-mute">Led by {{ r.c.teacher }} · {{ r.m.progress }}% progress</span><Btn variant="ghost" size="sm" class="!text-bad" @click="removeCo(r.c, t.name)">Remove</Btn></li></ul></Card>
    </div>
    <Modal v-if="modal === 'assign'" title="Assign a class" :sub="t.name" @close="close"><div class="space-y-4"><Field label="Class"><select v-model="form.cls" class="input"><option v-for="c in assignable" :key="c.id" :value="c.name">{{ c.name }} (now {{ c.teacher }})</option></select></Field><Field label="Role"><div class="flex gap-2"><button v-for="r in ['Lead', 'Co-teacher']" :key="r" class="flex-1 rounded-full border py-2.5 text-[14px] transition" :class="form.role === r ? 'border-ink-deep bg-ink-deep text-white' : 'border-line hover:bg-wash'" @click="form.role = r">{{ r }}</button></div></Field><p v-if="form.role === 'Lead' && pickedClass && pickedClass.teacher !== 'Unassigned'" class="rounded-2xl bg-wash p-3.5 text-[13px] text-mute">{{ pickedClass.teacher }} will stop leading {{ pickedClass.name }}.</p></div><template #footer><Btn variant="light" @click="close">Cancel</Btn><Btn :disabled="!form.cls" @click="assign">{{ form.role === 'Lead' ? 'Make lead teacher' : 'Add as co-teacher' }}</Btn></template></Modal>
    <Modal v-if="modal === 'edit'" title="Edit teacher" @close="close"><div class="space-y-4"><Field label="Name"><input v-model="form.name" class="input"></Field><Field label="Email"><input v-model="form.email" type="email" class="input"></Field></div><template #footer><Btn variant="light" @click="close">Cancel</Btn><Btn :disabled="!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)" @click="edit">Save</Btn></template></Modal>
    <Modal v-if="modal === 'remove'" :title="`Remove ${t.name}?`" @close="close"><p class="text-[14px] text-mute">They lose access straight away. Their {{ m.classes }} class{{ m.classes === 1 ? '' : 'es' }} will have no teacher until you assign someone.</p><template #footer><Btn variant="light" @click="close">Cancel</Btn><Btn variant="danger" @click="remove">Remove</Btn></template></Modal>
  </div>
</template>
