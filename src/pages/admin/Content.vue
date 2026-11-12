<script setup>
import { ref, computed } from 'vue';
import { Plus, Trash2, History } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import SearchInput from '@/components/SearchInput.vue';
import SignClip from '@/components/SignClip.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { library, lessons, reviewQueue } from '@/data/mock';
import { toast } from '@/store/toast';
import { record } from '@/store/actions';
import { ref as r } from 'vue';

const items = ref([...library.filter((l) => l.kind === 'Shared').map((l) => ({ ...l, v: 3 })), ...lessons.slice(3, 6).map((l) => ({ id: l.id, title: l.title, level: 'Basic', signs: l.words.length * 2, kind: 'Shared', status: 'Draft', tone: l.tone, v: 1 }))]);
const f = ref('all'); const q = ref('');
const list = computed(() => items.value.filter((l) => (f.value === 'all' || l.level.toLowerCase() === f.value) && l.title.toLowerCase().includes(q.value.toLowerCase())));
const tabs = [{ key: 'all', label: 'All' }, { key: 'basic', label: 'Basic' }, { key: 'intermediate', label: 'Intermediate' }, { key: 'expert', label: 'Expert' }];
const tones = ['peach', 'pink', 'violet', 'sky', 'blue'];

const edit = ref(null); const isNew = ref(false); const hist = ref(null);
function open(l) { isNew.value = !l; edit.value = l ? { ...l } : { id: 'n' + Date.now(), title: '', level: 'Basic', signs: 8, kind: 'Shared', status: 'Draft', tone: tones[items.value.length % 5], v: 1 }; }
function save(sendReview) {
  const l = edit.value;
  if (isNew.value) { items.value.unshift(l); } else { const i = items.value.findIndex((x) => x.id === l.id); l.v = items.value[i].v + 1; items.value[i] = l; }
  if (sendReview) { l.status = 'In review'; reviewQueue.push({ id: 'r' + Date.now(), sign: l.title, lesson: l.title, signer: 'Content team', flags: 0, status: 'In review', note: `New version v${l.v} sent for review.`, tone: l.tone }); }
  record(isNew.value ? 'Created a lesson' : 'Edited a lesson', l.title, 'Platform'); toast(sendReview ? `${l.title} sent to the review queue` : `${l.title} saved as a draft`); edit.value = null;
}
function retire() { items.value = items.value.filter((x) => x.id !== edit.value.id); record('Retired a lesson', edit.value.title, 'Platform'); toast('Lesson retired'); edit.value = null; }
const versions = (l) => Array.from({ length: l.v }, (_, i) => ({ v: l.v - i, by: ['Chinedu A.', 'Amina S.', 'Dami J.'][i % 3], when: i === 0 ? 'Latest' : `${i * 9 + 2} days ago`, note: i === l.v - 1 ? 'First version' : 'Re-recorded and reviewed' }));
</script>
<template>
  <div>
    <PageHeader title="Content library" sub="Shared lessons. Nothing reaches learners until deaf signers approve it.">
      <template #actions><Btn variant="dark" :icon="Plus" @click="open(null)">New lesson</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8"><div class="flex flex-wrap items-center justify-between gap-3"><Tabs v-model="f" :items="tabs" /><div class="w-full sm:w-[260px]"><SearchInput v-model="q" placeholder="Search lessons" /></div></div>
      <div class="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><article v-for="l in list" :key="l.id" class="card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-float"><div class="h-[130px] p-3"><SignClip :tone="l.tone" rounded="18px" /></div><div class="px-5 pb-5 pt-1"><div class="flex items-center justify-between"><span class="text-[12.5px] text-mute">{{ l.level }} · v{{ l.v }}</span><Pill :tone="l.status === 'Approved' ? 'ok' : l.status === 'In review' ? 'warn' : 'ink'" dot>{{ l.status }}</Pill></div><h3 class="mt-2 text-[17px] font-medium tracking-[-0.02em]">{{ l.title }}</h3><p class="text-[13.5px] text-mute">{{ l.signs }} signs</p><div class="mt-4 flex gap-2"><Btn variant="light" size="sm" @click="open(l)">Edit</Btn><Btn variant="ghost" size="sm" :icon="History" @click="hist = l">History</Btn></div></div></article></div>
      <p v-if="!list.length" class="py-16 text-center text-[14px] text-mute">No lessons match.</p>
    </div>
    <Modal v-if="edit" :title="isNew ? 'New lesson' : `Edit ${edit.title}`" sub="Saving a live lesson creates a new version. Assignments keep working." @close="edit = null">
      <div class="space-y-4"><Field label="Title"><input v-model="edit.title" class="input" autofocus /></Field><div class="grid grid-cols-2 gap-3"><Field label="Level"><select v-model="edit.level" class="input"><option>Basic</option><option>Intermediate</option><option>Expert</option></select></Field><Field label="Number of signs"><input v-model.number="edit.signs" type="number" min="1" class="input" /></Field></div></div>
      <template #footer><Btn v-if="!isNew" variant="danger" class="mr-auto" @click="retire">Retire</Btn><Btn variant="light" :disabled="!edit.title" @click="save(false)">Save draft</Btn><Btn variant="dark" :disabled="!edit.title" @click="save(true)">Send for review</Btn></template>
    </Modal>
    <Modal v-if="hist" :title="`${hist.title} history`" @close="hist = null">
      <ol class="space-y-3"><li v-for="v in versions(hist)" :key="v.v" class="flex items-center gap-3 rounded-2xl border border-line p-3.5"><span class="flex h-9 w-9 items-center justify-center rounded-full bg-tint text-[13px] font-medium text-brand">v{{ v.v }}</span><div class="min-w-0 flex-1"><p class="text-[14px] font-medium">{{ v.note }}</p><p class="text-[12.5px] text-mute">{{ v.by }} · {{ v.when }}</p></div><Btn v-if="v.v !== hist.v" variant="light" size="sm" @click="toast(`Restored v${v.v} as a draft`); hist = null">Restore</Btn></li></ol>
    </Modal>
  </div>
</template>
