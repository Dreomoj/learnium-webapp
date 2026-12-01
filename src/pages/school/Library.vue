<script setup>
import { snap } from '@/store/actions';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Plus, Layers, Upload } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import SignClip from '@/components/SignClip.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { library, reviewQueue } from '@/data/mock';
import { record } from '@/store/actions';
import { toast } from '@/store/toast';
import { session } from '@/store/session';
const router = useRouter(); const f = ref('all'); const add = ref(false); const consent = ref(false); const title = ref(''); const lvl = ref('Basic'); const clips = ref([]);
function pickClips(e) { clips.value = [...e.target.files].filter((f) => f.type.startsWith('video/')); if (!clips.value.length) toast('Choose video files (MP4 or MOV)', 'bad'); }
function saveDraft() { library.unshift({ id: 'lb' + Date.now(), title: title.value, level: lvl.value, signs: clips.value.length || 0, kind: 'Private', status: 'Draft', tone: ['pink', 'blue', 'violet', 'sky'][library.length % 4] }); record('Created a school lesson', title.value); toast('Draft saved'); add.value = false; title.value = ''; clips.value = []; consent.value = false; }
function propose(l) { l.status = 'In review'; reviewQueue.push({ id: 'r' + Date.now(), sign: l.title, lesson: l.title, signer: 'Greenfield Academy (consent recorded)', flags: 0, status: 'In review', note: 'Proposed by Greenfield Academy.', tone: l.tone }); record('Proposed a lesson for the shared library', l.title); toast('Proposed to the Learnium review team'); }
function remove(l) { const i0 = library.indexOf(l); library.splice(i0, 1); record('Deleted a school lesson', l.title, undefined, () => library.splice(i0, 0, l)); toast('Lesson deleted'); }
const list = computed(() => library.filter((l) => f.value === 'all' || l.kind.toLowerCase() === f.value));
const tabs = [{ key: 'all', label: 'All' }, { key: 'shared', label: 'Shared by Learnium' }, { key: 'private', label: 'Our school' }];
</script>
<template>
  <div>
    <PageHeader title="Library" sub="Lessons from Learnium, reviewed by fluent deaf signers, and your school's own.">
      <template #actions><Btn variant="dark" :icon="Plus" @click="add = true">New school lesson</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8"><Tabs v-model="f" :items="tabs" />
      <div class="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><article v-for="l in list" :key="l.id" class="card cursor-pointer overflow-hidden transition hover:-translate-y-0.5 hover:shadow-float" tabindex="0" @click="router.push(`/school/library/${l.id}`)" @keydown.enter="router.push(`/school/library/${l.id}`)"><div class="h-[150px] p-3"><SignClip :tone="l.tone" rounded="18px" /></div><div class="px-5 pb-5 pt-1"><div class="flex items-center justify-between"><Pill :tone="l.kind === 'Shared' ? 'blue' : 'violet'">{{ l.kind }}</Pill><Pill :tone="l.status === 'Approved' ? 'ok' : l.status === 'Draft' ? 'ink' : 'warn'" dot>{{ l.status }}</Pill></div><h3 class="mt-3 text-[17px] font-medium tracking-[-0.02em]">{{ l.title }}</h3><p class="text-[13.5px] text-mute">{{ l.level }} · {{ l.signs }} signs</p><div class="mt-4 flex flex-wrap gap-2" @click.stop><Btn variant="light" size="sm" to="/school/assignments">Assign</Btn><Btn v-if="l.kind === 'Private' && l.status === 'Draft'" variant="ghost" size="sm" @click="propose(l)">Propose for shared library</Btn><Btn v-if="l.kind === 'Private'" variant="ghost" size="sm" class="!text-bad" @click="remove(l)">Delete</Btn></div></div></article></div>
    </div>
    <Modal v-if="add" title="New school lesson" sub="Private to your school until Learnium reviews it." @close="add = false">
      <div class="space-y-4"><Field label="Lesson title"><input v-model="title" class="input" placeholder="Greenfield places" autofocus /></Field><Field label="Level"><select v-model="lvl" class="input"><option>Basic</option><option>Intermediate</option><option>Expert</option></select></Field><label class="flex cursor-pointer flex-col items-center rounded-[22px] border border-dashed border-line px-5 py-8 text-center transition hover:bg-wash"><Upload :size="22" class="text-soft" /><p class="mt-2 text-[14px] font-medium">{{ clips.length ? clips.length + ' clip(s) chosen' : 'Add sign clips' }}</p><p class="text-[12.5px] text-mute">{{ clips.length ? clips.map((c) => c.name).join(', ') : 'MP4 or MOV, up to 100 MB each' }}</p><input type="file" accept="video/*" multiple class="sr-only" @change="pickClips" /></label><label class="flex items-start gap-3 text-[13.5px] text-mute"><input v-model="consent" type="checkbox" class="mt-0.5 h-4 w-4 accent-[#2557e8]" />Every person who signs in these clips has agreed to be recorded and shown to learners.</label></div>
      <template #footer><Btn variant="light" @click="add = false">Cancel</Btn><Btn :disabled="!consent || !title" @click="saveDraft">Save draft</Btn></template>
    </Modal>
  </div>
</template>
