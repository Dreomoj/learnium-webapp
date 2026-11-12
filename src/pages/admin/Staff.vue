<script setup>
import { ref } from 'vue';
import { UserPlus, ShieldCheck } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Avatar from '@/components/Avatar.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { staff } from '@/data/mock';
import { toast } from '@/store/toast';
import { record } from '@/store/actions';
const add = ref(false); const f = ref({ name: '', email: '', role: 'Support' });
function invite() { staff.push({ id: 'sf' + Date.now(), name: f.value.name, email: f.value.email, role: f.value.role, mfa: false, last: 'Invited' }); record('Invited a staff member', f.value.email, 'Platform'); toast(`Invitation sent to ${f.value.email}`); add.value = false; f.value = { name: '', email: '', role: 'Support' }; }
function setRole(s, e) { s.role = e.target.value; record('Changed a staff role', `${s.name} to ${s.role}`, 'Platform'); toast(`${s.name} is now ${s.role}`); }
function endSessions(s) { record('Ended staff sessions', s.name, 'Platform'); toast(`${s.name} was signed out everywhere`); }
function remove(s) { staff.splice(staff.indexOf(s), 1); record('Removed a staff member', s.name, 'Platform'); toast(`${s.name} removed`); }
</script>
<template>
  <div>
    <PageHeader title="Staff" sub="Learnium team access. Two-step verification is required for everyone.">
      <template #actions><Btn variant="dark" :icon="UserPlus" @click="add = true">Add staff</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8"><div class="card overflow-x-auto p-2 sm:p-4"><table class="tbl"><thead><tr><th>Person</th><th>Role</th><th>Two-step</th><th>Last active</th><th /></tr></thead><tbody><tr v-for="s in staff" :key="s.id"><td><div class="flex items-center gap-3"><Avatar :name="s.name" :size="36" /><div><p class="font-medium">{{ s.name }}</p><p class="text-[12.5px] text-mute">{{ s.email }}</p></div></div></td><td><select class="input h-9 w-[180px] text-[13px]" :value="s.role" @change="setRole(s, $event)"><option>Super admin</option><option>Support</option><option>Content reviewer</option></select></td><td><Pill :tone="s.mfa ? 'ok' : 'warn'" dot><ShieldCheck :size="11" />{{ s.mfa ? 'On' : 'Required at first sign-in' }}</Pill></td><td class="text-mute">{{ s.last }}</td><td class="text-right"><Btn variant="ghost" size="sm" @click="endSessions(s)">End sessions</Btn><Btn variant="ghost" size="sm" class="!text-bad" @click="remove(s)">Remove</Btn></td></tr></tbody></table></div></div>
    <Modal v-if="add" title="Add a staff member" sub="They get an email invitation and must set up two-step verification." @close="add = false">
      <div class="space-y-4"><Field label="Name"><input v-model="f.name" class="input" autofocus /></Field><Field label="Work email"><input v-model="f.email" type="email" class="input" placeholder="name@learniumai.com" /></Field><Field label="Role"><select v-model="f.role" class="input"><option>Super admin</option><option>Support</option><option>Content reviewer</option></select></Field></div>
      <template #footer><Btn variant="light" @click="add = false">Cancel</Btn><Btn :disabled="!f.name || !/^\S+@\S+\.\S+$/.test(f.email)" @click="invite">Send invitation</Btn></template>
    </Modal>
  </div>
</template>
