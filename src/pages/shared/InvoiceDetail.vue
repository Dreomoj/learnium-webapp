<script setup>
import { snap } from '@/store/actions';
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { Download, Send, Check, Ban, Receipt } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import { invoices, tenants } from '@/data/mock';
import { download, simplePdf, record } from '@/store/actions';
import { toast } from '@/store/toast';
const route = useRoute();
const admin = computed(() => route.path.startsWith('/admin'));
const back = computed(() => (admin.value ? '/admin/billing' : '/school/billing'));
const i = computed(() => invoices.find((x) => x.id === route.params.id) || invoices[0]);
const tenant = computed(() => tenants.find((t) => t.name === i.value.tenant));
const tone = { Paid: 'ok', Unpaid: 'warn', Void: 'ink' };
const pdf = () => { download(`${i.value.id}.pdf`, simplePdf(`Invoice ${i.value.id}`, [`Billed to: ${i.value.tenant || 'Greenfield Academy'}`, `Date: ${i.value.date}`, `Items: ${i.value.lines || 'Learnium subscription'}`, `Total: ${i.value.amount}`, `Status: ${i.value.status}`]), 'application/pdf'); toast(`${i.value.id}.pdf downloaded`); };
function markPaid() { const x = i.value; const tn = tenant.value; const undo = snap(x, 'status'); const tUndo = tn ? snap(tn, 'status') : () => {}; x.status = 'Paid'; if (tn?.status === 'Past due') tn.status = 'Active'; record('Marked an invoice paid', x.id, 'Platform', () => { undo(); tUndo(); }); toast(`${i.value.id} marked paid`); }
function remind() { record('Sent an invoice reminder', i.value.id, 'Platform'); toast(`Reminder sent to ${i.value.tenant}`); }
function voidIt() { const x = i.value; const undo = snap(x, 'status'); x.status = 'Void'; record('Voided an invoice', x.id, 'Platform', undo); toast(`${i.value.id} voided`); }
</script>
<template>
  <div>
    <PageHeader :title="i.id" :sub="`${i.tenant || 'Greenfield Academy'} · issued ${i.date}`" :back="back">
      <template #actions><Pill :tone="tone[i.status]" dot>{{ i.status }}</Pill><Btn variant="light" :icon="Download" @click="pdf">Download PDF</Btn>
        <template v-if="admin && i.status === 'Unpaid'"><Btn variant="light" :icon="Send" @click="remind">Send reminder</Btn><Btn variant="danger" :icon="Ban" @click="voidIt">Void</Btn><Btn variant="dark" :icon="Check" @click="markPaid">Mark paid</Btn></template></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-3">
      <Card class="md:col-span-2" title="Invoice" :icon="Receipt" tone="peach"><dl class="space-y-3 text-[14px]"><div class="flex justify-between"><dt class="text-mute">Billed to</dt><dd><RouterLink v-if="admin && tenant" class="link" :to="`/admin/tenants/${tenant.id}`">{{ i.tenant }}</RouterLink><span v-else>{{ i.tenant || 'Greenfield Academy' }}</span></dd></div><div class="flex justify-between"><dt class="text-mute">Issued</dt><dd>{{ i.date }}</dd></div><div class="flex justify-between"><dt class="text-mute">Due</dt><dd>{{ i.due || i.date }}</dd></div><div class="flex justify-between"><dt class="text-mute">Payment method</dt><dd>{{ i.method }}</dd></div><div class="flex justify-between border-t border-line pt-3"><dt class="text-mute">{{ i.lines || 'Learnium subscription' }}</dt><dd class="text-[18px] font-medium">{{ i.amount }}</dd></div></dl></Card>
      <Card v-if="i.status === 'Unpaid'" title="How to pay" :icon="Receipt" tone="blue"><p class="text-[14px] text-mute">Bank transfer to Learnium Education Ltd, GTBank 0123456789. Use {{ i.id }} as the reference. We mark it paid within a day.</p></Card>
      <Card v-else title="Receipt" :icon="Receipt" tone="green"><p class="text-[14px] text-mute">{{ i.status === 'Paid' ? 'Paid in full. Thank you.' : 'This invoice was voided and does not need payment.' }}</p></Card>
    </div>
  </div>
</template>
