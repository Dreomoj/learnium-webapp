<script setup>
import { snap } from '@/store/actions';
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { LogOut, Trash2, ShieldCheck, Pause, Play, KeyRound, History } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Field from '@/components/Field.vue';
import Modal from '@/components/Modal.vue';
import { staff, audit } from '@/data/mock';
import { record } from '@/store/actions';
import { toast } from '@/store/toast';
const route = useRoute(); const router = useRouter();
const s = computed(() => staff.find((x) => x.id === route.params.id) || staff[0]);
const form = ref({ name: s.value.name, email: s.value.email, role: s.value.role });
const dirty = computed(() => ['name', 'email', 'role'].some((k) => form.value[k] !== s.value[k]));
const valid = computed(() => form.value.name.trim() && /^\S+@\S+\.\S+$/.test(form.value.email));
const dupe = computed(() => staff.some((x) => x.id !== s.value.id && x.email.toLowerCase() === form.value.email.trim().toLowerCase()));
function save() { const was = s.value.role; const undo = snap(s.value, 'name', 'email', 'role'); Object.assign(s.value, { name: form.value.name.trim(), email: form.value.email.trim(), role: form.value.role }); record('Edited a staff member', `${s.value.name}${was !== s.value.role ? `: ${was} to ${s.value.role}` : ''}`, 'Platform', () => { undo(); reset(); }); toast('Staff details saved'); }
function reset() { form.value = { name: s.value.name, email: s.value.email, role: s.value.role }; }
const perms = [['View tenants and users', ['Super admin', 'Support', 'Content reviewer']], ['Suspend tenants and lock users', ['Super admin', 'Support']], ['Start read-only support access', ['Super admin', 'Support']], ['Edit plans and invoices', ['Super admin']], ['Approve content', ['Super admin', 'Content reviewer']], ['Manage staff', ['Super admin']]];
const events = computed(() => audit.filter((a) => a.who === s.value.name).slice(0, 5));
const status = computed(() => s.value.suspended ? 'Suspended' : s.value.last === 'Invited' ? 'Invited' : 'Active');
function toggleSuspend() { const x = s.value; const was = !!x.suspended; x.suspended = !x.suspended; record(x.suspended ? 'Suspended a staff member' : 'Reactivated a staff member', x.name, 'Platform', () => { x.suspended = was; }); toast(`${s.value.name} ${s.value.suspended ? 'suspended' : 'reactivated'}`); }
function endSessions() { record('Ended staff sessions', s.value.name, 'Platform'); toast(`${s.value.name} was signed out everywhere`); }
function resetMfa() { const x = s.value; const was = x.mfa; x.mfa = false; record('Reset two-step verification', x.name, 'Platform', () => { x.mfa = was; }); toast('They must set up two-step again at next sign-in'); }
const confirm = ref(false);
function remove() { const x = s.value; const i0 = staff.indexOf(x); staff.splice(i0, 1); record('Removed a staff member', x.name, 'Platform', () => staff.splice(i0, 0, x)); toast(`${s.value.name} removed`); router.push('/admin/staff'); }
</script>
<template>
  <div>
    <PageHeader :title="s.name" :sub="`${s.role} · ${s.email}`" back="/admin/staff">
      <template #actions><Pill :tone="{ Active: 'ok', Invited: 'blue', Suspended: 'ink' }[status]" dot>{{ status }}</Pill><Btn variant="light" :icon="LogOut" @click="endSessions">End sessions</Btn><Btn v-if="!s.suspended" variant="light" :icon="Pause" @click="toggleSuspend">Suspend</Btn><Btn v-else variant="dark" :icon="Play" @click="toggleSuspend">Reactivate</Btn><Btn variant="danger" :icon="Trash2" @click="confirm = true">Remove</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 lg:grid-cols-3">
      <Card class="lg:col-span-2" title="Edit details" :icon="ShieldCheck" tone="violet">
        <div class="space-y-4"><div class="grid gap-3 sm:grid-cols-2"><Field label="Name"><input v-model="form.name" class="input"></Field><Field label="Work email"><input v-model="form.email" type="email" class="input"><p v-if="dupe" class="mt-1 text-[12.5px] text-bad">Another staff member uses this email.</p></Field></div><Field label="Role"><select v-model="form.role" class="input sm:max-w-[260px]"><option>Super admin</option><option>Support</option><option>Content reviewer</option></select></Field></div>
        <div class="mt-5 flex gap-2"><Btn :disabled="!dirty || !valid || dupe" @click="save">Save changes</Btn><Btn variant="light" :disabled="!dirty" @click="reset">Discard</Btn></div>
      </Card>
      <Card title="Two-step verification" :icon="KeyRound" tone="green"><Pill :tone="s.mfa ? 'ok' : 'warn'" dot>{{ s.mfa ? 'On' : 'Required at next sign-in' }}</Pill><p class="mt-3 text-[13.5px] text-mute">Last active: {{ s.last }}.</p><div class="mt-4"><Btn size="sm" variant="light" :disabled="!s.mfa" @click="resetMfa">Reset two-step</Btn></div></Card>
      <Card class="lg:col-span-2" title="What this role can do" :icon="ShieldCheck" tone="sky"><ul class="space-y-2.5 text-[14px]"><li v-for="p in perms" :key="p[0]" class="flex items-center justify-between gap-3 border-b border-line pb-2.5 last:border-0 last:pb-0"><span>{{ p[0] }}</span><Pill :tone="p[1].includes(form.role) ? 'ok' : 'ink'">{{ p[1].includes(form.role) ? 'Allowed' : 'No access' }}</Pill></li></ul></Card>
      <Card title="Recent actions" :icon="History" tone="peach"><ul v-if="events.length" class="space-y-3 text-[14px]"><li v-for="a in events" :key="a.id"><p>{{ a.action }}</p><p class="text-[12.5px] text-mute">{{ a.target }} · {{ a.when }}</p></li></ul><p v-else class="text-[14px] text-mute">Nothing recorded yet.</p></Card>
    </div>
    <Modal v-if="confirm" :title="`Remove ${s.name}?`" @close="confirm = false"><p class="text-[14px] text-mute">They lose all access straight away and are signed out everywhere.</p><template #footer><Btn variant="light" @click="confirm = false">Cancel</Btn><Btn variant="danger" @click="remove">Remove</Btn></template></Modal>
  </div>
</template>
