<script setup>
import { snap } from '@/store/actions';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { UserPlus, Upload, Mail, Download, FileUp } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import SearchInput from '@/components/SearchInput.vue';
import Avatar from '@/components/Avatar.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { learners, teachers, invitations, classes } from '@/data/mock';
import { record, download } from '@/store/actions';
import { moveTo, enrol } from '@/store/assign';
import { teacherMetrics, tierTone, tierShort } from '@/store/performance';
import { toast } from '@/store/toast';
const router = useRouter(); const tab = ref('learners'); const q = ref(''); const invite = ref(false); const csv = ref(false); const step = ref(1);
const role = ref('Teacher'); const email = ref(''); const iclass = ref(classes[0].name);
const rows = ref(preview0());
function preview0() { return [{ n: 'Halima Yusuf', c: 'JSS 1 Green', g: 'yusuf.bala@gmail.com', ok: true }, { n: 'Tobi Adeyemi', c: 'JSS 2 Blue', g: 'femi.a@gmail.com', ok: true }, { n: 'Chika Obi', c: 'JSS 9 Red', g: 'not-an-email', ok: false }]; }
const fileName = ref('');
function pickCsv(e) { const f = e.target.files[0]; if (!f) return; fileName.value = f.name; const rd = new FileReader(); rd.onload = () => { const lines = String(rd.result).split(/\r?\n/).filter(Boolean).slice(1); const parsed = lines.map((l) => { const [n, c, g] = l.split(',').map((x) => x.replace(/^"|"$/g, '').trim()); return { n, c, g, ok: !!n && classes.some((k) => k.name === c) && /^\S+@\S+\.\S+$|^\+?[0-9 ]{8,15}$/.test(g || '') }; }); if (!parsed.length) { toast('That file has no rows', 'bad'); return; } rows.value = parsed; step.value = 2; }; rd.readAsText(f); }
function sample() { rows.value = preview0(); fileName.value = 'sample.csv'; step.value = 2; }
function template() { download('learners-template.csv', 'name,class,guardian\nHalima Yusuf,JSS 1 Green,yusuf.bala@gmail.com\n', 'text/csv'); toast('Template downloaded'); }
function doImport() { const ok = rows.value.filter((r) => r.ok); ok.forEach((r, i) => learners.unshift({ id: 'u' + Date.now() + i, name: r.n, klass: r.c, grade: '', streak: 0, pct: 0, accuracy: 0, last: 'Not yet', status: 'On track', guardian: r.g })); record('Imported learners', `${ok.length} from ${fileName.value}`); toast(`${ok.length} learner${ok.length === 1 ? '' : 's'} imported`); csv.value = false; fileName.value = ''; }
function sendInvites() { const list = email.value.split(/[,\n;]/).map((x) => x.trim()).filter(Boolean); const bad = list.filter((x) => !/^\S+@\S+\.\S+$/.test(x)); if (bad.length) { toast(`Check: ${bad[0]}`, 'bad'); return; } list.forEach((w, i) => invitations.unshift({ id: 'i' + Date.now() + i, who: w, role: role.value, klass: role.value === 'Teacher' ? '—' : iclass.value, sent: 'Just now', expires: 'in 14 days', status: 'Pending' })); record('Invited people', `${list.length} as ${role.value}`); toast(`${list.length} invitation${list.length === 1 ? '' : 's'} sent`); invite.value = false; email.value = ''; tab.value = 'invites'; }
function resend(i) { i.sent = 'Just now'; i.expires = 'in 14 days'; i.status = 'Pending'; record('Resent an invitation', i.who); toast(`Invitation resent to ${i.who}`); }
function revoke(i) { const i0 = invitations.indexOf(i); invitations.splice(i0, 1); record('Revoked an invitation', i.who, undefined, () => invitations.splice(i0, 0, i)); toast('Invitation revoked'); }
function resendTeacher(t) { record('Resent an invitation', t.email); toast(`Invitation resent to ${t.email}`); }
function removeTeacher(t) { const i0 = teachers.indexOf(t); teachers.splice(i0, 1); record('Removed a teacher', t.name, undefined, () => teachers.splice(i0, 0, t)); toast(`${t.name} removed`); }
function moveLearner(l, e) { moveTo(l, e.target.value); }
// Bulk assign
const picked = ref([]); const bulk = ref(false); const bf = ref({ mode: 'add', cls: classes[0].name });
const allPicked = computed(() => L.value.length > 0 && L.value.every((l) => picked.value.includes(l.id)));
function toggleAll() { picked.value = allPicked.value ? [] : L.value.map((l) => l.id); }
function doBulk() { const ls = learners.filter((l) => picked.value.includes(l.id)); ls.forEach((l) => (bf.value.mode === 'add' ? enrol(l, bf.value.cls) : moveTo(l, bf.value.cls))); bulk.value = false; picked.value = []; }
const T = computed(() => [...teachers].sort((a, b) => teacherMetrics(b).score - teacherMetrics(a).score));
const tm = (t) => teacherMetrics(t);
const tabs = [{ key: 'learners', label: 'Learners', count: learners.length }, { key: 'teachers', label: 'Teachers', count: teachers.length }, { key: 'guardians', label: 'Guardians', count: 12 }, { key: 'invites', label: 'Invitations', count: invitations.length }];
const L = computed(() => learners.filter((l) => l.name.toLowerCase().includes(q.value.toLowerCase())));

</script>
<template>
  <div>
    <PageHeader title="People" sub="Teachers, learners and guardians in your school.">
      <template #actions><Btn variant="light" :icon="Upload" @click="csv = true; step = 1">Import CSV</Btn><Btn variant="dark" :icon="UserPlus" @click="invite = true">Invite people</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8">
      <div class="flex flex-wrap items-center justify-between gap-3"><Tabs v-model="tab" :items="tabs" /><div class="w-full sm:w-[280px]"><SearchInput v-model="q" placeholder="Search people" /></div></div>
      <div v-if="tab === 'learners' && picked.length" class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-ink-deep px-5 py-3 text-white"><span class="text-[14px]">{{ picked.length }} selected</span><div class="flex gap-2"><Btn variant="light" size="sm" @click="bf = { mode: 'add', cls: classes[0].name }; bulk = true">Assign to class</Btn><Btn variant="ghost" size="sm" class="!text-white" @click="picked = []">Clear</Btn></div></div>
      <div class="card mt-4 overflow-x-auto p-2 sm:p-4">
        <table v-if="tab === 'learners'" class="tbl"><thead><tr><th class="w-10"><input type="checkbox" class="h-4 w-4 accent-[#2557e8]" :checked="allPicked" aria-label="Select all" @change="toggleAll"></th><th>Learner</th><th>Class</th><th>Guardian</th><th>Last active</th><th>Status</th></tr></thead><tbody><tr v-for="l in L" :key="l.id" class="row-link" tabindex="0" @click="router.push(`/school/people/learners/${l.id}`)" @keydown.enter="router.push(`/school/people/learners/${l.id}`)"><td @click.stop><input v-model="picked" type="checkbox" :value="l.id" class="h-4 w-4 accent-[#2557e8]" :aria-label="`Select ${l.name}`"></td><td><div class="flex items-center gap-3"><Avatar :name="l.name" :size="36" /><span class="font-medium">{{ l.name }}</span></div></td><td @click.stop><div class="flex items-center gap-2"><select class="input h-9 w-[160px] text-[13px]" :value="l.klass" :aria-label="`Class for ${l.name}`" @change="moveLearner(l, $event)"><option v-for="c in classes" :key="c.id">{{ c.name }}</option></select><Pill v-if="l.extra.length" tone="ink" :title="l.extra.join(', ')">+{{ l.extra.length }}</Pill></div></td><td class="text-mute">{{ l.guardian }}</td><td class="text-mute">{{ l.last }}</td><td><Pill :tone="l.status === 'On track' ? 'ok' : 'warn'" dot>{{ l.status }}</Pill></td></tr></tbody></table>
        <table v-else-if="tab === 'teachers'" class="tbl"><thead><tr><th>Teacher</th><th>Email</th><th>Classes</th><th>Avg progress</th><th>Rating</th><th>Last active</th><th>Status</th><th /></tr></thead><tbody><tr v-for="t in T" :key="t.id" class="row-link" tabindex="0" @click="router.push(`/school/people/teachers/${t.id}`)" @keydown.enter="router.push(`/school/people/teachers/${t.id}`)"><td><div class="flex items-center gap-3"><Avatar :name="t.name" :size="36" /><span class="font-medium">{{ t.name }}</span></div></td><td class="text-mute">{{ t.email }}</td><td>{{ t.classes }}</td><td>{{ tm(t).rated ? tm(t).progress + '%' : '—' }}</td><td><Pill v-if="tm(t).rated" :tone="tierTone(tm(t).score)">{{ tierShort(tm(t).score) }} · {{ tm(t).score }}</Pill><span v-else class="text-soft">—</span></td><td class="text-mute">{{ t.last }}</td><td><Pill :tone="t.status === 'Active' ? 'ok' : 'warn'" dot>{{ t.status }}</Pill></td><td class="text-right" @click.stop><Btn v-if="t.status === 'Invited'" variant="light" size="sm" :icon="Mail" @click="resendTeacher(t)">Resend</Btn><Btn variant="ghost" size="sm" class="!text-bad" @click="removeTeacher(t)">Remove</Btn></td></tr></tbody></table>
        <table v-else-if="tab === 'guardians'" class="tbl"><thead><tr><th>Guardian</th><th>Children</th><th>Last sign-in</th><th>Status</th></tr></thead><tbody><tr v-for="l in L.slice(0, 12)" :key="l.id" class="row-link" tabindex="0" @click="router.push(`/school/people/learners/${l.id}`)"><td><div class="flex items-center gap-3"><Avatar :name="l.guardian" :size="36" /><span class="font-medium">{{ l.guardian }}</span></div></td><td>{{ l.name }}</td><td class="text-mute">{{ l.last }}</td><td><Pill tone="ok" dot>Linked</Pill></td></tr></tbody></table>
        <table v-else class="tbl"><thead><tr><th>Invited</th><th>Role</th><th>Class</th><th>Sent</th><th>Expires</th><th>Status</th><th /></tr></thead><tbody><tr v-for="i in invitations" :key="i.id"><td class="font-medium">{{ i.who }}</td><td>{{ i.role }}</td><td class="text-mute">{{ i.klass }}</td><td class="text-mute">{{ i.sent }}</td><td class="text-mute">{{ i.expires }}</td><td><Pill :tone="i.status === 'Expiring' ? 'warn' : 'blue'" dot>{{ i.status }}</Pill></td><td class="text-right"><button class="btn btn-ghost btn-sm" @click="resend(i)">Resend</button><button class="btn btn-ghost btn-sm text-bad" @click="revoke(i)">Revoke</button></td></tr></tbody></table>
      </div>
    </div>
    <Modal v-if="bulk" title="Assign to class" :sub="`${picked.length} learner${picked.length === 1 ? '' : 's'}`" @close="bulk = false"><div class="space-y-4"><div class="flex gap-2"><button v-for="o in [['add', 'Add to class'], ['move', 'Move to class']]" :key="o[0]" class="flex-1 rounded-full border py-2.5 text-[14px] transition" :class="bf.mode === o[0] ? 'border-ink-deep bg-ink-deep text-white' : 'border-line hover:bg-wash'" @click="bf.mode = o[0]">{{ o[1] }}</button></div><Field label="Class"><select v-model="bf.cls" class="input"><option v-for="c in classes" :key="c.id">{{ c.name }}</option></select></Field><p class="rounded-2xl bg-wash p-3.5 text-[13px] text-mute">{{ bf.mode === 'add' ? 'They keep their current classes and join this one too.' : 'This becomes their main class. Their old main class is replaced.' }}</p></div><template #footer><Btn variant="light" @click="bulk = false">Cancel</Btn><Btn @click="doBulk">{{ bf.mode === 'add' ? 'Add' : 'Move' }} {{ picked.length }}</Btn></template></Modal>
    <Modal v-if="invite" title="Invite people" sub="They get a link by email. It expires in 14 days." @close="invite = false">
      <div class="space-y-4"><div class="flex gap-2"><button v-for="r in ['Teacher', 'Guardian', 'Learner']" :key="r" class="flex-1 rounded-full border py-2.5 text-[14px] transition" :class="role === r ? 'border-ink-deep bg-ink-deep text-white' : 'border-line hover:bg-wash'" @click="role = r">{{ r }}</button></div><Field label="Email addresses" hint="Separate several with commas."><textarea v-model="email" class="input" rows="3" placeholder="ibrahim@school.com, aisha@gmail.com" /></Field><Field v-if="role !== 'Teacher'" label="Class"><select v-model="iclass" class="input"><option v-for="c in classes" :key="c.id">{{ c.name }}</option></select></Field></div>
      <template #footer><Btn variant="light" @click="invite = false">Cancel</Btn><Btn :disabled="!email.trim()" @click="sendInvites">Send invitations</Btn></template>
    </Modal>
    <Modal v-if="csv" title="Import learners" :sub="`Step ${step} of 2`" width="620px" @close="csv = false">
      <div v-if="step === 1" class="flex flex-col items-center rounded-[24px] border border-dashed border-line px-6 py-12 text-center"><span class="flex h-14 w-14 items-center justify-center rounded-full bg-tint text-brand"><FileUp :size="24" /></span><p class="mt-4 text-[15px] font-medium">Drop a CSV here</p><p class="mt-1 text-[13px] text-mute">Columns: name, class, guardian email or phone</p><div class="mt-5 flex flex-wrap justify-center gap-2"><label class="btn btn-dark btn-sm cursor-pointer"><Upload :size="14" />Choose a file<input type="file" accept=".csv,text/csv" class="sr-only" @change="pickCsv" /></label><Btn variant="light" size="sm" :icon="Download" @click="template">Get template</Btn><Btn variant="ghost" size="sm" @click="sample">Use sample file</Btn></div></div>
      <div v-else><p class="mb-3 text-[14px] text-mute">{{ rows.filter((r) => r.ok).length }} of {{ rows.length }} rows are ready. Rows marked Fix are skipped.</p><table class="tbl"><thead><tr><th>Name</th><th>Class</th><th>Guardian</th><th /></tr></thead><tbody><tr v-for="p in rows" :key="p.n + p.g"><td>{{ p.n }}</td><td>{{ p.c }}</td><td class="text-mute">{{ p.g }}</td><td><Pill :tone="p.ok ? 'ok' : 'bad'">{{ p.ok ? 'Ready' : 'Fix' }}</Pill></td></tr></tbody></table></div>
      <template #footer><Btn variant="light" @click="csv = false">Cancel</Btn><Btn v-if="step === 2" :disabled="!rows.some((r) => r.ok)" @click="doImport">Import {{ rows.filter((r) => r.ok).length }} learners</Btn></template>
    </Modal>
  </div>
</template>
