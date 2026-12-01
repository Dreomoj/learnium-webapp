<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Lock, Unlock, Mail, LogOut, History, Eye, KeyRound, Trash2, Pencil, Award, TrendingUp, Flame, Users, Plus, Building2, GraduationCap, StickyNote, ShieldCheck, Target } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Progress from '@/components/Progress.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import Toggle from '@/components/Toggle.vue';
import { users, audit, tenants, teachers, extraTeachers, learners, extraLearners } from '@/data/mock';
import { record, snap } from '@/store/actions';
import { toast } from '@/store/toast';
import { allTeachers, allLearners, allLearners as _al, classesOf, learnersOf, teacherMetrics, classMetrics, learnerScore, tenantMetrics, tier, tierTone, tierShort, rankOf, enrolled } from '@/store/performance';
import { setLead, removeLead, addCo, removeCo, enrol, unenrol, makePrimary, syncTeacherCounts } from '@/store/assign';
const route = useRoute(); const router = useRouter();
const u = computed(() => users.find((x) => x.id === route.params.id) || users[0]);
const tone = { Active: 'ok', Invited: 'blue', Locked: 'bad' };
const tid = computed(() => u.value.tid || tenants.find((t) => u.value.tenants.split(', ').includes(t.name))?.id || null);
const spaces = computed(() => (u.value.tenants === '—' ? [] : u.value.tenants.split(', ').filter(Boolean)));
const isTeacher = computed(() => u.value.role === 'Teacher'); const isLearner = computed(() => u.value.role === 'Learner'); const isGuardian = computed(() => u.value.role === 'Guardian'); const isAdminRole = computed(() => u.value.role === 'School admin');
const tRec = computed(() => allTeachers().find((t) => t.email === u.value.email));
const lRec = computed(() => allLearners().find((l) => l.id === u.value.learnerId));
const tm = computed(() => (tRec.value ? teacherMetrics(tRec.value) : null));
const teacherBoard = computed(() => allTeachers().map((t) => ({ t, s: teacherMetrics(t) })).filter((r) => r.s.rated));
const tRank = computed(() => (tm.value?.rated ? rankOf(teacherBoard.value, { s: tm.value }, (r) => r.s.score) : null));
const lScore = computed(() => (lRec.value ? learnerScore(lRec.value) : null));
const children = computed(() => allLearners().filter((l) => l.guardian === u.value.name));
const myTenants = computed(() => spaces.value.map((n) => tenants.find((t) => t.name === n)).filter(Boolean));
const unitScore = computed(() => (isTeacher.value && tm.value?.rated ? tm.value.score : isLearner.value && lScore.value !== null ? lScore.value : null));

const tab = ref('overview');
const tabs = computed(() => [{ key: 'overview', label: 'Overview' }, ...(isTeacher.value ? [{ key: 'classes', label: 'Classes', count: tm.value?.classes }] : isLearner.value ? [{ key: 'classes', label: 'Classes', count: lRec.value ? enrolled(lRec.value).length : 0 }] : isGuardian.value ? [{ key: 'children', label: 'Children', count: children.value.length }] : []), { key: 'access', label: 'Account and access' }, { key: 'activity', label: 'Activity' }]);
const events = computed(() => audit.filter((a) => a.who === u.value.name || (a.target || '').includes(u.value.email)).slice(0, 20));

// ---- Modals
const m = ref(null); const f = ref({});
const open = (type, init = {}) => { m.value = type; f.value = { ...init }; };
const close = () => { m.value = null; f.value = {}; };
const P = 'Platform';

// ---- Status and security
function setStatus(s, verb) { const x = u.value; const undo = snap(x, 'status'); x.status = s; record(`${verb} an account`, x.email, P, undo); toast(`${x.name} ${verb.toLowerCase()}ed`); }
function resend() { record('Resent an invitation', u.value.email, P); toast(`Invitation resent to ${u.value.email}`); }
function endSessions() { record('Ended sessions', u.value.email, P); toast(`${u.value.name} signed out everywhere`); }
function resetPassword() { record('Sent a password reset', u.value.email, P); toast(`Reset link sent to ${u.value.email}`); }
function viewAs() { record('Started read-only support access', `${u.value.email}: ${f.value.reason}`, P); toast('Read-only access started for 30 minutes'); close(); }
function sendMsg() { record('Messaged a user', `${u.value.email}: ${f.value.subject}`, P); toast(`Message sent to ${u.value.email}`); close(); }
function setMfa(v) { const x = u.value; const was = !!x.mfaRequired; x.mfaRequired = v; record(`${v ? 'Required' : 'Stopped requiring'} two-step verification`, x.email, P, () => { x.mfaRequired = was; }); toast(`Two-step ${v ? 'required' : 'optional'} for ${x.name}`); }
const note = ref('');
function addNote() { const x = u.value; x.notes ||= []; const n = { text: note.value.trim(), when: 'Just now' }; x.notes.unshift(n); record('Added a user note', x.email, P, () => { const i = x.notes.indexOf(n); if (i > -1) x.notes.splice(i, 1); }); toast('Note saved'); note.value = ''; }

// ---- Edit profile (renames follow through to teaching and guardian records)
const dupe = computed(() => m.value === 'edit' && users.some((x) => x.id !== u.value.id && x.email.toLowerCase() === (f.value.email || '').trim().toLowerCase()));
function saveProfile() {
  const x = u.value; const undo = snap(x, 'name', 'email', 'role'); const oldName = x.name; const newName = f.value.name.trim(); const tr = tRec.value; const tUndo = tr ? snap(tr, 'name', 'email') : () => {};
  const rename = (from, to) => { classesOf(tid.value).forEach((c) => { if (c.teacher === from) c.teacher = to; c.coTeachers = (c.coTeachers || []).map((n) => (n === from ? to : n)); }); allLearners().forEach((l) => { if (l.guardian === from) l.guardian = to; }); };
  if (oldName !== newName) rename(oldName, newName);
  Object.assign(x, { name: newName, email: f.value.email.trim(), role: f.value.role }); if (tr) Object.assign(tr, { name: newName, email: f.value.email.trim() });
  record('Edited a user', `${newName}${f.value.role !== undo.role ? '' : ''}`, P, () => { undo(); tUndo(); if (oldName !== newName) rename(newName, oldName); }); toast('User updated'); close();
}

// ---- Tenant memberships
const freeSpaces = computed(() => [...tenants.map((t) => t.name), 'Personal'].filter((n) => !spaces.value.includes(n)));
function setSpaces(list) { const x = u.value; x.tenants = list.length ? list.join(', ') : '—'; x.tid = tenants.find((t) => list.includes(t.name))?.id || null; }
function addSpace() { const was = u.value.tenants, wasTid = u.value.tid; setSpaces([...spaces.value, f.value.space]); const x = u.value; record('Added a user to a tenant', `${x.name} to ${f.value.space}`, P, () => { x.tenants = was; x.tid = wasTid; }); toast(`${x.name} added to ${f.value.space}`); close(); }
function removeSpace(n) { const x = u.value; const was = x.tenants, wasTid = x.tid; setSpaces(spaces.value.filter((s) => s !== n)); record('Removed a user from a tenant', `${x.name} from ${n}`, P, () => { x.tenants = was; x.tid = wasTid; }); toast(`${x.name} removed from ${n}`); }

// ---- Teaching profile and classes
const myClasses = computed(() => (tid.value ? classesOf(tid.value) : []));
const assignable = computed(() => myClasses.value.filter((c) => tRec.value && c.teacher !== tRec.value.name && !(c.coTeachers || []).includes(tRec.value.name)));
const picked = computed(() => myClasses.value.find((c) => c.name === f.value.cls));
function createTeacher() { const x = u.value; const rec = { id: 't' + Date.now(), tid: tid.value, name: x.name, email: x.email, classes: 0, status: x.status === 'Invited' ? 'Invited' : 'Active', last: x.last }; (tid.value === 'tn1' ? teachers : extraTeachers).push(rec); record('Created a teaching profile', x.name, P, () => { const arr = tid.value === 'tn1' ? teachers : extraTeachers; const i = arr.indexOf(rec); if (i > -1) arr.splice(i, 1); }); toast('Teaching profile created'); }
function assignClass() { const c = picked.value; if (f.value.role === 'Lead') setLead(c, tRec.value.name, tid.value); else addCo(c, tRec.value.name, tid.value); close(); }
const bar = (v) => (v >= 70 ? 'green' : v >= 50 ? 'blue' : 'amber');

// ---- Learner profile and classes
const tidLearners = computed(() => (tid.value ? learnersOf(tid.value) : []));
const freeClasses = computed(() => (lRec.value ? myClasses.value.filter((c) => !enrolled(lRec.value).includes(c.name)) : []));
function createLearner() { const x = u.value; const rec = { id: 'l' + Date.now(), tid: tid.value, name: x.name, klass: '', extra: [], grade: '', streak: 0, pct: 0, accuracy: 0, last: 'Not yet', status: 'On track', guardian: '' }; (tid.value === 'tn1' ? learners : extraLearners).push(rec); x.learnerId = rec.id; record('Created a learner profile', x.name, P, () => { const arr = tid.value === 'tn1' ? learners : extraLearners; const i = arr.indexOf(rec); if (i > -1) arr.splice(i, 1); x.learnerId = undefined; }); toast('Learner profile created'); }
function addToClass() { enrol(lRec.value, f.value.cls, { primary: f.value.primary, tid: tid.value }); close(); }
const klass = (n) => classesOf(tid.value).find((c) => c.name === n);

// ---- Guardian children
const linkable = computed(() => tidLearners.value.filter((l) => l.guardian !== u.value.name));
function linkChild() { const l = tidLearners.value.find((x) => x.id === f.value.child); const was = l.guardian; l.guardian = u.value.name; record('Linked a child to a guardian', `${l.name} to ${u.value.name}`, P, () => { l.guardian = was; }); toast(`${l.name} linked`); close(); }
function unlinkChild(l) { const was = l.guardian; l.guardian = ''; record('Unlinked a child from a guardian', `${l.name} from ${u.value.name}`, P, () => { l.guardian = was; }); toast(`${l.name} unlinked`); }

// ---- Delete
function deleteUser() { const x = u.value; const i0 = users.indexOf(x); users.splice(i0, 1); record('Deleted a user', x.email, P, () => users.splice(Math.min(i0, users.length), 0, x)); toast(`${x.name} deleted. You can revert this from the audit log.`); router.push('/admin/users'); }
</script>
<template>
  <div>
    <PageHeader :title="u.name" :sub="`${u.role} · ${u.email}`" back="/admin/users">
      <template #actions><Pill :tone="tone[u.status]" dot>{{ u.status }}</Pill><Pill v-if="unitScore !== null" :tone="tierTone(unitScore)">{{ tier(unitScore) }}</Pill><Btn variant="light" :icon="Eye" @click="open('access', { reason: '' })">View as</Btn><Btn variant="light" :icon="Mail" @click="open('message', { subject: '', body: '' })">Message</Btn><Btn v-if="u.status === 'Invited'" variant="light" :icon="Mail" @click="resend">Resend invitation</Btn><Btn v-if="u.status === 'Locked'" variant="dark" :icon="Unlock" @click="setStatus('Active', 'Unlock')">Unlock</Btn><Btn v-else-if="u.status === 'Active'" variant="danger" :icon="Lock" @click="setStatus('Locked', 'Lock')">Lock account</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8"><Tabs v-model="tab" :items="tabs" /></div>

    <!-- OVERVIEW -->
    <div v-if="tab === 'overview'" class="mt-4 grid gap-4 px-5 sm:px-8 md:grid-cols-2 xl:grid-cols-4">
      <template v-if="isTeacher && tm?.rated"><Stat title="Performance score" :value="tm.score" :sub="`Rank ${tRank} of ${teacherBoard.length}`" :icon="Award" :tone="tm.score >= 70 ? 'green' : tm.score >= 50 ? 'blue' : 'red'" /><Stat title="Average progress" :value="tm.progress" sub="%" :icon="TrendingUp" tone="blue"><Progress class="w-24" :value="tm.progress" tone="blue" /></Stat><Stat title="Active this week" :value="tm.active" sub="%" :icon="Flame" tone="peach" /><Stat title="Learners taught" :value="tm.learners" :sub="`in ${tm.classes} class${tm.classes === 1 ? '' : 'es'}`" :icon="Users" tone="violet" /></template>
      <template v-else-if="isLearner && lRec"><Stat title="Performance score" :value="lScore" sub="of 100" :icon="Award" :tone="lScore >= 70 ? 'green' : lScore >= 50 ? 'blue' : 'red'" /><Stat title="Progress" :value="lRec.pct" sub="%" :icon="TrendingUp" tone="blue"><Progress class="w-24" :value="lRec.pct" tone="blue" /></Stat><Stat title="Accuracy" :value="lRec.accuracy" sub="%" :icon="Target" tone="green" /><Stat title="Streak" :value="lRec.streak" sub="days" :icon="Flame" tone="peach" /></template>
      <template v-else-if="isGuardian"><Stat title="Children" :value="children.length" :icon="Users" tone="violet" /><Stat title="Average child progress" :value="children.length ? Math.round(children.reduce((n, c) => n + c.pct, 0) / children.length) : 0" sub="%" :icon="TrendingUp" tone="blue" /></template>
      <Card v-else-if="(isTeacher || isLearner)" class="col-span-full" title="No profile yet" :icon="GraduationCap" tone="amber"><p class="text-[14px] text-mute">{{ isTeacher ? 'This person has no teaching profile, so they have no classes or performance data.' : 'This person has no learner profile, so they have no classes or progress yet.' }}</p><div class="mt-3"><Btn variant="dark" size="sm" :disabled="!tid" @click="isTeacher ? createTeacher() : createLearner()">{{ isTeacher ? 'Create teaching profile' : 'Create learner profile' }}</Btn><span v-if="!tid" class="ml-3 text-[13px] text-mute">Add them to a tenant first.</span></div></Card>
      <Card class="md:col-span-2" title="Tenants" :icon="Building2" tone="sky"><ul v-if="myTenants.length" class="space-y-2.5"><li v-for="t in myTenants" :key="t.id"><RouterLink :to="`/admin/tenants/${t.id}`" class="row-card !p-3"><span class="min-w-0 flex-1 truncate text-[14.5px] font-medium">{{ t.name }}</span><Pill :tone="tierTone(tenantMetrics(t).score)">{{ tenantMetrics(t).score }}</Pill><Pill :tone="{ Active: 'ok', Trial: 'blue', 'Past due': 'bad', Suspended: 'ink' }[t.status]" dot>{{ t.status }}</Pill></RouterLink></li></ul><p v-else class="text-[14px] text-mute">Not in any tenant.</p></Card>
      <Card class="md:col-span-2" title="Account" :icon="Mail" tone="peach"><dl class="space-y-3 text-[14px]"><div class="flex justify-between"><dt class="text-mute">Role</dt><dd>{{ u.role }}</dd></div><div class="flex justify-between gap-4"><dt class="text-mute">Spaces</dt><dd class="text-right">{{ u.tenants }}</dd></div><div class="flex justify-between"><dt class="text-mute">Last sign-in</dt><dd>{{ u.last }}</dd></div></dl></Card>
    </div>

    <!-- CLASSES: teacher -->
    <div v-else-if="tab === 'classes' && isTeacher" class="mt-4 grid gap-4 px-5 sm:px-8">
      <Card title="Classes they lead" :icon="GraduationCap" tone="violet"><template #action><Btn size="sm" variant="dark" :icon="Plus" :disabled="!tRec || !assignable.length" @click="open('assign', { cls: assignable[0]?.name, role: 'Lead' })">Assign a class</Btn></template>
        <div v-if="tm?.led.length" class="overflow-x-auto"><table class="tbl"><thead><tr><th>Class</th><th>Learners</th><th>Progress</th><th>Active</th><th>Accuracy</th><th>Score</th><th /></tr></thead><tbody><tr v-for="c in tm.led" :key="c.id"><td><p class="font-medium">{{ c.name }}</p><p class="text-[12.5px] text-mute">{{ c.level }}</p></td><td>{{ c.learners }}</td><td class="w-[170px]"><div class="flex items-center gap-2"><Progress :value="classMetrics(c).progress" :tone="bar(classMetrics(c).progress)" /><span class="w-9 text-[12.5px] text-mute">{{ classMetrics(c).progress }}%</span></div></td><td>{{ classMetrics(c).active }}%</td><td>{{ classMetrics(c).accuracy }}%</td><td><Pill :tone="tierTone(classMetrics(c).score)">{{ classMetrics(c).score }}</Pill></td><td class="text-right"><Btn variant="ghost" size="sm" class="!text-bad" @click="removeLead(c, tid)">Unassign</Btn></td></tr></tbody></table></div>
        <p v-else class="text-[14px] text-mute">{{ tRec ? 'No classes assigned yet.' : 'Create a teaching profile first (see Overview).' }}</p></Card>
      <Card v-if="tm?.coClasses.length" title="Classes they co-teach" :icon="GraduationCap" tone="sky"><ul class="space-y-3"><li v-for="c in tm.coClasses" :key="c.id" class="flex flex-wrap items-center justify-between gap-3 text-[14px]"><span class="font-medium">{{ c.name }}</span><span class="text-mute">Led by {{ c.teacher }} · {{ classMetrics(c).progress }}% progress</span><Btn variant="ghost" size="sm" class="!text-bad" @click="removeCo(c, tRec.name, tid)">Remove</Btn></li></ul></Card>
    </div>

    <!-- CLASSES: learner -->
    <div v-else-if="tab === 'classes' && isLearner" class="mt-4 px-5 sm:px-8"><Card title="Classes" :icon="GraduationCap" tone="violet"><template #action><Btn size="sm" variant="dark" :icon="Plus" :disabled="!lRec || !freeClasses.length" @click="open('enrol', { cls: freeClasses[0]?.name, primary: false })">Add to a class</Btn></template>
      <ul v-if="lRec && enrolled(lRec).length" class="grid gap-3 md:grid-cols-2"><li v-for="n in enrolled(lRec)" :key="n" class="flex flex-wrap items-center gap-3 rounded-2xl border border-line p-3.5"><div class="min-w-0 flex-1"><p class="text-[14.5px] font-medium">{{ n }}</p><p v-if="klass(n)" class="text-[12.5px] text-mute">{{ klass(n).teacher }} · {{ classMetrics(klass(n)).progress }}% progress</p></div><Pill v-if="n === lRec.klass" tone="blue">Main class</Pill><Btn v-else variant="ghost" size="sm" @click="makePrimary(lRec, n, tid)">Make main</Btn><Btn variant="ghost" size="sm" class="!text-bad" @click="unenrol(lRec, n, tid)">Remove</Btn></li></ul>
      <p v-else class="text-[14px] text-mute">{{ lRec ? 'Not in any class yet.' : 'Create a learner profile first (see Overview).' }}</p></Card></div>

    <!-- CHILDREN: guardian -->
    <div v-else-if="tab === 'children'" class="mt-4 px-5 sm:px-8"><Card title="Linked children" :icon="Users" tone="violet"><template #action><Btn size="sm" variant="dark" :icon="Plus" :disabled="!linkable.length" @click="open('link', { child: linkable[0]?.id })">Link a child</Btn></template>
      <div v-if="children.length" class="overflow-x-auto"><table class="tbl"><thead><tr><th>Child</th><th>Class</th><th>Progress</th><th>Streak</th><th /></tr></thead><tbody><tr v-for="c in children" :key="c.id"><td class="font-medium">{{ c.name }}</td><td class="text-mute">{{ c.klass || '—' }}</td><td class="w-[170px]"><div class="flex items-center gap-2"><Progress :value="c.pct" :tone="bar(c.pct)" /><span class="w-9 text-[12.5px] text-mute">{{ c.pct }}%</span></div></td><td>{{ c.streak }} d</td><td class="text-right"><Btn variant="ghost" size="sm" class="!text-bad" @click="unlinkChild(c)">Unlink</Btn></td></tr></tbody></table></div>
      <p v-else class="text-[14px] text-mute">No children linked.</p></Card></div>

    <!-- ACCESS -->
    <div v-else-if="tab === 'access'" class="mt-4 grid gap-4 px-5 sm:px-8 lg:grid-cols-2">
      <Card title="Profile" :icon="Pencil" tone="violet"><dl class="space-y-3 text-[14px]"><div class="flex justify-between"><dt class="text-mute">Name</dt><dd>{{ u.name }}</dd></div><div class="flex justify-between"><dt class="text-mute">Email</dt><dd>{{ u.email }}</dd></div><div class="flex justify-between"><dt class="text-mute">Role</dt><dd>{{ u.role }}</dd></div></dl><div class="mt-4"><Btn variant="light" :icon="Pencil" @click="open('edit', { name: u.name, email: u.email, role: u.role })">Edit profile</Btn></div></Card>
      <Card title="Security" :icon="ShieldCheck" tone="green"><div class="space-y-4"><div class="flex items-center justify-between gap-4"><div><p class="text-[14.5px]">Require two-step verification</p><p class="text-[12.5px] text-mute">Asked at their next sign-in.</p></div><Toggle :model-value="!!u.mfaRequired" label="Require two-step" @update:model-value="setMfa" /></div><div class="flex flex-wrap gap-2"><Btn variant="light" size="sm" :icon="KeyRound" @click="resetPassword">Send password reset</Btn><Btn variant="light" size="sm" :icon="LogOut" :disabled="u.status !== 'Active'" @click="endSessions">End all sessions</Btn></div></div></Card>
      <Card class="lg:col-span-2" title="Tenant access" :icon="Building2" tone="sky"><template #action><Btn size="sm" variant="dark" :icon="Plus" :disabled="!freeSpaces.length" @click="open('space', { space: freeSpaces[0] })">Add to a tenant</Btn></template>
        <ul v-if="spaces.length" class="space-y-2.5"><li v-for="n in spaces" :key="n" class="flex items-center gap-3 rounded-2xl border border-line p-3.5"><span class="min-w-0 flex-1 text-[14.5px] font-medium">{{ n }}</span><Pill tone="ink">{{ u.role }}</Pill><Btn variant="ghost" size="sm" class="!text-bad" @click="removeSpace(n)">Remove</Btn></li></ul><p v-else class="text-[14px] text-mute">Not in any tenant.</p></Card>
      <Card title="Internal notes" :icon="StickyNote" tone="amber"><textarea v-model="note" class="input" rows="3" placeholder="Add a note for the team" /><div class="mt-3"><Btn size="sm" variant="light" :disabled="!note.trim()" @click="addNote">Save note</Btn></div><ul v-if="u.notes?.length" class="mt-4 space-y-2"><li v-for="(n, i) in u.notes" :key="i" class="rounded-2xl border border-line p-3 text-[13.5px]">{{ n.text }}<span class="mt-1 block text-[12px] text-mute">{{ n.when }}</span></li></ul></Card>
      <Card title="Danger zone" :icon="Trash2" tone="red"><p class="text-[14px] text-mute">Deleting removes this account. Their records (classes, progress) are kept. You can revert it from the audit log.</p><div class="mt-4"><Btn variant="danger" :icon="Trash2" @click="open('delete')">Delete user</Btn></div></Card>
    </div>

    <!-- ACTIVITY -->
    <div v-else class="mt-4 px-5 sm:px-8"><Card title="Recent events" :icon="History" tone="peach"><ul v-if="events.length" class="space-y-3 text-[14px]"><li v-for="a in events" :key="a.id" class="flex items-center justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0"><span>{{ a.action }} <span class="text-mute">{{ a.target }}</span></span><span class="shrink-0 text-[12.5px] text-soft">{{ a.when }}</span></li></ul><p v-else class="text-[14px] text-mute">No recorded events for this person.</p></Card></div>

    <!-- MODALS -->
    <Modal v-if="m === 'access'" title="Support access" sub="Read only. Time limited. Visible to the school." @close="close"><Field label="Reason or ticket"><input v-model="f.reason" class="input" placeholder="Ticket TK-2041" autofocus></Field><template #footer><Btn variant="light" @click="close">Cancel</Btn><Btn :disabled="!f.reason" @click="viewAs">Start access</Btn></template></Modal>
    <Modal v-if="m === 'message'" title="Message this user" :sub="u.email" @close="close"><div class="space-y-4"><Field label="Subject"><input v-model="f.subject" class="input"></Field><Field label="Message"><textarea v-model="f.body" class="input" rows="4" /></Field></div><template #footer><Btn variant="light" @click="close">Cancel</Btn><Btn :disabled="!f.subject.trim() || !f.body.trim()" @click="sendMsg">Send</Btn></template></Modal>
    <Modal v-if="m === 'edit'" title="Edit profile" @close="close"><div class="space-y-4"><Field label="Name"><input v-model="f.name" class="input"></Field><Field label="Email"><input v-model="f.email" type="email" class="input"><p v-if="dupe" class="mt-1 text-[12.5px] text-bad">Another user has this email.</p></Field><Field label="Role"><select v-model="f.role" class="input"><option>School admin</option><option>Teacher</option><option>Guardian</option><option>Learner</option><option>Waitlist</option></select></Field></div><template #footer><Btn variant="light" @click="close">Cancel</Btn><Btn :disabled="!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email) || dupe" @click="saveProfile">Save</Btn></template></Modal>
    <Modal v-if="m === 'space'" title="Add to a tenant" :sub="u.name" @close="close"><Field label="Tenant"><select v-model="f.space" class="input"><option v-for="n in freeSpaces" :key="n">{{ n }}</option></select></Field><template #footer><Btn variant="light" @click="close">Cancel</Btn><Btn @click="addSpace">Add</Btn></template></Modal>
    <Modal v-if="m === 'assign'" title="Assign a class" :sub="u.name" @close="close"><div class="space-y-4"><Field label="Class"><select v-model="f.cls" class="input"><option v-for="c in assignable" :key="c.id" :value="c.name">{{ c.name }} (now {{ c.teacher }})</option></select></Field><Field label="Role"><div class="flex gap-2"><button v-for="r in ['Lead', 'Co-teacher']" :key="r" class="flex-1 rounded-full border py-2.5 text-[14px] transition" :class="f.role === r ? 'border-ink-deep bg-ink-deep text-white' : 'border-line hover:bg-wash'" @click="f.role = r">{{ r }}</button></div></Field><p v-if="f.role === 'Lead' && picked && picked.teacher !== 'Unassigned'" class="rounded-2xl bg-wash p-3.5 text-[13px] text-mute">{{ picked.teacher }} will stop leading {{ picked.name }}.</p></div><template #footer><Btn variant="light" @click="close">Cancel</Btn><Btn :disabled="!f.cls" @click="assignClass">{{ f.role === 'Lead' ? 'Make lead teacher' : 'Add as co-teacher' }}</Btn></template></Modal>
    <Modal v-if="m === 'enrol'" title="Add to a class" :sub="u.name" @close="close"><div class="space-y-4"><Field label="Class"><select v-model="f.cls" class="input"><option v-for="c in freeClasses" :key="c.id" :value="c.name">{{ c.name }} ({{ c.teacher }})</option></select></Field><label class="flex items-center gap-2.5 text-[14px]"><input v-model="f.primary" type="checkbox" class="h-4 w-4 accent-[#2557e8]">Make this their main class</label></div><template #footer><Btn variant="light" @click="close">Cancel</Btn><Btn :disabled="!f.cls" @click="addToClass">Add to class</Btn></template></Modal>
    <Modal v-if="m === 'link'" title="Link a child" :sub="u.name" @close="close"><Field label="Learner"><select v-model="f.child" class="input"><option v-for="l in linkable" :key="l.id" :value="l.id">{{ l.name }}{{ l.guardian ? ` (now ${l.guardian})` : '' }}</option></select></Field><template #footer><Btn variant="light" @click="close">Cancel</Btn><Btn :disabled="!f.child" @click="linkChild">Link</Btn></template></Modal>
    <Modal v-if="m === 'delete'" :title="`Delete ${u.name}?`" @close="close"><p class="text-[14px] text-mute">They can no longer sign in. This can be reverted from the audit log.</p><template #footer><Btn variant="light" @click="close">Cancel</Btn><Btn variant="danger" @click="deleteUser">Delete user</Btn></template></Modal>
  </div>
</template>
