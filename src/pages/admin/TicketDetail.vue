<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { Send, Eye, CheckCircle2, RotateCcw, Wrench, StickyNote, History, Building2, Zap, LifeBuoy } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import Card from '@/components/Card.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { supportTickets, tenants, users, staff } from '@/data/mock';
import { session } from '@/store/session';
import { record, snap } from '@/store/actions';
import { toast } from '@/store/toast';
const route = useRoute();
const t = computed(() => supportTickets.find((x) => x.id === route.params.id) || supportTickets[0]);
const tenant = computed(() => tenants.find((x) => x.name === t.value.tenant));
const person = computed(() => users.find((u) => u.email.toLowerCase() === t.value.email.toLowerCase()));
const me = computed(() => session.user.value?.name || 'You');
const tab = ref('thread'); const draft = ref(''); const note = ref('');
const tabs = computed(() => [{ key: 'thread', label: 'Conversation', count: t.value.messages.length }, { key: 'notes', label: 'Internal notes', count: t.value.notes.length || undefined }, { key: 'activity', label: 'Activity', count: t.value.activity.length }]);
const sTone = { Open: 'warn', Waiting: 'blue', Resolved: 'ok' };
const pTone = { Urgent: 'bad', High: 'warn', Medium: 'blue', Low: 'ink' };
const log = (text, undo) => { t.value.activity.unshift({ who: me.value, text, when: 'Just now' }); record(text, `${t.value.subject} (${t.value.tenant})`, 'Platform', undo); };
function send() { t.value.messages.push({ me: true, who: me.value, t: draft.value.trim(), when: 'Just now' }); if (t.value.state === 'Open' || t.value.state === 'Resolved') t.value.state = 'Waiting'; log('Replied to the school'); draft.value = ''; toast('Reply sent'); }
const canned = [['Looking into it', 'Thanks for reporting this. We are looking into it now and will update you shortly.'], ['Need more detail', 'Could you tell us which device and network the learners are using, and what you see on screen? A screenshot helps.'], ['Fixed', 'We have made a fix on our side. Please refresh the page and try again, then let us know if it still happens.']];
function addNote() { t.value.notes.unshift({ who: me.value, text: note.value.trim(), when: 'Just now' }); log('Added an internal note'); note.value = ''; }
function setPriority(e) { const x = t.value; const was = x.priority; x.priority = e.target.value; log(`Set priority to ${x.priority}`, () => { x.priority = was; }); }
function setAssignee(e) { const x = t.value; const was = x.assignee; x.assignee = e.target.value; log(`Assigned to ${x.assignee}`, () => { x.assignee = was; }); toast(`Assigned to ${x.assignee}`); }
// Quick fixes depend on the category
const fixDefs = {
  Billing: [{ k: 'paid', label: 'Mark account as paid', hint: 'Reactivates the school straight away.', run: () => { if (tenant.value) { tenant.value.status = 'Active'; tenant.value.last = 'Today'; } } }, { k: 'grace', label: 'Give a 7 day grace period', hint: 'Keeps learners unblocked while payment is sorted.' }, { k: 'link', label: 'Send a new payment link', hint: 'Emails the school admin a secure payment link.' }],
  'Live class': [{ k: 'check', label: 'Run a connection check', hint: 'Tests the real-time video service for this school.' }, { k: 'reset', label: 'Reset the live room', hint: 'Closes and recreates the room. Learners rejoin.' }, { k: 'lowband', label: 'Turn on low-bandwidth mode', hint: 'Captions and audio first, video when possible.' }],
  Import: [{ k: 'tpl', label: 'Send the CSV template', hint: 'Emails the template and a short guide.' }, { k: 'import', label: 'Import their file for them', hint: 'Opens support access so you can import it.' }],
  Account: [{ k: 'unlock', label: 'Unlock the account', hint: 'Clears the lockout.', run: () => { if (person.value) person.value.status = 'Active'; } }, { k: 'reset', label: 'Send a password reset link', hint: 'Valid for 30 minutes.' }, { k: 'invite', label: 'Resend the invitation', hint: 'Sends the original invitation again.' }],
};
const fixes = computed(() => fixDefs[t.value.category] || []);
const applied = (f) => t.value.fixes.includes(f.label);
function runFix(f) { const x = t.value; const tn = tenant.value, pe = person.value; const u1 = tn ? snap(tn, 'status', 'last') : () => {}; const u2 = pe ? snap(pe, 'status') : () => {}; f.run?.(); x.fixes.push(f.label); log(`Applied fix: ${f.label}`, () => { u1(); u2(); const i = x.fixes.indexOf(f.label); if (i > -1) x.fixes.splice(i, 1); }); toast(`${f.label}: done`); }
// view as
const access = ref(false); const reason = ref('');
function startAccess() { log('Started read-only support access (30 min)'); toast(`Read-only access to ${t.value.tenant} for 30 minutes`); access.value = false; reason.value = ''; }
// resolve
const resolveOpen = ref(false); const resolution = ref('');
function resolve() { const x = t.value; const undo = snap(x, 'state', 'resolution'); const added = !x.messages.at(-1)?.me; x.state = 'Resolved'; x.resolution = resolution.value.trim(); if (added) x.messages.push({ me: true, who: me.value, t: `Marked as resolved: ${x.resolution}`, when: 'Just now' }); log(`Resolved: ${x.resolution}`, () => { undo(); if (added) x.messages.pop(); }); toast('Ticket resolved'); resolveOpen.value = false; resolution.value = ''; }
function reopen() { const x = t.value; const undo = snap(x, 'state'); x.state = 'Open'; log('Reopened the ticket', undo); toast('Ticket reopened'); }
</script>
<template>
  <div>
    <PageHeader :title="t.subject" :sub="`${t.tenant} · ${t.from} (${t.role}) · ${t.when}`" back="/admin/support">
      <template #actions><Pill :tone="pTone[t.priority]">{{ t.priority }}</Pill><Pill :tone="sTone[t.state]" dot>{{ t.state }}</Pill><Btn variant="light" :icon="Eye" @click="access = true">View as (read only)</Btn><Btn v-if="t.state !== 'Resolved'" variant="dark" :icon="CheckCircle2" @click="resolveOpen = true">Mark resolved</Btn><Btn v-else variant="light" :icon="RotateCcw" @click="reopen">Reopen</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 lg:grid-cols-[1fr_340px]">
      <div>
        <Tabs v-model="tab" :items="tabs" />
        <div v-if="tab === 'thread'" class="card mt-4 p-5">
          <div class="space-y-3"><div v-for="(m, i) in t.messages" :key="i" class="flex" :class="m.me && 'justify-end'"><div class="max-w-[85%]"><p class="rounded-[20px] px-4 py-2.5 text-[14px]" :class="m.me ? 'rounded-br-md bg-action text-white' : 'rounded-bl-md bg-wash'">{{ m.t }}</p><p class="mt-1 px-2 text-[12px] text-soft" :class="m.me && 'text-right'">{{ m.who }} · {{ m.when }}</p></div></div></div>
          <div v-if="t.state !== 'Resolved'" class="mt-5 border-t border-line pt-4"><div class="mb-2 flex flex-wrap gap-1.5"><button v-for="c in canned" :key="c[0]" class="rounded-full border border-line px-3 py-1 text-[12.5px] text-mute transition hover:bg-wash" @click="draft = c[1]">{{ c[0] }}</button></div><form class="flex gap-2" @submit.prevent="draft.trim() && send()"><textarea v-model="draft" class="input" rows="2" placeholder="Write a reply to the school" aria-label="Reply" /><button class="icon-btn h-11 w-11 shrink-0 self-end border-0 bg-action text-white" aria-label="Send reply"><Send :size="16" /></button></form></div>
          <p v-else class="mt-5 rounded-2xl bg-ok-bg p-3.5 text-[13.5px] text-ok">Resolved: {{ t.resolution }}</p>
        </div>
        <Card v-else-if="tab === 'notes'" class="mt-4" title="Internal notes" :icon="StickyNote" tone="amber"><p class="mb-3 text-[13px] text-mute">Only Learnium staff see these.</p><textarea v-model="note" class="input" rows="2" placeholder="Add a note for the team" /><div class="mt-2"><Btn size="sm" variant="light" :disabled="!note.trim()" @click="addNote">Add note</Btn></div><ul v-if="t.notes.length" class="mt-4 space-y-3"><li v-for="(n, i) in t.notes" :key="i" class="rounded-2xl border border-line p-3.5 text-[14px]"><p>{{ n.text }}</p><p class="mt-1 text-[12.5px] text-mute">{{ n.who }} · {{ n.when }}</p></li></ul></Card>
        <Card v-else class="mt-4" title="Activity" :icon="History" tone="sky"><ul class="space-y-3 text-[14px]"><li v-for="(a, i) in t.activity" :key="i" class="flex items-center justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0"><span><span class="font-medium">{{ a.who }}</span> {{ a.text }}</span><span class="shrink-0 text-[12.5px] text-soft">{{ a.when }}</span></li></ul></Card>
      </div>
      <div class="space-y-4">
        <Card title="Quick fixes" :icon="Wrench" tone="green"><ul class="space-y-3"><li v-for="f in fixes" :key="f.k" class="rounded-2xl border border-line p-3.5"><p class="text-[14px] font-medium">{{ f.label }}</p><p class="text-[12.5px] text-mute">{{ f.hint }}</p><div class="mt-2.5"><Pill v-if="applied(f)" tone="ok" dot>Done</Pill><Btn v-else size="sm" variant="light" :icon="Zap" :disabled="t.state === 'Resolved'" @click="runFix(f)">Apply</Btn></div></li></ul><p v-if="!fixes.length" class="text-[14px] text-mute">No automatic fixes for this category.</p></Card>
        <Card title="Details" :icon="LifeBuoy" tone="sky"><dl class="space-y-3 text-[14px]"><div class="flex items-center justify-between gap-3"><dt class="text-mute">Priority</dt><dd><select class="input h-9 w-[120px] text-[13px]" :value="t.priority" @change="setPriority"><option>Urgent</option><option>High</option><option>Medium</option><option>Low</option></select></dd></div><div class="flex items-center justify-between gap-3"><dt class="text-mute">Assigned to</dt><dd><select class="input h-9 w-[140px] text-[13px]" :value="t.assignee" @change="setAssignee"><option>Unassigned</option><option v-for="s in staff" :key="s.id">{{ s.name }}</option></select></dd></div><div class="flex justify-between"><dt class="text-mute">Category</dt><dd>{{ t.category }}</dd></div><div class="flex justify-between gap-3"><dt class="text-mute">Raised on page</dt><dd class="truncate">{{ t.page }}</dd></div><div class="flex justify-between gap-3"><dt class="text-mute">Device</dt><dd class="text-right">{{ t.device }}</dd></div></dl></Card>
        <Card title="School and person" :icon="Building2" tone="violet"><div class="space-y-2.5 text-[14px]"><RouterLink v-if="tenant" :to="`/admin/tenants/${tenant.id}`" class="row-card !p-3"><span class="flex-1 font-medium">{{ tenant.name }}</span><Pill :tone="{ Active: 'ok', Trial: 'blue', 'Past due': 'bad', Suspended: 'ink' }[tenant.status]" dot>{{ tenant.status }}</Pill></RouterLink><RouterLink v-if="person" :to="`/admin/users/${person.id}`" class="row-card !p-3"><span class="flex-1 font-medium">{{ person.name }}</span><Pill :tone="{ Active: 'ok', Invited: 'blue', Locked: 'bad' }[person.status]" dot>{{ person.status }}</Pill></RouterLink><p class="text-[13px] text-mute">{{ t.email }}</p></div></Card>
      </div>
    </div>
    <Modal v-if="access" title="Support access" :sub="`${t.tenant}. Read only, 30 minutes, visible to the school.`" @close="access = false"><Field label="Reason or ticket"><input v-model="reason" class="input" :placeholder="`Ticket ${t.id.toUpperCase()}`" autofocus /></Field><template #footer><Btn variant="light" @click="access = false">Cancel</Btn><Btn :disabled="!reason" @click="startAccess">Start access</Btn></template></Modal>
    <Modal v-if="resolveOpen" title="Mark as resolved" :sub="t.subject" @close="resolveOpen = false"><Field label="What fixed it? (shown to the school)"><textarea v-model="resolution" class="input" rows="3" autofocus /></Field><template #footer><Btn variant="light" @click="resolveOpen = false">Cancel</Btn><Btn :disabled="!resolution.trim()" @click="resolve">Resolve ticket</Btn></template></Modal>
  </div>
</template>
