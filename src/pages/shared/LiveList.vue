<script setup>
import { ref, computed } from 'vue';
import { Video, Plus, Calendar, Users, Clock, PlayCircle, ArrowRight, Radio } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Tabs from '@/components/Tabs.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import IconChip from '@/components/IconChip.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import Toggle from '@/components/Toggle.vue';
import { session } from '@/store/session';
import { liveSessions, pastSessions, classes } from '@/data/mock';
import { toast } from '@/store/toast';
import { record, download } from '@/store/actions';

const host = computed(() => ['teacher', 'schooladmin'].includes(session.state.role));
const tab = ref('upcoming'); const sched = ref(false);
const form = ref({ title: '', klass: classes[0].name, date: '', time: '11:00', repeat: 'Does not repeat', captions: true, signing: true, record: false });
const tabs = [{ key: 'upcoming', label: 'Upcoming' }, { key: 'past', label: 'Past classes' }];
const prefix = computed(() => (session.user.value.side === 'school' ? '/live/' : '/live/'));
const replay = ref(null);
function save() { const d = form.value.date ? new Date(form.value.date + 'T00:00') : new Date(); const when = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + form.value.time; liveSessions.push({ id: 's' + Date.now(), title: form.value.title || form.value.klass + ': Live class', klass: form.value.klass, host: session.user.value.name, when, mins: 40, state: 'scheduled', attending: 0, tone: 'violet' }); record('Scheduled a live class', form.value.klass); toast('Live class scheduled. Learners and guardians were notified.'); sched.value = false; form.value.title = ''; tab.value = 'upcoming'; }
function transcript(p) { return ['Teacher: Welcome, everyone. Today we practise ' + p.title.split(': ')[1] + '.', 'Teacher: Watch the sign, then try it yourself.', 'Learner: Can you show it slowly?', 'Teacher: Of course. Again, slowly.', 'Teacher: Well done. Practise with your family this week.'].join('\n'); }
function saveTranscript(p) { download(p.title + ' transcript.txt', transcript(p), 'text/plain'); toast('Transcript downloaded'); }
</script>
<template>
  <div>
    <PageHeader title="Live classes" :sub="host ? 'Teach face to face, with captions and signing on for everyone.' : 'Join your class from the browser. No install needed.'">
      <template v-if="host" #actions><Btn variant="light" :icon="Radio" :to="`/live/s2`">Start now</Btn><Btn variant="dark" :icon="Plus" @click="sched = true">Schedule a class</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8">
      <Tabs v-model="tab" :items="tabs" />
      <div v-if="tab === 'upcoming'" class="mt-4 grid gap-3 lg:grid-cols-2">
        <article v-for="s in liveSessions" :key="s.id" class="card flex flex-col gap-4 p-5 transition hover:shadow-soft">
          <div class="flex items-start justify-between gap-3"><div class="flex items-center gap-3"><IconChip :icon="Video" :tone="s.tone" :size="46" /><div><h3 class="text-[16px] font-medium tracking-[-0.02em]">{{ s.title }}</h3><p class="text-[13.5px] text-mute">{{ s.host }} · {{ s.mins }} min</p></div></div><Pill v-if="s.state === 'live'" tone="bad" dot>Live · {{ s.attending }}</Pill><Pill v-else-if="s.state === 'soon'" tone="warn">Starts soon</Pill><Pill v-else>Scheduled</Pill></div>
          <div class="flex items-center justify-between"><span class="flex items-center gap-2 text-[13.5px] text-mute"><Calendar :size="15" />{{ s.when }}</span><Btn :variant="s.state === 'live' ? 'dark' : 'light'" size="sm" :to="`/live/${s.id}`" :icon-right="ArrowRight">{{ host ? (s.state === 'live' ? 'Rejoin' : 'Open room') : s.state === 'live' ? 'Join now' : 'Preview' }}</Btn></div>
        </article>
      </div>
      <div v-else class="mt-4 space-y-3">
        <div v-for="p in pastSessions" :key="p.id" class="card flex flex-wrap items-center gap-4 p-4"><IconChip :icon="PlayCircle" tone="violet" /><div class="min-w-[180px] flex-1"><p class="text-[15px] font-medium">{{ p.title }}</p><p class="text-[13px] text-mute">{{ p.when }} · {{ p.mins }} min · {{ p.attended }} attended</p></div><Pill v-if="p.recorded" tone="blue">Recording and transcript</Pill><Pill v-else>Transcript only</Pill><Btn variant="light" size="sm" @click="replay = p">{{ p.recorded ? 'Watch replay' : 'Read transcript' }}</Btn></div>
      </div>
    </div>

    <Modal v-if="sched" title="Schedule a live class" sub="Learners and guardians get a reminder." @close="sched = false" width="520px">
      <div class="space-y-4">
        <Field label="Title"><input v-model="form.title" class="input" placeholder="Family signs" autofocus /></Field>
        <div class="grid grid-cols-2 gap-3"><Field label="Class"><select v-model="form.klass" class="input"><option v-for="c in classes" :key="c.id">{{ c.name }}</option></select></Field><Field label="Repeat"><select v-model="form.repeat" class="input"><option>Does not repeat</option><option>Every week</option><option>Every weekday</option></select></Field></div>
        <div class="grid grid-cols-2 gap-3"><Field label="Date"><input v-model="form.date" type="date" class="input" /></Field><Field label="Time"><input v-model="form.time" type="time" class="input" /></Field></div>
        <div class="space-y-2.5 rounded-2xl border border-line p-4"><div v-for="o in [['captions', 'Live captions for everyone'], ['signing', 'Signing view of my speech'], ['record', 'Record this class (needs consent)']]" :key="o[0]" class="flex items-center justify-between gap-4 text-[14px]">{{ o[1] }}<Toggle v-model="form[o[0]]" :label="o[1]" /></div></div>
      </div>
      <template #footer><Btn variant="light" @click="sched = false">Cancel</Btn><Btn :disabled="!form.title" @click="save">Schedule</Btn></template>
    </Modal>
    <Modal v-if="replay" :title="replay.title" :sub="replay.when + ' · ' + replay.mins + ' min'" @close="replay = null" width="560px"><div v-if="replay.recorded" class="mb-4 flex h-[200px] items-center justify-center rounded-2xl bg-ink-deep text-white"><PlayCircle :size="44" /></div><pre class="whitespace-pre-wrap rounded-2xl bg-wash p-4 font-sans text-[14px] leading-relaxed">{{ transcript(replay) }}</pre><template #footer><Btn variant="light" @click="saveTranscript(replay)">Download transcript</Btn><Btn @click="replay = null">Close</Btn></template></Modal>
</div>
</template>
