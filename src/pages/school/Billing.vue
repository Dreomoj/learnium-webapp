<script setup>
import { ref, computed } from 'vue';
import { CreditCard, Receipt, Download, Zap, Check, Minus, Plus, Landmark, Smartphone } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Progress from '@/components/Progress.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { school, invoices, plans } from '@/data/mock';
import { toast } from '@/store/toast';
import { record, download, simplePdf } from '@/store/actions';

const perLearner = 1200;
const modal = ref(null); // 'plan' | 'seats' | 'method'
const pick = ref(school.plan); const seats = ref(school.seats); const method = ref('Bank transfer');
const pay = ref({ card: '', exp: '', cvc: '', bank: 'GTBank', acct: '' });
const monthly = computed(() => school.used * perLearner);
const newCost = computed(() => seats.value * perLearner);
function open(m) { modal.value = m; pick.value = school.plan; seats.value = school.seats; }
function savePlan() { school.plan = pick.value; record('Changed the plan', pick.value); toast(`You are now on the ${pick.value} plan`); modal.value = null; }
function saveSeats() { school.seats = seats.value; record('Changed seats', `${seats.value} learners`); toast(`Seats set to ${seats.value}`); modal.value = null; }
function saveMethod() { record('Updated the payment method', method.value); toast(`Payment method: ${method.value}`); modal.value = null; }
function pdf(i) { download(`${i.id}.pdf`, simplePdf(`Invoice ${i.id}`, [`Learnium for ${school.name}`, `Date: ${i.date}`, `Amount: ${i.amount}`, `Method: ${i.method}`, `Status: ${i.status}`, '', 'Thank you for teaching with Learnium.']), 'application/pdf'); toast(`${i.id}.pdf downloaded`); }
const methods = [{ k: 'Bank transfer', ic: Landmark, t: 'Pay with the details on each invoice', f: 'bank' }, { k: 'Card', ic: CreditCard, t: 'Visa, Mastercard or Verve', f: 'card' }, { k: 'USSD', ic: Smartphone, t: 'Pay from any phone, no data needed', f: 'ussd' }];
</script>
<template>
  <div>
    <PageHeader title="Plan and billing" sub="Your plan, seats and invoices." />
    <div class="grid gap-4 px-5 sm:px-8 lg:grid-cols-3">
      <Card class="lg:col-span-2" title="Current plan" :icon="Zap" tone="violet">
        <template #action><Pill tone="ok" dot>Active</Pill></template>
        <div class="flex flex-wrap items-end justify-between gap-4"><div><p class="text-[28px] font-medium tracking-[-0.03em]">{{ school.plan }}</p><p class="text-[14px] text-mute">₦1,200 per learner per month · billed monthly</p></div><div class="flex gap-2"><Btn variant="light" size="sm" @click="open('plan')">Change plan</Btn><Btn size="sm" variant="dark" @click="open('seats')">Add seats</Btn></div></div>
        <div class="mt-6"><div class="mb-2 flex justify-between text-[13px] text-mute"><span>Learners</span><span>{{ school.used }} of {{ school.seats }}</span></div><Progress :value="(school.used / school.seats) * 100" tone="violet" /></div>
        <div class="mt-6 grid gap-3 sm:grid-cols-2"><div class="rounded-2xl border border-line p-4"><p class="text-[13px] text-mute">Live class minutes</p><p class="mt-1 text-[20px] font-medium">1,420 <span class="text-[13px] font-normal text-mute">of 3,000</span></p><div class="mt-2"><Progress :value="47" tone="sky" /></div></div><div class="rounded-2xl border border-line p-4"><p class="text-[13px] text-mute">Next invoice</p><p class="mt-1 text-[20px] font-medium">₦{{ monthly.toLocaleString() }} <span class="text-[13px] font-normal text-mute">on 1 Dec</span></p></div></div>
      </Card>
      <Card title="Payment method" :icon="CreditCard" tone="blue"><div class="rounded-2xl border border-line p-4"><p class="text-[14.5px] font-medium">{{ method }}</p><p class="mt-1 text-[13px] text-mute">{{ methods.find((m) => m.k === method).t }}.</p></div><ul class="mt-4 space-y-2 text-[13.5px]"><li class="flex items-center gap-2"><Check :size="14" class="text-ok" />Card, bank transfer and USSD</li><li class="flex items-center gap-2"><Check :size="14" class="text-ok" />No learner is ever cut off mid-lesson</li></ul><div class="mt-4"><Btn variant="light" size="sm" @click="modal = 'method'">Update method</Btn></div></Card>
      <Card class="col-span-full" title="Invoices" :icon="Receipt" tone="peach" flush><div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Invoice</th><th>Date</th><th>Amount</th><th>Method</th><th>Status</th><th /></tr></thead><tbody><tr v-for="i in invoices.filter((x) => !x.tenant || x.tenant === 'Greenfield Academy')" :key="i.id" class="row-link" tabindex="0" @click="$router.push(`/school/billing/invoices/${i.id}`)"><td class="font-medium">{{ i.id }}</td><td class="text-mute">{{ i.date }}</td><td>{{ i.amount }}</td><td class="text-mute">{{ i.method }}</td><td><Pill :tone="i.status === 'Paid' ? 'ok' : 'warn'" dot>{{ i.status }}</Pill></td><td class="text-right" @click.stop><button class="btn btn-ghost btn-sm" @click="pdf(i)"><Download :size="14" />PDF</button></td></tr></tbody></table></div></Card>
    </div>

    <Modal v-if="modal === 'plan'" title="Change plan" sub="The new plan starts on your next invoice." @close="modal = null" width="520px">
      <div class="space-y-2.5"><button v-for="p in plans.filter((x) => x.id !== 'free')" :key="p.id" class="flex w-full items-start gap-3 rounded-[20px] border p-4 text-left transition hover:bg-wash" :class="pick === p.name ? 'border-brand bg-tint/40' : 'border-line'" @click="pick = p.name"><span class="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border" :class="pick === p.name ? 'border-brand bg-brand text-white' : 'border-line'"><Check v-if="pick === p.name" :size="12" /></span><span class="flex-1"><span class="flex justify-between"><span class="text-[15px] font-medium">{{ p.name }}</span><span class="text-[14px]">{{ p.price }} <span class="text-[12px] text-mute">{{ p.per }}</span></span></span><span class="mt-1 block text-[13px] text-mute">{{ p.note }}</span></span></button></div>
      <template #footer><Btn variant="light" @click="modal = null">Cancel</Btn><Btn :disabled="pick === school.plan" @click="savePlan">Switch to {{ pick }}</Btn></template>
    </Modal>
    <Modal v-if="modal === 'seats'" title="Add seats" sub="One seat is one learner." @close="modal = null">
      <div class="flex items-center justify-center gap-5 py-4"><button class="icon-btn h-12 w-12" aria-label="Fewer seats" :disabled="seats <= school.used" @click="seats = Math.max(school.used, seats - 10)"><Minus :size="18" /></button><div class="text-center"><p class="text-[44px] font-medium leading-none tracking-[-0.04em]">{{ seats }}</p><p class="mt-1 text-[13px] text-mute">seats</p></div><button class="icon-btn h-12 w-12" aria-label="More seats" @click="seats += 10"><Plus :size="18" /></button></div>
      <div class="rounded-2xl border border-line p-4 text-[14px]"><div class="flex justify-between"><span class="text-mute">Monthly at full seats</span><span class="font-medium">₦{{ newCost.toLocaleString() }}</span></div><p class="mt-1 text-[12.5px] text-soft">You are billed for learners who are active, never for empty seats. Minimum {{ school.used }} (current learners).</p></div>
      <template #footer><Btn variant="light" @click="modal = null">Cancel</Btn><Btn :disabled="seats === school.seats" @click="saveSeats">Save seats</Btn></template>
    </Modal>
    <Modal v-if="modal === 'method'" title="Payment method" @close="modal = null">
      <div class="space-y-2.5"><button v-for="m in methods" :key="m.k" class="flex w-full items-center gap-3 rounded-[20px] border p-3.5 text-left transition hover:bg-wash" :class="method === m.k ? 'border-brand bg-tint/40' : 'border-line'" @click="method = m.k"><component :is="m.ic" :size="20" /><span><span class="block text-[14.5px] font-medium">{{ m.k }}</span><span class="text-[12.5px] text-mute">{{ m.t }}</span></span></button></div>
      <div v-if="method === 'Card'" class="mt-4 space-y-3"><Field label="Card number"><input v-model="pay.card" inputmode="numeric" class="input" placeholder="•••• •••• •••• ••••" /></Field><div class="grid grid-cols-2 gap-3"><Field label="Expiry"><input v-model="pay.exp" class="input" placeholder="MM/YY" /></Field><Field label="CVC"><input v-model="pay.cvc" class="input" placeholder="•••" /></Field></div><p class="text-[12px] text-soft">Preview only. Card details are never stored by Learnium. The live product uses the payment provider's own secure form.</p></div>
      <div v-else-if="method === 'Bank transfer'" class="mt-4 rounded-2xl bg-wash p-4 text-[13.5px]"><p class="font-medium">Learnium Education Ltd</p><p class="mt-1 text-mute">GTBank · 0123456789 · use your invoice number as the reference.</p></div>
      <div v-else class="mt-4 rounded-2xl bg-wash p-4 text-[13.5px]"><p class="font-medium">Dial *737*50*amount*0123456789#</p><p class="mt-1 text-mute">Works on any phone. We mark the invoice paid within a day.</p></div>
      <template #footer><Btn variant="light" @click="modal = null">Cancel</Btn><Btn @click="saveMethod">Use {{ method }}</Btn></template>
    </Modal>
  </div>
</template>
