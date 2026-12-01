<script setup>
import { snap } from '@/store/actions';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Check, Users, CircleDollarSign, TrendingUp, Receipt, Plus, Trash2 } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import Btn from '@/components/Btn.vue';
import Pill from '@/components/Pill.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { plans, tenants, invoices } from '@/data/mock';
import { toast } from '@/store/toast';
import { record } from '@/store/actions';

const router = useRouter();
const due = computed(() => tenants.filter((t) => t.status === 'Past due'));
// plan editor
const editing = ref(null); const isNew = ref(false);
function editPlan(p) { isNew.value = !p; editing.value = p ? JSON.parse(JSON.stringify(p)) : { id: '', name: '', price: '', per: 'per month', note: '', features: [''], tenants: 0 }; }
function savePlan() {
  const p = editing.value; p.features = p.features.filter((f) => f.trim());
  if (isNew.value) { p.id = p.name.toLowerCase().replace(/\W+/g, '-'); plans.push(p); } else Object.assign(plans.find((x) => x.id === p.id), p);
  record(isNew.value ? 'Created a plan' : 'Edited a plan', p.name, 'Platform'); toast(`${p.name} ${isNew.value ? 'created' : 'saved'}`); editing.value = null;
}
function removePlan() { const i = plans.findIndex((x) => x.id === editing.value.id); const gone = plans[i]; plans.splice(i, 1); record('Deleted a plan', editing.value.name, 'Platform', () => plans.splice(i, 0, gone)); toast('Plan removed'); editing.value = null; }
// invoice
const inv = ref(null);
function newInvoice() { inv.value = { tenant: tenants[0].name, amount: '', note: '' }; }
function sendInvoice() { const n = 'INV-' + (500 + invoices.length); invoices.unshift({ id: n, date: 'Today', amount: '₦' + Number(inv.value.amount).toLocaleString(), status: 'Unpaid', method: 'Bank transfer' }); record('Issued a manual invoice', `${n} to ${inv.value.tenant}`, 'Platform'); toast(`${n} sent to ${inv.value.tenant}`); inv.value = null; }
function remind(t) { record('Sent a payment reminder', t.name, 'Platform'); toast(`Reminder sent to ${t.name}`); }
function markPaid(t) { const undo = snap(t, 'status', 'last'); t.status = 'Active'; t.last = 'Today'; record('Marked an account paid', t.name, 'Platform', undo); toast(`${t.name} is now active`); }
</script>
<template>
  <div>
    <PageHeader title="Plans and billing" sub="Prices, subscriptions and who owes what.">
      <template #actions><Btn variant="light" @click="newInvoice">Issue invoice</Btn><Btn variant="dark" :icon="Plus" @click="editPlan(null)">New plan</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-3">
      <Stat to="/admin/tenants" title="Monthly revenue" value="₦2.8M" :icon="CircleDollarSign" tone="peach" delta="7%" /><Stat title="Trial to paid" value="24" sub="%" :icon="TrendingUp" tone="green" delta="3%" /><Stat to="/admin/tenants" title="Past due" :value="due.length" sub="accounts" :icon="Receipt" tone="red" :up="false" delta="1" />
      <div class="col-span-full grid gap-4 md:grid-cols-2 xl:grid-cols-4"><article v-for="p in plans" :key="p.id" class="card flex cursor-pointer flex-col p-5 transition hover:shadow-float" tabindex="0" @click="editPlan(p)" @keydown.enter="editPlan(p)" :class="p.id === 'school' && 'ring-2 ring-brand/25'" :style="p.id === 'school' ? 'background:linear-gradient(180deg,rgba(214,200,250,.4),#fff 55%)' : ''"><div class="flex items-center justify-between"><h3 class="text-[17px] font-medium tracking-[-0.02em]">{{ p.name }}</h3><Pill v-if="p.id === 'school'" tone="blue">Most used</Pill></div><p class="mt-4 text-[30px] font-medium tracking-[-0.04em]">{{ p.price }}</p><p class="text-[13px] text-mute">{{ p.per }}</p><p class="mt-3 text-[13.5px] text-mute">{{ p.note }}</p><ul class="mt-4 flex-1 space-y-2 text-[13.5px]"><li v-for="f in p.features" :key="f" class="flex items-start gap-2"><Check :size="14" class="mt-0.5 shrink-0 text-ok" />{{ f }}</li></ul><div class="mt-5 flex items-center justify-between border-t border-line pt-4 text-[13px] text-mute"><span class="flex items-center gap-1.5"><Users :size="14" />{{ p.tenants }} tenants</span><span class="link">Edit</span></div></article></div>
      <Card class="col-span-full" title="Past due accounts" :icon="Receipt" tone="red" flush><div v-if="due.length" class="overflow-x-auto"><table class="tbl"><thead><tr><th>Tenant</th><th>Plan</th><th>Amount</th><th>Days late</th><th /></tr></thead><tbody><tr v-for="t in due" :key="t.id" class="row-link" tabindex="0" @click="router.push(`/admin/tenants/${t.id}`)"><td class="font-medium">{{ t.name }}</td><td>{{ t.plan }}</td><td>{{ t.mrr }}</td><td class="text-bad">6</td><td class="text-right" @click.stop><Btn variant="light" size="sm" @click="remind(t)">Send reminder</Btn><Btn variant="ghost" size="sm" @click="markPaid(t)">Mark paid</Btn></td></tr></tbody></table></div><p v-else class="py-4 text-[14px] text-mute">Nobody is past due. Nice.</p></Card>
      <Card class="col-span-full" title="Recent invoices" :icon="Receipt" tone="peach" flush><div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Invoice</th><th>Tenant</th><th>Date</th><th>Amount</th><th>Method</th><th>Status</th></tr></thead><tbody><tr v-for="i in invoices" :key="i.id" class="row-link" tabindex="0" @click="router.push(`/admin/billing/invoices/${i.id}`)" @keydown.enter="router.push(`/admin/billing/invoices/${i.id}`)"><td class="font-medium">{{ i.id }}</td><td>{{ i.tenant || 'Greenfield Academy' }}</td><td class="text-mute">{{ i.date }}</td><td>{{ i.amount }}</td><td class="text-mute">{{ i.method }}</td><td><Pill :tone="i.status === 'Paid' ? 'ok' : 'warn'" dot>{{ i.status }}</Pill></td></tr></tbody></table></div></Card>
    </div>

    <Modal v-if="editing" :title="isNew ? 'New plan' : `Edit ${editing.name}`" sub="Changes apply to new subscriptions." @close="editing = null" width="520px">
      <div class="space-y-4"><Field label="Plan name"><input v-model="editing.name" class="input" autofocus /></Field><div class="grid grid-cols-2 gap-3"><Field label="Price"><input v-model="editing.price" class="input" placeholder="₦1,200" /></Field><Field label="Billing"><input v-model="editing.per" class="input" placeholder="per month" /></Field></div><Field label="Short description"><input v-model="editing.note" class="input" /></Field>
        <div><span class="label mb-1.5 block">Included</span><div class="space-y-2"><div v-for="(f, i) in editing.features" :key="i" class="flex gap-2"><input v-model="editing.features[i]" class="input" :placeholder="`Feature ${i + 1}`" /><button class="icon-btn shrink-0" aria-label="Remove" @click="editing.features.splice(i, 1)"><Trash2 :size="15" /></button></div></div><button class="mt-2 text-[13.5px] text-brand hover:underline" @click="editing.features.push('')">+ Add a line</button></div></div>
      <template #footer><Btn v-if="!isNew" variant="danger" class="mr-auto" @click="removePlan">Delete</Btn><Btn variant="light" @click="editing = null">Cancel</Btn><Btn :disabled="!editing.name || !editing.price" @click="savePlan">{{ isNew ? 'Create plan' : 'Save plan' }}</Btn></template>
    </Modal>
    <Modal v-if="inv" title="Issue a manual invoice" sub="For schools that pay offline or through a funder." @close="inv = null">
      <div class="space-y-4"><Field label="Tenant"><select v-model="inv.tenant" class="input"><option v-for="t in tenants" :key="t.id">{{ t.name }}</option></select></Field><Field label="Amount (naira)"><input v-model="inv.amount" type="number" min="0" class="input" placeholder="220800" autofocus /></Field><Field label="Note on the invoice"><textarea v-model="inv.note" class="input" rows="3" /></Field></div>
      <template #footer><Btn variant="light" @click="inv = null">Cancel</Btn><Btn :disabled="!inv.amount" @click="sendInvoice">Send invoice</Btn></template>
    </Modal>
  </div>
</template>
