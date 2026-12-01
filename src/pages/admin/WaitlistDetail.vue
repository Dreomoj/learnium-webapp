<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { Send, X, StickyNote, Building2, Mail } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import { waitlist, tenants } from '@/data/mock';
import { record } from '@/store/actions';
import { toast } from '@/store/toast';
const route = useRoute();
const w = computed(() => waitlist.find((x) => x.id === route.params.id) || waitlist[0]);
if (!w.value.status) { w.value.status = 'New'; w.value.note ||= ''; }
const tone = { New: 'blue', Contacted: 'warn', Invited: 'ok', Declined: 'ink' };
const note = ref(w.value.note || '');
const school = computed(() => w.value.who === 'School');
const made = computed(() => tenants.find((t) => t.slug === w.value.email.split('@')[1].split('.')[0] && t.status === 'Trial'));
function setStatus(s) { w.value.status = s; record(`Marked a waitlist entry ${s.toLowerCase()}`, w.value.email, 'Platform'); toast(`${w.value.name} marked ${s.toLowerCase()}`); }
function saveNote() { w.value.note = note.value; record('Added a waitlist note', w.value.email, 'Platform'); toast('Note saved'); }
function invite() {
  if (school.value) tenants.unshift({ id: 'tn' + Date.now(), name: w.value.name.replace(/^(Mrs?\.|Dr\.) /, '') + ' (new)', slug: w.value.email.split('@')[1].split('.')[0], city: w.value.country, plan: 'School', status: 'Trial', learners: 0, seats: 30, active: 0, last: 'Today', mrr: '₦0', tone: 'violet' });
  w.value.status = 'Invited'; record(school ? 'Created a tenant from the waitlist' : 'Invited a family', w.value.email, 'Platform'); toast(school.value ? `Tenant created for ${w.value.name}. Invitation sent.` : `Invitation sent to ${w.value.email}`);
}
</script>
<template>
  <div>
    <PageHeader :title="w.name" :sub="`${w.who} · ${w.country} · joined ${w.when}`" back="/admin/waitlist">
      <template #actions><Pill :tone="tone[w.status]" dot>{{ w.status }}</Pill><Btn variant="light" :icon="Mail" :href="`mailto:${w.email}`">Email</Btn><Btn v-if="w.status !== 'Contacted' && w.status !== 'Invited'" variant="light" @click="setStatus('Contacted')">Mark contacted</Btn><Btn v-if="w.status !== 'Declined' && w.status !== 'Invited'" variant="light" :icon="X" @click="setStatus('Declined')">Decline</Btn><Btn v-if="w.status !== 'Invited'" variant="dark" :icon="Send" @click="invite">{{ school ? 'Create tenant and invite' : 'Invite' }}</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-2">
      <Card title="Details" :icon="Mail" tone="pink"><dl class="space-y-3 text-[14px]"><div class="flex justify-between"><dt class="text-mute">Email</dt><dd>{{ w.email }}</dd></div><div class="flex justify-between"><dt class="text-mute">Country</dt><dd>{{ w.country }}</dd></div><div class="flex justify-between"><dt class="text-mute">Main language</dt><dd>{{ w.lang }}</dd></div><div class="flex justify-between"><dt class="text-mute">Found us through</dt><dd>{{ w.src }}</dd></div><div v-if="w.size" class="flex justify-between"><dt class="text-mute">Size</dt><dd>{{ w.size }}</dd></div></dl></Card>
      <Card title="Notes" :icon="StickyNote" tone="amber"><textarea v-model="note" class="input" rows="4" placeholder="What did they say on the call?" /><div class="mt-3"><Btn size="sm" variant="light" :disabled="note === (w.note || '')" @click="saveNote">Save note</Btn></div></Card>
      <Card v-if="made" class="md:col-span-2" title="Tenant created" :icon="Building2" tone="violet"><RouterLink :to="`/admin/tenants/${made.id}`" class="row-card"><span class="flex-1 font-medium">{{ made.name }}</span><Pill tone="blue" dot>Trial</Pill></RouterLink></Card>
    </div>
  </div>
</template>
