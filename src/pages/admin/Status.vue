<script setup>
import { ref } from 'vue';
import Modal from '@/components/Modal.vue';
import Btn from '@/components/Btn.vue';
import { toast } from '@/store/toast';
import { record } from '@/store/actions';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Pill from '@/components/Pill.vue';
import DotBars from '@/components/DotBars.vue';
import { Activity, Gauge, Mail, HardDrive } from 'lucide-vue-next';
import { systemStatus } from '@/data/mock';
const sel = ref(null); const noted = ref({});
const incidents = (s) => s.state === 'Operational' ? [{ t: 'No incidents in the last 30 days', when: '' }] : [{ t: 'Elevated response times from the upstream provider', when: 'Started 2 h ago' }, { t: 'Failover to the backup region tested', when: 'Yesterday' }];
const uptime = (s) => (s.state === 'Operational' ? '99.98%' : '98.6%');
function notify(s) { noted.value[s.name] = true; record('Posted a status notice', s.name, 'Platform'); toast(`Status notice posted for ${s.name}`); }
function recheck(s) { toast(`${s.name}: check passed (${s.ms})`); }
</script>
<template>
  <div>
    <PageHeader title="System status" sub="Live health of every part of Learnium." />
    <div class="grid gap-4 px-5 sm:px-8 lg:grid-cols-2">
      <Card class="lg:col-span-2" title="Services" :icon="Activity" tone="green" flush><div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Service</th><th>Status</th><th>Response</th></tr></thead><tbody><tr v-for="s in systemStatus" :key="s.name" class="row-link" tabindex="0" @click="sel = s" @keydown.enter="sel = s"><td class="font-medium">{{ s.name }}</td><td><Pill :tone="s.state === 'Operational' ? 'ok' : 'warn'" dot>{{ s.state }}</Pill></td><td class="text-mute">{{ s.ms }}</td></tr></tbody></table></div></Card>
      <Card title="Error rate, last 7 days" :icon="Gauge" tone="red"><DotBars :data="[3, 2, 4, 2, 6, 3, 2]" color="#f0697d" :rows="7" :height="90" :labels="['M', 'T', 'W', 'T', 'F', 'S', 'S']" /></Card>
      <Card title="Live class minutes" :icon="HardDrive" tone="violet"><DotBars :data="[420, 610, 580, 720, 640, 120, 90]" color="#7c5cf0" :rows="7" :height="90" :labels="['M', 'T', 'W', 'T', 'F', 'S', 'S']" /></Card>
    </div>
    <Modal v-if="sel" :title="sel.name" :sub="`${sel.state} · ${sel.ms}`" side width="440px" @close="sel = null">
      <div class="grid grid-cols-2 gap-3"><div class="rounded-2xl border border-line p-4"><p class="text-[12.5px] text-mute">30 day uptime</p><p class="mt-1 text-[22px] font-medium">{{ uptime(sel) }}</p></div><div class="rounded-2xl border border-line p-4"><p class="text-[12.5px] text-mute">Response</p><p class="mt-1 text-[22px] font-medium">{{ sel.ms }}</p></div></div>
      <h3 class="mt-6 text-[14px] font-medium">Recent incidents</h3><ul class="mt-3 space-y-3"><li v-for="(i, n) in incidents(sel)" :key="n" class="rounded-2xl bg-wash p-3.5 text-[14px]"><p>{{ i.t }}</p><p v-if="i.when" class="mt-0.5 text-[12.5px] text-mute">{{ i.when }}</p></li></ul>
      <template #footer><Btn variant="light" @click="recheck(sel)">Run a check</Btn><Btn v-if="sel.state !== 'Operational'" :disabled="noted[sel.name]" @click="notify(sel)">{{ noted[sel.name] ? 'Notice posted' : 'Post status notice' }}</Btn><Btn v-else @click="sel = null">Close</Btn></template>
    </Modal>
  </div>
</template>
