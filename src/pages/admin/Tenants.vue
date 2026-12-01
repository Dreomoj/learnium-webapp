<script setup>
import { record } from '@/store/actions';
import { ref, computed } from 'vue';
import { Plus, ArrowUpRight } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import SearchInput from '@/components/SearchInput.vue';
import Progress from '@/components/Progress.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { tenants } from '@/data/mock';
import { toast } from '@/store/toast';
import { tenantMetrics, tierTone, tier } from '@/store/performance';
const sort = ref('top'); const f = ref('all'); const q = ref(''); const add = ref(false); const nt = ref({ name: '', slug: '', plan: 'School', email: '' });
function create() { tenants.unshift({ id: 'tn' + Date.now(), name: nt.value.name, slug: nt.value.slug || nt.value.name.toLowerCase().replace(/\W+/g, ''), city: 'Nigeria', plan: nt.value.plan, status: nt.value.plan === 'Trial' ? 'Trial' : 'Active', learners: 0, seats: 50, active: 0, last: 'Today', mrr: '₦0', tone: 'blue' }); record('Created a tenant', nt.value.name, 'Platform', (() => { const x = tenants[0]; return () => { const i = tenants.indexOf(x); if (i > -1) tenants.splice(i, 1); }; })()); toast(`${nt.value.name} created. Invitation sent to ${nt.value.email}.`); add.value = false; nt.value = { name: '', slug: '', plan: 'School', email: '' }; }
const list = computed(() => tenants.filter((t) => (f.value === 'all' || t.status.toLowerCase().replace(' ', '') === f.value) && (t.name + t.city).toLowerCase().includes(q.value.toLowerCase())).sort((a, b) => sort.value === 'top' ? tenantMetrics(b).score - tenantMetrics(a).score : sort.value === 'low' ? tenantMetrics(a).score - tenantMetrics(b).score : 0));
const tabs = computed(() => [{ key: 'all', label: 'All', count: tenants.length }, { key: 'active', label: 'Active' }, { key: 'trial', label: 'Trial' }, { key: 'pastdue', label: 'Past due' }, { key: 'suspended', label: 'Suspended' }]);
const tone = { Active: 'ok', Trial: 'blue', 'Past due': 'bad', Suspended: 'ink' };
const bar = (t) => (t.active > 80 ? 'green' : t.active > 55 ? 'violet' : 'amber');
</script>
<template>
  <div>
    <PageHeader title="Tenants" sub="Every school, centre and NGO on Learnium.">
      <template #actions><Btn variant="dark" :icon="Plus" @click="add = true">New tenant</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8">
      <div class="flex flex-wrap items-center justify-between gap-3"><Tabs v-model="f" :items="tabs" /><div class="flex w-full gap-2 sm:w-auto"><select v-model="sort" class="input !w-auto" aria-label="Sort tenants"><option value="top">Top performing</option><option value="low">Needs attention</option><option value="none">Default order</option></select><div class="w-full sm:w-[240px]"><SearchInput v-model="q" placeholder="Search tenants" /></div></div></div>
      <div class="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <RouterLink v-for="t in list" :key="t.id" :to="`/admin/tenants/${t.id}`" class="card group p-5 transition hover:shadow-float">
          <div class="flex items-start justify-between"><div class="flex items-center gap-3"><span class="flex h-12 w-12 items-center justify-center rounded-full text-[15px] font-medium" :style="{ background: 'linear-gradient(135deg,#ffd1c4,#d9c8fb)' }">{{ t.name.split(' ').map((w) => w[0]).slice(0, 2).join('') }}</span><div><p class="text-[15px] font-medium tracking-[-0.01em]">{{ t.name }}</p><div class="mt-1 flex items-center gap-1.5"><Pill :tone="tone[t.status]" dot>{{ t.status }}</Pill><Pill :tone="tierTone(tenantMetrics(t).score)">{{ tenantMetrics(t).score }} · {{ tier(tenantMetrics(t).score) }}</Pill></div></div></div><span class="icon-btn h-9 w-9 transition group-hover:bg-ink-deep group-hover:text-white"><ArrowUpRight :size="15" /></span></div>
          <div class="mt-4 flex items-center justify-between rounded-2xl border border-line px-4 py-3 text-[14px]"><span class="text-mute">Learners</span><span class="font-medium">{{ t.learners }}/{{ t.seats }}</span></div>
          <div class="mt-4"><Progress :value="t.active" :tone="bar(t)" /></div>
          <div class="mt-2 flex justify-between text-[12.5px] text-mute"><span>Active percentage</span><span class="font-medium" :class="t.active > 80 ? 'text-ok' : t.active > 55 ? 'text-brand' : 'text-warn'">{{ t.active }}%</span></div>
        </RouterLink>
      </div>
    </div>
    <Modal v-if="add" title="New tenant" sub="The first admin gets an invitation by email." @close="add = false">
      <div class="space-y-4"><Field label="Name"><input v-model="nt.name" class="input" placeholder="Hope Special School" autofocus /></Field><div class="grid grid-cols-2 gap-3"><Field label="Address"><input v-model="nt.slug" class="input" placeholder="hope" /></Field><Field label="Plan"><select v-model="nt.plan" class="input"><option>School</option><option>Custom</option><option>Trial</option></select></Field></div><Field label="First admin email"><input v-model="nt.email" class="input" type="email" /></Field></div>
      <template #footer><Btn variant="light" @click="add = false">Cancel</Btn><Btn :disabled="!nt.name || !/^\S+@\S+\.\S+$/.test(nt.email)" @click="create">Create and invite</Btn></template>
    </Modal>
  </div>
</template>
