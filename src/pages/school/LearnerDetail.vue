<script setup>
import { snap } from '@/store/actions';
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { Flame, Target, TrendingUp, Mail, ArrowRightLeft, StickyNote } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Stat from '@/components/Stat.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Progress from '@/components/Progress.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { learners, classes, audit } from '@/data/mock';
import { enrol, unenrol, makePrimary, moveTo } from '@/store/assign';
import { enrolled, classMetrics } from '@/store/performance';
import { record } from '@/store/actions';
import { toast } from '@/store/toast';
const route = useRoute();
const l = computed(() => learners.find((x) => x.id === route.params.id) || learners[0]);
const move = ref(false); const target = ref(''); const msg = ref(false); const body = ref(''); const note = ref('');
const events = computed(() => audit.filter((a) => (a.target || '').includes(l.value.name)).slice(0, 5));
function doMove() { moveTo(l.value, target.value); move.value = false; }
const cls = computed(() => enrolled(l.value)); const addCls = ref(false); const addForm = ref({ cls: '', primary: false });
const free = computed(() => classes.filter((c) => !cls.value.includes(c.name)));
function doAdd() { enrol(l.value, addForm.value.cls, { primary: addForm.value.primary }); addCls.value = false; }
const klass = (n) => classes.find((c) => c.name === n);
function send() { record('Messaged a guardian', `${l.value.guardian} about ${l.value.name}`); toast(`Message sent to ${l.value.guardian}`); msg.value = false; body.value = ''; }
function toggleFlag() { const x = l.value; const was = x.status; x.status = x.status === 'On track' ? 'Needs attention' : 'On track'; record('Changed learner status', `${x.name}: ${x.status}`, undefined, () => { x.status = was; }); toast(`Marked ${l.value.status.toLowerCase()}`); }
</script>
<template>
  <div>
    <PageHeader :title="l.name" :sub="`${l.klass} · Guardian: ${l.guardian}`" back="/school/people">
      <template #actions><Pill :tone="l.status === 'On track' ? 'ok' : 'warn'" dot>{{ l.status }}</Pill><Btn variant="light" :icon="Mail" @click="msg = true">Message guardian</Btn><Btn variant="light" :icon="ArrowRightLeft" @click="target = l.klass; move = true">Move class</Btn><Btn variant="dark" @click="toggleFlag">{{ l.status === 'On track' ? 'Flag for attention' : 'Mark on track' }}</Btn></template>
    </PageHeader>
    <div class="grid gap-4 px-5 sm:px-8 md:grid-cols-3">
      <Stat title="Level progress" :value="l.pct" sub="%" :icon="TrendingUp" tone="green"><Progress class="w-24" :value="l.pct" tone="green" /></Stat>
      <Stat title="Accuracy" :value="l.accuracy" sub="%" :icon="Target" tone="blue" />
      <Stat title="Streak" :value="l.streak" sub="days" :icon="Flame" tone="peach" />
      <Card class="col-span-full" title="Classes" :icon="Users" tone="violet"><template #action><Btn size="sm" variant="dark" :disabled="!free.length" @click="addForm = { cls: free[0]?.name, primary: false }; addCls = true">Add to a class</Btn></template>
        <ul v-if="cls.length" class="grid gap-3 md:grid-cols-2"><li v-for="n in cls" :key="n" class="flex flex-wrap items-center gap-3 rounded-2xl border border-line p-3.5"><div class="min-w-0 flex-1"><RouterLink v-if="klass(n)" :to="`/school/classes/${klass(n).id}`" class="link text-[14.5px] font-medium">{{ n }}</RouterLink><span v-else class="text-[14.5px] font-medium">{{ n }}</span><p v-if="klass(n)" class="text-[12.5px] text-mute">{{ klass(n).teacher }} · {{ classMetrics(klass(n)).progress }}% progress</p></div><Pill v-if="n === l.klass" tone="blue">Main class</Pill><Btn v-else variant="ghost" size="sm" @click="makePrimary(l, n)">Make main</Btn><Btn variant="ghost" size="sm" class="!text-bad" @click="unenrol(l, n)">Remove</Btn></li></ul>
        <p v-else class="text-[14px] text-mute">Not in any class yet.</p></Card>
      <Card class="md:col-span-2" title="Recent activity" :icon="Flame" tone="peach"><ul v-if="events.length" class="space-y-3 text-[14px]"><li v-for="a in events" :key="a.id" class="flex items-center justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0"><span>{{ a.action }}</span><span class="text-[12.5px] text-soft">{{ a.when }}</span></li></ul><p v-else class="text-[14px] text-mute">Last active: {{ l.last }}. Nothing else to show yet.</p></Card>
      <Card title="Teacher note" :icon="StickyNote" tone="amber"><textarea v-model="note" class="input" rows="4" placeholder="Add a private note" /><div class="mt-3"><Btn size="sm" variant="light" :disabled="!note" @click="record('Added a learner note', l.name); toast('Note saved'); note = ''">Save note</Btn></div></Card>
    </div>
    <Modal v-if="move" title="Move class" :sub="l.name" @close="move = false">
      <Field label="New class"><select v-model="target" class="input"><option v-for="c in classes" :key="c.id">{{ c.name }}</option></select></Field>
      <template #footer><Btn variant="light" @click="move = false">Cancel</Btn><Btn @click="doMove">Move</Btn></template>
    </Modal>
    <Modal v-if="addCls" title="Add to a class" :sub="l.name" @close="addCls = false"><div class="space-y-4"><Field label="Class"><select v-model="addForm.cls" class="input"><option v-for="c in free" :key="c.id" :value="c.name">{{ c.name }} ({{ c.teacher }})</option></select></Field><label class="flex items-center gap-2.5 text-[14px]"><input v-model="addForm.primary" type="checkbox" class="h-4 w-4 accent-[#2557e8]">Make this their main class</label></div><template #footer><Btn variant="light" @click="addCls = false">Cancel</Btn><Btn :disabled="!addForm.cls" @click="doAdd">Add to class</Btn></template></Modal>
    <Modal v-if="msg" title="Message guardian" :sub="l.guardian" @close="msg = false">
      <Field label="Message"><textarea v-model="body" class="input" rows="4" /></Field>
      <template #footer><Btn variant="light" @click="msg = false">Cancel</Btn><Btn :disabled="!body.trim()" @click="send">Send</Btn></template>
    </Modal>
  </div>
</template>
