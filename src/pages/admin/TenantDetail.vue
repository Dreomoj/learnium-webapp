<script setup>
import { record } from '@/store/actions';
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { Users, Video, Eye, Pause, Play, Flag, ToggleRight, StickyNote } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Progress from '@/components/Progress.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import Toggle from '@/components/Toggle.vue';
import { tenants, audit } from '@/data/mock';
import { toast } from '@/store/toast';
const route = useRoute();
const t = computed(() => tenants.find((x) => x.id === route.params.id) || tenants[0]);
const support = ref(false); const confirm = ref(null); const reason = ref('');
const flags = ref({ live: true, recording: false, beta: false });
const note = ref('');
function doConfirm() { t.value.status = confirm.value === 'Suspend' ? 'Suspended' : 'Active'; record(`${confirm.value}ed a tenant`.replace('Suspended','Suspended').replace('Reactivateed','Reactivated'), `${t.value.name}: ${reason.value}`, 'Platform'); toast(`${t.value.name} ${confirm.value === 'Suspend' ? 'suspended' : 'reactivated'}`); confirm.value = null; reason.value = ''; }
const tone = { Active: 'ok', Trial: 'blue', 'Past due': 'bad', Suspended: 'ink' };
</script>
<template>
  <div>
    <PageHeader :title="t.name" :sub="`${t.slug}.learniumai.com · ${t.city}`" back="/admin/tenants">
      <template #actions><Pill :tone="tone[t.status]" dot>{{ t.status }}</Pill><Btn variant="light" :icon="Eye" @click="support = true">View as (read only)</Btn><Btn v-if="t.status !== 'Suspended'" variant="danger" :icon="Pause" @click="confirm = 'Suspend'">Suspend</Btn><Btn v-else variant="dark" :icon="Play" @click="confirm = 'Reactivate'">Reactivate</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-3">
      <Stat title="Learners" :value="t.learners" :sub="`of ${t.seats}`" :icon="Users" tone="blue"><Progress class="w-24" :value="(t.learners / t.seats) * 100" tone="blue" /></Stat>
      <Stat title="Active percentage" :value="t.active" sub="%" :icon="Users" tone="green" />
      <Stat title="Plan" :value="t.plan" :sub="t.mrr" :icon="Video" tone="violet" />
      <Card class="md:col-span-2" title="Recent events" :icon="Flag" tone="peach"><ul class="space-y-3 text-[14px]"><li v-for="a in audit.slice(0, 4)" :key="a.id" class="flex items-center justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0"><span><span class="font-medium">{{ a.who }}</span> {{ a.action.toLowerCase() }}</span><span class="text-[12.5px] text-soft">{{ a.when }}</span></li></ul></Card>
      <Card title="Feature flags" :icon="ToggleRight" tone="violet"><div class="space-y-4"><div v-for="o in [['live', 'Live classes'], ['recording', 'Class recording'], ['beta', 'Beta features']]" :key="o[0]" class="flex items-center justify-between text-[14.5px]">{{ o[1] }}<Toggle v-model="flags[o[0]]" :label="o[1]" @update:model-value="(v) => { record(`Turned ${o[1]} ${v ? 'on' : 'off'}`, t.name, 'Platform'); toast(`${o[1]} ${v ? 'on' : 'off'} for ${t.name}`); }" /></div></div></Card>
      <Card class="col-span-full" title="Internal notes" :icon="StickyNote" tone="amber"><textarea v-model="note" class="input" rows="3" placeholder="Add a note for the team" /><div class="mt-3 flex items-center gap-3"><Btn size="sm" variant="light" :disabled="!note" @click="record('Added a tenant note', t.name, 'Platform'); toast('Note saved')">Save note</Btn></div></Card>
    </div>
    <Modal v-if="support" title="Support access" sub="Read only. Time limited. Visible to the school." @close="support = false">
      <p class="text-[14px] text-mute">You will see this school's data for up to 30 minutes. Every page you open is logged and the school admin can see the log. Video and audio are never available.</p>
      <div class="mt-4"><Field label="Reason or ticket"><input v-model="reason" class="input" placeholder="Ticket TK-2041" /></Field></div>
      <template #footer><Btn variant="light" @click="support = false">Cancel</Btn><Btn :disabled="!reason" @click="record('Started support access', t.name, t.name); toast('Read-only access started for 30 minutes'); support = false; reason = ''">Start access</Btn></template>
    </Modal>
    <Modal v-if="confirm" :title="`${confirm} ${t.name}?`" @close="confirm = null">
      <p class="text-[14px] text-mute">{{ confirm === 'Suspend' ? 'People will be unable to sign in. Data is kept.' : 'People can sign in again straight away.' }}</p>
      <div class="mt-4"><Field label="Reason (required)"><input v-model="reason" class="input" /></Field></div>
      <template #footer><Btn variant="light" @click="confirm = null">Cancel</Btn><Btn :variant="confirm === 'Suspend' ? 'danger' : 'dark'" :disabled="!reason" @click="doConfirm">{{ confirm }}</Btn></template>
    </Modal>
  </div>
</template>
