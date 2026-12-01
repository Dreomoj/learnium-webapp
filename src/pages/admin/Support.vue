<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { LifeBuoy } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import SearchInput from '@/components/SearchInput.vue';
import Pill from '@/components/Pill.vue';
import { supportTickets } from '@/data/mock';
const router = useRouter();
const f = ref('open'); const q = ref('');
const count = (s) => supportTickets.filter((t) => t.state === s).length;
const tabs = computed(() => [{ key: 'open', label: 'Open', count: count('Open') }, { key: 'waiting', label: 'Waiting on school', count: count('Waiting') }, { key: 'resolved', label: 'Resolved', count: count('Resolved') }, { key: 'all', label: 'All', count: supportTickets.length }]);
const list = computed(() => supportTickets.filter((t) => (f.value === 'all' || t.state.toLowerCase() === f.value) && (t.subject + t.tenant + t.from).toLowerCase().includes(q.value.toLowerCase())));
const sTone = { Open: 'warn', Waiting: 'blue', Resolved: 'ok' };
const pTone = { Urgent: 'bad', High: 'warn', Medium: 'blue', Low: 'ink' };
const go = (t) => router.push(`/admin/support/${t.id}`);
</script>
<template>
  <div>
    <PageHeader title="Support" sub="Tickets raised inside the app arrive with the school, role and page." />
    <div class="px-5 sm:px-8">
      <div class="flex flex-wrap items-center justify-between gap-3"><Tabs v-model="f" :items="tabs" /><div class="w-full sm:w-[280px]"><SearchInput v-model="q" placeholder="Search tickets" /></div></div>
      <div class="card mt-4 overflow-x-auto p-2 sm:p-4"><table class="tbl"><thead><tr><th>Ticket</th><th>School</th><th>Category</th><th>Priority</th><th>Assigned to</th><th>Opened</th><th>Status</th></tr></thead>
        <tbody><tr v-for="t in list" :key="t.id" class="row-link" tabindex="0" @click="go(t)" @keydown.enter="go(t)"><td><div class="flex items-center gap-3"><LifeBuoy :size="16" class="shrink-0 text-soft" /><div><p class="font-medium">{{ t.subject }}</p><p class="text-[12.5px] text-mute">{{ t.from }} · {{ t.role }}</p></div></div></td><td>{{ t.tenant }}</td><td class="text-mute">{{ t.category }}</td><td><Pill :tone="pTone[t.priority]">{{ t.priority }}</Pill></td><td class="text-mute">{{ t.assignee }}</td><td class="text-mute">{{ t.when }}</td><td><Pill :tone="sTone[t.state]" dot>{{ t.state }}</Pill></td></tr></tbody></table>
        <p v-if="!list.length" class="py-14 text-center text-[14px] text-mute">No tickets here.</p></div>
    </div>
  </div>
</template>
