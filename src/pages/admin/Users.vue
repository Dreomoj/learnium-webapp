<script setup>
import { record, snap, download, toCsv } from '@/store/actions';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Plus, Download, Lock, Unlock, Mail } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import SearchInput from '@/components/SearchInput.vue';
import Avatar from '@/components/Avatar.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { users, tenants } from '@/data/mock';
import { allTeachers, allLearners, teacherMetrics, learnerScore, tierTone, tierShort } from '@/store/performance';
import { toast } from '@/store/toast';
const router = useRouter(); const q = ref(''); const tab = ref('all'); const fTenant = ref('all'); const fStatus = ref('all'); const sort = ref('name');
const roleKey = (r) => ({ 'School admin': 'admins', Teacher: 'teachers', Guardian: 'guardians', Learner: 'learners' }[r] || 'other');
// Performance score for teachers (by classes led) and learners (progress, accuracy, streak)
const perf = (u) => { if (u.role === 'Teacher') { const t = allTeachers().find((x) => x.email === u.email); const m = t && teacherMetrics(t); return m?.rated ? m.score : null; } if (u.role === 'Learner') { const l = allLearners().find((x) => x.id === u.learnerId); return l ? learnerScore(l) : null; } return null; };
const lastRank = (l) => (l === 'Today' ? 0 : l === 'Yesterday' ? 1 : l === '—' ? 999 : parseInt(l) || 50);
const rows = computed(() => users.filter((u) => (tab.value === 'all' || roleKey(u.role) === tab.value) && (fTenant.value === 'all' || u.tenants.includes(fTenant.value)) && (fStatus.value === 'all' || u.status === fStatus.value) && (u.name + u.email).toLowerCase().includes(q.value.toLowerCase())).sort((a, b) => sort.value === 'top' ? (perf(b) ?? -1) - (perf(a) ?? -1) : sort.value === 'low' ? (perf(a) ?? 999) - (perf(b) ?? 999) : sort.value === 'recent' ? lastRank(a.last) - lastRank(b.last) : a.name.localeCompare(b.name)));
const count = (k) => users.filter((u) => roleKey(u.role) === k).length;
const tabs = computed(() => [{ key: 'all', label: 'All', count: users.length }, { key: 'admins', label: 'School admins', count: count('admins') }, { key: 'teachers', label: 'Teachers', count: count('teachers') }, { key: 'guardians', label: 'Guardians', count: count('guardians') }, { key: 'learners', label: 'Learners', count: count('learners') }]);
const tone = { Active: 'ok', Invited: 'blue', Locked: 'bad' };
const go = (u) => router.push(`/admin/users/${u.id}`);

// Selection and bulk actions
const picked = ref([]);
const allPicked = computed(() => rows.value.length > 0 && rows.value.every((u) => picked.value.includes(u.id)));
const toggleAll = () => { picked.value = allPicked.value ? [] : rows.value.map((u) => u.id); };
const chosen = computed(() => users.filter((u) => picked.value.includes(u.id)));
function bulkLock(lock) { const target = chosen.value.filter((u) => (lock ? u.status === 'Active' : u.status === 'Locked')); if (!target.length) return toast(`No ${lock ? 'active' : 'locked'} users selected`, 'bad'); target.forEach((u) => { const undo = snap(u, 'status'); u.status = lock ? 'Locked' : 'Active'; record(lock ? 'Locked an account' : 'Unlocked an account', u.email, 'Platform', undo); }); toast(`${target.length} user${target.length === 1 ? '' : 's'} ${lock ? 'locked' : 'unlocked'}`); picked.value = []; }
function setLock(u, lock) { const undo = snap(u, 'status'); u.status = lock ? 'Locked' : 'Active'; record(lock ? 'Locked an account' : 'Unlocked an account', u.email, 'Platform', undo); toast(`${u.name} ${lock ? 'locked' : 'unlocked'}`); }
function bulkResend() { const target = chosen.value.filter((u) => u.status === 'Invited'); if (!target.length) return toast('No invited users selected', 'bad'); target.forEach((u) => record('Resent an invitation', u.email, 'Platform')); toast(`Invitation resent to ${target.length} user${target.length === 1 ? '' : 's'}`); picked.value = []; }
function exportCsv(list) { const data = list.map((u) => ({ Name: u.name, Email: u.email, Role: u.role, Spaces: u.tenants, LastSignIn: u.last, Status: u.status, Performance: perf(u) ?? '' })); if (!data.length) return; download('users.csv', toCsv(data), 'text/csv'); record('Exported users', `${data.length} rows`, 'Platform'); toast(`users.csv downloaded (${data.length})`); }

const add = ref(false); const blank = () => ({ name: '', email: '', role: 'Teacher', space: tenants[0]?.name || '' }); const nu = ref(blank());
const emailOk = computed(() => /^\S+@\S+\.\S+$/.test(nu.value.email));
const dupe = computed(() => users.some((u) => u.email.toLowerCase() === nu.value.email.trim().toLowerCase()));
function create() { const u = { id: 'x' + Date.now(), name: nu.value.name.trim(), email: nu.value.email.trim(), tenants: nu.value.role === 'Guardian' ? 'Personal' : nu.value.space, role: nu.value.role, last: '—', status: 'Invited' }; users.unshift(u); record('Created a user', u.email, 'Platform', () => users.splice(users.indexOf(u), 1)); toast(`Invitation sent to ${u.email}`); add.value = false; nu.value = blank(); router.push(`/admin/users/${u.id}`); }
</script>
<template>
  <div>
    <PageHeader title="Users" sub="Find anyone across all tenants, and see who is doing best.">
      <template #actions><Btn variant="light" :icon="Download" @click="exportCsv(rows)">Export CSV</Btn><Btn variant="dark" :icon="Plus" @click="add = true">New user</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8">
      <div class="flex flex-wrap items-center justify-between gap-3"><Tabs v-model="tab" :items="tabs" />
        <div class="flex w-full flex-wrap gap-2 sm:w-auto"><select v-model="fTenant" class="input h-10 w-[170px]" aria-label="Tenant"><option value="all">All tenants</option><option v-for="t in tenants" :key="t.id">{{ t.name }}</option></select><select v-model="fStatus" class="input h-10 w-[130px]" aria-label="Status"><option value="all">Any status</option><option>Active</option><option>Invited</option><option>Locked</option></select><select v-model="sort" class="input h-10 w-[160px]" aria-label="Sort"><option value="name">Sort: name</option><option value="top">Top performers</option><option value="low">Needs support</option><option value="recent">Recently active</option></select><div class="flex-1 sm:w-[220px]"><SearchInput v-model="q" placeholder="Search by name or email" /></div></div></div>
      <div v-if="picked.length" class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-ink-deep px-5 py-3 text-white"><span class="text-[14px]">{{ picked.length }} selected</span><div class="flex flex-wrap gap-2"><Btn variant="light" size="sm" :icon="Lock" @click="bulkLock(true)">Lock</Btn><Btn variant="light" size="sm" :icon="Unlock" @click="bulkLock(false)">Unlock</Btn><Btn variant="light" size="sm" :icon="Mail" @click="bulkResend">Resend invites</Btn><Btn variant="light" size="sm" :icon="Download" @click="exportCsv(chosen)">Export</Btn><Btn variant="ghost" size="sm" class="!text-white" @click="picked = []">Clear</Btn></div></div>
      <div class="card mt-4 overflow-x-auto p-2 sm:p-4"><table class="tbl"><thead><tr><th class="w-10"><input type="checkbox" class="h-4 w-4 accent-[#2557e8]" :checked="allPicked" aria-label="Select all" @change="toggleAll"></th><th>Person</th><th>Spaces</th><th>Role</th><th>Performance</th><th>Last sign-in</th><th>Status</th><th /></tr></thead>
        <tbody><tr v-for="u in rows" :key="u.id" class="row-link" tabindex="0" @click="go(u)" @keydown.enter="go(u)"><td @click.stop><input v-model="picked" type="checkbox" :value="u.id" class="h-4 w-4 accent-[#2557e8]" :aria-label="`Select ${u.name}`"></td><td><div class="flex items-center gap-3"><Avatar :name="u.name" :size="36" /><div><p class="font-medium">{{ u.name }}</p><p class="text-[12.5px] text-mute">{{ u.email }}</p></div></div></td><td class="max-w-[220px] truncate text-mute">{{ u.tenants }}</td><td>{{ u.role }}</td><td><Pill v-if="perf(u) !== null" :tone="tierTone(perf(u))">{{ tierShort(perf(u)) }} · {{ perf(u) }}</Pill><span v-else class="text-soft">—</span></td><td class="text-mute">{{ u.last }}</td><td><Pill :tone="tone[u.status]" dot>{{ u.status }}</Pill></td><td class="text-right" @click.stop><Btn v-if="u.status === 'Invited'" variant="ghost" size="sm" @click="record('Resent an invitation', u.email, 'Platform'); toast(`Invitation resent to ${u.email}`)">Resend</Btn><Btn v-if="u.status === 'Locked'" variant="light" size="sm" @click="setLock(u, false)">Unlock</Btn><Btn v-else-if="u.status === 'Active'" variant="ghost" size="sm" @click="setLock(u, true)">Lock</Btn></td></tr></tbody></table>
        <p v-if="!rows.length" class="py-12 text-center text-[14px] text-mute">No users match.</p></div>
    </div>
    <Modal v-if="add" title="New user" sub="They get an email invitation to set a password." @close="add = false">
      <div class="space-y-4"><Field label="Full name"><input v-model="nu.name" class="input" autofocus /></Field><Field label="Email"><input v-model="nu.email" type="email" class="input" /><p v-if="dupe" class="mt-1 text-[12.5px] text-bad">A user with this email already exists.</p></Field><div class="grid grid-cols-2 gap-3"><Field label="Role"><select v-model="nu.role" class="input"><option>School admin</option><option>Teacher</option><option>Guardian</option><option>Learner</option></select></Field><Field label="Tenant"><select v-model="nu.space" class="input" :disabled="nu.role === 'Guardian'"><option v-for="t in tenants" :key="t.id">{{ t.name }}</option></select></Field></div></div>
      <template #footer><Btn variant="light" @click="add = false">Cancel</Btn><Btn :disabled="!nu.name.trim() || !emailOk || dupe" @click="create">Create and invite</Btn></template>
    </Modal>
  </div>
</template>
