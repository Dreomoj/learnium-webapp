<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Plus } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import SearchInput from '@/components/SearchInput.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { contentItems, contentCategories } from '@/data/mock';
import { session } from '@/store/session';
import { record } from '@/store/actions';
import { toast } from '@/store/toast';
const router = useRouter();
const f = ref('all'); const level = ref('all'); const q = ref('');
const tone = { Published: 'ok', 'In review': 'warn', 'Changes requested': 'bad', Draft: 'ink', Archived: 'ink' };
const key = (s) => s.toLowerCase().replace(/\s/g, '');
const list = computed(() => contentItems.filter((l) => (f.value === 'all' ? l.status !== 'Archived' : key(l.status) === f.value) && (level.value === 'all' || l.level === level.value) && (l.title + l.category).toLowerCase().includes(q.value.toLowerCase())));
const count = (s) => contentItems.filter((l) => l.status === s).length;
const tabs = computed(() => [{ key: 'all', label: 'All', count: contentItems.filter((l) => l.status !== 'Archived').length }, { key: 'published', label: 'Published', count: count('Published') }, { key: 'inreview', label: 'In review', count: count('In review') }, { key: 'changesrequested', label: 'Changes requested', count: count('Changes requested') }, { key: 'draft', label: 'Drafts', count: count('Draft') }, { key: 'archived', label: 'Archived', count: count('Archived') }]);
const clips = (l) => `${l.signs.filter((s) => s.clip).length}/${l.signs.length}`;
const go = (l) => router.push(`/admin/content/${l.id}`);

const add = ref(false); const n = ref({ title: '', level: 'Basic', category: 'Everyday', description: '' });
const tones = ['peach', 'pink', 'violet', 'sky', 'blue'];
function create() {
  const who = session.user.value?.name || 'You';
  const item = { id: 'c' + Date.now(), title: n.value.title.trim(), level: n.value.level, category: n.value.category, description: n.value.description.trim(), status: 'Draft', tone: tones[contentItems.length % 5], v: 1, owner: who, updated: 'Today', nslReviewed: false, signs: [], comments: [], history: [{ v: 1, by: who, when: 'Today', action: 'Created', note: 'Draft started' }] };
  contentItems.unshift(item); record('Created a lesson', item.title, 'Platform'); toast(`${item.title} created as a draft`); add.value = false; n.value = { title: '', level: 'Basic', category: 'Everyday', description: '' }; router.push(`/admin/content/${item.id}`);
}
</script>
<template>
  <div>
    <PageHeader title="Content library" sub="Shared lessons. Nothing reaches learners until deaf NSL signers approve it.">
      <template #actions><Btn variant="light" to="/admin/review">Review queue</Btn><Btn variant="dark" :icon="Plus" @click="add = true">New lesson</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8">
      <div class="flex flex-wrap items-center justify-between gap-3"><Tabs v-model="f" :items="tabs" />
        <div class="flex w-full gap-2 sm:w-auto"><select v-model="level" class="input h-10 w-[150px]" aria-label="Level"><option value="all">All levels</option><option>Basic</option><option>Intermediate</option><option>Expert</option></select><div class="flex-1 sm:w-[240px]"><SearchInput v-model="q" placeholder="Search lessons" /></div></div></div>
      <div class="card mt-4 overflow-x-auto p-2 sm:p-4">
        <table class="tbl"><thead><tr><th>Lesson</th><th>Level</th><th>Clips recorded</th><th>Version</th><th>Owner</th><th>Updated</th><th>Status</th></tr></thead>
          <tbody><tr v-for="l in list" :key="l.id" class="row-link" tabindex="0" @click="go(l)" @keydown.enter="go(l)"><td><p class="font-medium">{{ l.title }}</p><p class="text-[12.5px] text-mute">{{ l.category }} · {{ l.signs.length }} signs</p></td><td>{{ l.level }}</td><td :class="l.signs.length && l.signs.every((s) => s.clip) ? '' : 'text-warn'">{{ clips(l) }}</td><td class="text-mute">v{{ l.v }}</td><td class="text-mute">{{ l.owner }}</td><td class="text-mute">{{ l.updated }}</td><td><Pill :tone="tone[l.status]" dot>{{ l.status }}</Pill></td></tr></tbody></table>
        <p v-if="!list.length" class="py-14 text-center text-[14px] text-mute">No lessons match.</p>
      </div>
    </div>
    <Modal v-if="add" title="New lesson" sub="Starts as a draft. Add signs and clips on the next page." @close="add = false">
      <div class="space-y-4"><Field label="Title"><input v-model="n.title" class="input" placeholder="Days of the week" autofocus /></Field><div class="grid grid-cols-2 gap-3"><Field label="Level"><select v-model="n.level" class="input"><option>Basic</option><option>Intermediate</option><option>Expert</option></select></Field><Field label="Category"><select v-model="n.category" class="input"><option v-for="c in contentCategories" :key="c">{{ c }}</option></select></Field></div><Field label="Description" hint="Shown to learners and reviewers."><textarea v-model="n.description" class="input" rows="3" /></Field></div>
      <template #footer><Btn variant="light" @click="add = false">Cancel</Btn><Btn :disabled="!n.title.trim()" @click="create">Create draft</Btn></template>
    </Modal>
  </div>
</template>
