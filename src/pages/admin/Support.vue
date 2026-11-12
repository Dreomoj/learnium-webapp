<script setup>
import { ref } from 'vue';
import { LifeBuoy, Send, Eye } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import IconChip from '@/components/IconChip.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { supportTickets } from '@/data/mock';
import { toast } from '@/store/toast';
import { record } from '@/store/actions';
const sel = ref(null); const draft = ref(''); const access = ref(null); const reason = ref('');
const msgs = ref({});
function open(t) { sel.value = t; msgs.value[t.id] ||= [{ me: false, t: `Hello, ${t.subject.toLowerCase()}. Can you help?` }]; }
function send() { msgs.value[sel.value.id].push({ me: true, t: draft.value }); draft.value = ''; sel.value.state = 'Waiting'; toast('Reply sent'); }
function resolve() { supportTickets.splice(supportTickets.indexOf(sel.value), 1); record('Resolved a ticket', sel.value.subject, 'Platform'); toast('Ticket resolved'); sel.value = null; }
function startAccess() { record('Started support access', access.value.tenant, access.value.tenant); toast(`Read-only access to ${access.value.tenant} for 30 minutes`); access.value = null; reason.value = ''; }
</script>
<template>
  <div>
    <PageHeader title="Support" sub="Tickets raised inside the app arrive with the school, role and page." />
    <div class="space-y-3 px-5 sm:px-8"><div v-for="t in supportTickets" :key="t.id" class="card flex flex-wrap items-center gap-4 p-4 sm:p-5"><IconChip :icon="LifeBuoy" tone="sky" :size="46" /><div class="min-w-[200px] flex-1"><p class="text-[15.5px] font-medium">{{ t.subject }}</p><p class="text-[13.5px] text-mute">{{ t.tenant }} · {{ t.role }} · {{ t.when }}</p></div><Pill :tone="t.state === 'Open' ? 'warn' : 'blue'" dot>{{ t.state }}</Pill><Btn variant="light" size="sm" :icon="Eye" @click="access = t">View as</Btn><Btn variant="dark" size="sm" @click="open(t)">Reply</Btn></div>
      <p v-if="!supportTickets.length" class="py-16 text-center text-[14px] text-mute">No open tickets.</p></div>
    <Modal v-if="sel" :title="sel.subject" :sub="`${sel.tenant} · ${sel.role}`" @close="sel = null" width="540px">
      <div class="space-y-3"><div v-for="(m, i) in msgs[sel.id]" :key="i" class="flex" :class="m.me && 'justify-end'"><p class="max-w-[85%] rounded-[20px] px-4 py-2.5 text-[14px]" :class="m.me ? 'rounded-br-md bg-action text-white' : 'rounded-bl-md bg-wash'">{{ m.t }}</p></div></div>
      <form class="mt-4 flex gap-2" @submit.prevent="draft.trim() && send()"><input v-model="draft" class="input" placeholder="Write a reply" aria-label="Reply" autofocus /><button class="icon-btn h-11 w-11 shrink-0 border-0 bg-action text-white" aria-label="Send"><Send :size="16" /></button></form>
      <template #footer><Btn variant="light" @click="resolve">Mark resolved</Btn><Btn @click="sel = null">Close</Btn></template>
    </Modal>
    <Modal v-if="access" title="Support access" :sub="`${access.tenant}. Read only, 30 minutes, visible to the school.`" @close="access = null">
      <Field label="Reason or ticket"><input v-model="reason" class="input" :placeholder="`Ticket ${access.id.toUpperCase()}`" autofocus /></Field>
      <template #footer><Btn variant="light" @click="access = null">Cancel</Btn><Btn :disabled="!reason" @click="startAccess">Start access</Btn></template>
    </Modal>
  </div>
</template>
