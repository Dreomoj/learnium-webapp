<script setup>
import { ref, computed } from 'vue';
import AuditDrawer from '@/components/AuditDrawer.vue';
import { canRevert } from '@/store/actions';
import { Download } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import SearchInput from '@/components/SearchInput.vue';
import Btn from '@/components/Btn.vue';
import Avatar from '@/components/Avatar.vue';
import Pill from '@/components/Pill.vue';
import { audit } from '@/data/mock';
import { toast } from '@/store/toast';
import { download, toCsv, record } from '@/store/actions';
const q = ref(''); const sel = ref(null); const ask = ref(false);
function exportCsv() { download('audit-log.csv', toCsv(rows.value.map(({ who, action, target, when, ip }) => ({ Who: who, Action: action, Target: target, When: when, IP: ip }))), 'text/csv'); record('Exported the audit log', `${rows.value.length} entries`); toast('audit-log.csv downloaded'); }
const extra = [{ id: 'x1', who: 'Dami Jones', action: 'Suspended a tenant', target: 'Kings College Annex', when: '3 weeks ago', ip: '41.58.12.4', tenant: 'Platform' }, { id: 'x2', who: 'Ola Martins', action: 'Started support access', target: 'Hope Special School', when: 'Yesterday', ip: '41.58.12.9', tenant: 'Hope Special School' }, { id: 'x3', who: 'Chinedu Anya', action: 'Approved a clip', target: 'Sister (Family)', when: 'Yesterday', ip: '41.58.12.20', tenant: 'Platform' }];
const all = computed(() => [...audit, ...extra]);
const rows = computed(() => all.value.filter((a) => (a.who + a.action + a.target + a.tenant).toLowerCase().includes(q.value.toLowerCase())));
</script>
<template>
  <div>
    <PageHeader title="Audit log" sub="Every privileged action on the platform. Append only.">
      <template #actions><Btn variant="light" :icon="Download" @click="exportCsv()">Export</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8"><div class="mb-4 max-w-[320px]"><SearchInput v-model="q" placeholder="Search the log" /></div><div class="card overflow-x-auto p-2 sm:p-4"><table class="tbl"><thead><tr><th>Who</th><th>Action</th><th>Target</th><th>Space</th><th>When</th><th>IP</th><th /></tr></thead><tbody><tr v-for="a in rows" :key="a.id" class="row-link" tabindex="0" @click="sel = a; ask = false" @keydown.enter="sel = a; ask = false"><td><div class="flex items-center gap-3"><Avatar :name="a.who" :size="30" /><span class="font-medium">{{ a.who }}</span></div></td><td>{{ a.action }} <Pill v-if="a.reverted" tone="ink" class="ml-1">Reverted</Pill></td><td class="text-mute">{{ a.target }}</td><td><Pill :tone="a.tenant === 'Platform' ? 'violet' : 'ink'">{{ a.tenant }}</Pill></td><td class="text-mute">{{ a.when }}</td><td class="text-soft">{{ a.ip }}</td><td class="text-right" @click.stop><Btn v-if="canRevert(a)" variant="light" size="sm" @click="sel = a; ask = true">Revert</Btn></td></tr></tbody></table></div></div>
  <AuditDrawer v-if="sel" :key="sel.id + ask" :entry="sel" :ask="ask" :admin="true" @close="sel = null" />
  </div>
</template>
