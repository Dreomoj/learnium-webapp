<script setup>
import { computed, ref } from 'vue';
import Modal from './Modal.vue';
import Avatar from './Avatar.vue';
import Pill from './Pill.vue';
import Btn from './Btn.vue';
import Field from './Field.vue';
import { canRevert, revert } from '@/store/actions';
import { toast } from '@/store/toast';
import { users, tenants, staff, learners } from '@/data/mock';
const props = defineProps({ entry: Object, admin: Boolean, ask: Boolean });
const confirming = ref(props.ask); const reason = ref(''); const busy = ref(false);
function doRevert() { const r = revert(props.entry, reason.value.trim()); toast(r.message, r.ok ? undefined : 'bad'); confirming.value = false; reason.value = ''; }
defineEmits(['close']);
// Try to link the target to a real page
const link = computed(() => {
  const t = (props.entry.target || '').toLowerCase();
  const tn = tenants.find((x) => t.includes(x.name.toLowerCase()) || (props.entry.tenant && x.name === props.entry.tenant && props.admin && t.includes('tenant')));
  if (props.admin && tn) return { to: `/admin/tenants/${tn.id}`, label: `Open ${tn.name}` };
  const u = users.find((x) => t.includes(x.email.toLowerCase()) || t.includes(x.name.toLowerCase()));
  if (props.admin && u) return { to: `/admin/users/${u.id}`, label: `Open ${u.name}` };
  const st = staff.find((x) => t.includes(x.name.toLowerCase()) || t.includes(x.email.toLowerCase()));
  if (props.admin && st) return { to: `/admin/staff/${st.id}`, label: `Open ${st.name}` };
  const l = learners.find((x) => t.includes(x.name.toLowerCase()));
  if (!props.admin && l) return { to: `/school/people/learners/${l.id}`, label: `Open ${l.name}` };
  return null;
});
</script>
<template>
  <Modal title="Log entry" :sub="entry.when" side width="440px" @close="$emit('close')">
    <div class="flex items-center gap-3"><Avatar :name="entry.who" :size="44" /><div><p class="text-[15px] font-medium">{{ entry.who }}</p><p class="text-[13px] text-mute">{{ entry.ip }}</p></div></div>
    <dl class="mt-6 space-y-4 text-[14px]"><div><dt class="text-[12.5px] text-mute">Action</dt><dd class="mt-0.5 font-medium">{{ entry.action }}</dd></div><div><dt class="text-[12.5px] text-mute">Target</dt><dd class="mt-0.5">{{ entry.target || 'None' }}</dd></div><div v-if="entry.tenant"><dt class="text-[12.5px] text-mute">Space</dt><dd class="mt-1"><Pill :tone="entry.tenant === 'Platform' ? 'violet' : 'ink'">{{ entry.tenant }}</Pill></dd></div><div><dt class="text-[12.5px] text-mute">Entry id</dt><dd class="mt-0.5 text-soft">{{ entry.id }}</dd></div></dl>
    <RouterLink v-if="link" :to="link.to" class="btn btn-light mt-6 inline-flex" @click="$emit('close')">{{ link.label }}</RouterLink>
    <div v-if="entry.reverted" class="mt-6 rounded-2xl bg-wash p-4 text-[13.5px]"><Pill tone="ink" dot>Reverted</Pill><p class="mt-2 text-mute">By {{ entry.revertedBy }} · {{ entry.revertedWhen }}</p><p v-if="entry.revertReason" class="mt-1">“{{ entry.revertReason }}”</p></div>
    <div v-else-if="canRevert(entry)" class="mt-6">
      <Btn v-if="!confirming" variant="light" @click="confirming = true">Revert this action</Btn>
      <div v-else class="rounded-2xl border border-line p-4"><p class="text-[14px] font-medium">Revert “{{ entry.action }}”?</p><p class="mt-1 text-[13px] text-mute">This puts things back the way they were before. A new entry is added to the log, and the original stays for the record.</p><div class="mt-3"><Field label="Reason (optional)"><input v-model="reason" class="input" placeholder="Done by mistake"></Field></div><div class="mt-3 flex gap-2"><Btn variant="danger" @click="doRevert">Revert</Btn><Btn variant="light" @click="confirming = false">Keep it</Btn></div></div>
    </div>
    <p v-else-if="entry.action.startsWith('Reverted')" class="mt-6 rounded-2xl bg-wash p-3.5 text-[13px] text-mute">This entry records a revert, so it cannot be reverted itself.</p>
    <p v-else class="mt-6 rounded-2xl bg-wash p-3.5 text-[13px] text-mute">This action cannot be reverted, for example because an email was sent or a file was exported.</p>
    <p class="mt-4 text-[12.5px] text-soft">Log entries are append only and cannot be edited or deleted.</p>
  </Modal>
</template>
