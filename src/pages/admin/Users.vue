<script setup>
import { record } from '@/store/actions';
import { ref, computed } from 'vue';
import PageHeader from '@/components/PageHeader.vue';
import SearchInput from '@/components/SearchInput.vue';
import Avatar from '@/components/Avatar.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import { users } from '@/data/mock';
import { toast } from '@/store/toast';
const q = ref('');
const rows = computed(() => users.filter((u) => (u.name + u.email).toLowerCase().includes(q.value.toLowerCase())));
const tone = { Active: 'ok', Invited: 'blue', Locked: 'bad' };
</script>
<template>
  <div>
    <PageHeader title="Users" sub="Find anyone across all tenants." />
    <div class="px-5 sm:px-8"><div class="mb-4 max-w-[340px]"><SearchInput v-model="q" placeholder="Search by name or email" /></div>
      <div class="card overflow-x-auto p-2 sm:p-4"><table class="tbl"><thead><tr><th>Person</th><th>Spaces</th><th>Role</th><th>Last sign-in</th><th>Status</th><th /></tr></thead><tbody><tr v-for="u in rows" :key="u.id"><td><div class="flex items-center gap-3"><Avatar :name="u.name" :size="36" /><div><p class="font-medium">{{ u.name }}</p><p class="text-[12.5px] text-mute">{{ u.email }}</p></div></div></td><td class="text-mute">{{ u.tenants }}</td><td>{{ u.role }}</td><td class="text-mute">{{ u.last }}</td><td><Pill :tone="tone[u.status]" dot>{{ u.status }}</Pill></td><td class="text-right"><Btn v-if="u.status === 'Invited'" variant="ghost" size="sm" @click="record('Resent an invitation', u.email, 'Platform'); toast(`Invitation resent to ${u.email}`)">Resend</Btn><Btn v-if="u.status === 'Locked'" variant="light" size="sm" @click="u.status = 'Active'; record('Unlocked an account', u.email, 'Platform'); toast(`${u.name} unlocked`)">Unlock</Btn><Btn v-else-if="u.status === 'Active'" variant="ghost" size="sm" @click="u.status = 'Locked'; record('Locked an account', u.email, 'Platform'); toast(`${u.name} locked`)">Lock</Btn></td></tr></tbody></table></div>
    </div>
  </div>
</template>
