<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Send } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import Avatar from '@/components/Avatar.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import { waitlist, tenants } from '@/data/mock';
import { record } from '@/store/actions';
import { toast } from '@/store/toast';
const router = useRouter(); const f = ref('all'); const sent = ref([]);
const list = computed(() => waitlist.filter((w) => f.value === 'all' || w.who.toLowerCase() === f.value));
const tabs = [{ key: 'all', label: 'All', count: waitlist.length }, { key: 'school', label: 'Schools' }, { key: 'family', label: 'Families' }];
function invite(w) { sent.value.push(w.id); if (w.who === 'School') tenants.unshift({ id: 'tn' + Date.now(), name: w.name.replace(/^(Mrs?\.|Dr\.) /, '') + ' (new)', slug: w.email.split('@')[1].split('.')[0], city: w.country, plan: 'School', status: 'Trial', learners: 0, seats: 30, active: 0, last: 'Today', mrr: '₦0', tone: 'violet' }); record(w.who === 'School' ? 'Created a tenant from the waitlist' : 'Invited a family', w.email, 'Platform'); toast(w.who === 'School' ? `Tenant created for ${w.name}. Invitation sent.` : `Invitation sent to ${w.email}`); }
</script>
<template>
  <div>
    <PageHeader title="Waitlist" sub="People who asked for early access on learniumai.com." />
    <div class="px-5 sm:px-8"><Tabs v-model="f" :items="tabs" />
      <div class="card mt-4 overflow-x-auto p-2 sm:p-4"><table class="tbl"><thead><tr><th>Name</th><th>Type</th><th>Country</th><th>Main language</th><th>Source</th><th>When</th><th /></tr></thead><tbody><tr v-for="w in list" :key="w.id" class="row-link" tabindex="0" @click="router.push(`/admin/waitlist/${w.id}`)" @keydown.enter="router.push(`/admin/waitlist/${w.id}`)"><td><div class="flex items-center gap-3"><Avatar :name="w.name" :size="36" /><div><p class="font-medium">{{ w.name }}</p><p class="text-[12.5px] text-mute">{{ w.email }}</p></div></div></td><td><Pill :tone="w.who === 'School' ? 'violet' : 'pink'">{{ w.who }}</Pill></td><td>{{ w.country }}</td><td class="text-mute">{{ w.lang }}</td><td class="text-mute">{{ w.src }}</td><td class="text-mute">{{ w.when }}</td><td class="text-right" @click.stop><Pill v-if="sent.includes(w.id) || w.status === 'Invited'" tone="ok" dot>Invited</Pill><Btn v-else variant="light" size="sm" :icon="Send" @click="invite(w)">{{ w.who === 'School' ? 'Create tenant' : 'Invite' }}</Btn></td></tr></tbody></table></div>
    </div>
  </div>
</template>
