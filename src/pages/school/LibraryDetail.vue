<script setup>
import { snap } from '@/store/actions';
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ClipboardCheck, Send, Trash2, Layers } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import SignClip from '@/components/SignClip.vue';
import { library, contentItems, reviewQueue } from '@/data/mock';
import { record } from '@/store/actions';
import { toast } from '@/store/toast';
const route = useRoute(); const router = useRouter();
const l = computed(() => library.find((x) => x.id === route.params.id) || library[0]);
const shared = computed(() => l.value.kind === 'Shared');
const source = computed(() => contentItems.find((c) => c.title === l.value.title));
const signs = computed(() => source.value ? source.value.signs.map((s) => s.word) : Array.from({ length: l.value.signs }, (_, i) => `Sign ${i + 1}`));
const sel = ref(0);
function propose() { l.value.status = 'In review'; reviewQueue.push({ id: 'r' + Date.now(), sign: l.value.title, lesson: l.value.title, signer: 'Greenfield Academy (consent recorded)', flags: 0, status: 'In review', note: 'Proposed by Greenfield Academy.', tone: l.value.tone }); record('Proposed a lesson for the shared library', l.value.title); toast('Proposed to the Learnium review team'); }
const del = ref(false);
function remove() { const x = l.value; const i0 = library.indexOf(x); library.splice(i0, 1); record('Deleted a school lesson', x.title, undefined, () => library.splice(i0, 0, x)); toast('Lesson deleted'); router.push('/school/library'); }
</script>
<template>
  <div>
    <PageHeader :title="l.title" :sub="`${l.level} · ${l.signs} signs · ${shared ? 'Shared by Learnium' : 'Our school'}`" back="/school/library">
      <template #actions><Pill :tone="l.status === 'Approved' ? 'ok' : l.status === 'Draft' ? 'ink' : 'warn'" dot>{{ l.status }}</Pill><Btn variant="dark" :icon="ClipboardCheck" to="/school/assignments">Assign to a class</Btn><Btn v-if="!shared && l.status === 'Draft'" variant="light" :icon="Send" @click="propose">Propose for shared library</Btn><Btn v-if="!shared" variant="danger" :icon="Trash2" @click="del = true">Delete</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 lg:grid-cols-[1fr_360px]">
      <Card title="Signs in this lesson" :icon="Layers" tone="violet"><ul class="grid gap-2 sm:grid-cols-2"><li v-for="(s, i) in signs" :key="s + i"><button class="flex w-full items-center gap-3 rounded-2xl border p-3 text-left text-[14px] transition" :class="sel === i ? 'border-brand/40 bg-tint/40' : 'border-line hover:bg-wash'" @click="sel = i"><span class="flex h-8 w-8 items-center justify-center rounded-full bg-wash text-[12.5px] text-mute">{{ i + 1 }}</span>{{ s }}</button></li></ul><p v-if="!signs.length" class="text-[14px] text-mute">No clips yet.</p></Card>
      <div class="card p-3"><div class="h-[240px]"><SignClip :tone="l.tone" playing rounded="22px" /></div><p class="mt-3 px-2 text-[14px] font-medium">{{ signs[sel] || l.title }}</p><p class="px-2 pb-2 text-[12.5px] text-mute">Preview clip. {{ shared ? 'Approved by deaf NSL signers.' : 'Recorded with consent from everyone who signs.' }}</p></div>
    </div>
    <Modal v-if="del" :title="`Delete ${l.title}?`" @close="del = false"><p class="text-[14px] text-mute">Assignments that use it keep working, but you will not be able to assign it again.</p><template #footer><Btn variant="light" @click="del = false">Cancel</Btn><Btn variant="danger" @click="remove">Delete</Btn></template></Modal>
  </div>
</template>
