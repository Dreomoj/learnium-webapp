<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { Users, ClipboardCheck, Video, UserPlus, Copy, Flame } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import Card from '@/components/Card.vue';
import Avatar from '@/components/Avatar.vue';
import Progress from '@/components/Progress.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import SearchInput from '@/components/SearchInput.vue';
import Stat from '@/components/Stat.vue';
import Modal from '@/components/Modal.vue';
import Toggle from '@/components/Toggle.vue';
import { classes, learners, assignments } from '@/data/mock';
async function copy() { try { await navigator.clipboard.writeText('KQ4M7Z'); toast('Code copied'); } catch { toast('Copy failed. The code is KQ4M7Z', 'bad'); } }
import { toast } from '@/store/toast';
const route = useRoute();
const k = computed(() => classes.find((c) => c.id === route.params.id) || classes[0]);
const roster = computed(() => learners.filter((l) => l.klass === k.value.name || (!learners.some((x) => x.klass === k.value.name) && true)).slice(0, 10));
const tab = ref('roster'); const q = ref(''); const add = ref(false); const joinOn = ref(true);
const tabs = [{ key: 'roster', label: 'Roster' }, { key: 'work', label: 'Assignments' }, { key: 'activity', label: 'Activity' }];
const rows = computed(() => roster.value.filter((l) => l.name.toLowerCase().includes(q.value.toLowerCase())));
const work = computed(() => assignments.filter((a) => a.target === k.value.name).length ? assignments.filter((a) => a.target === k.value.name) : assignments.slice(0, 2));
</script>
<template>
  <div>
    <PageHeader :title="k.name" :sub="`${k.level} · ${k.term} · Taught by ${k.teacher}`" back="/school/classes">
      <template #actions><Btn variant="light" :icon="Video" :to="'/live/s1'">Start live class</Btn><Btn variant="dark" :icon="UserPlus" @click="add = true">Add learners</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8">
      <div class="grid gap-4 md:grid-cols-3"><Stat title="Learners" :value="k.learners" :icon="Users" tone="blue" /><Stat title="Active this week" :value="k.active" :sub="`of ${k.learners}`" :icon="Flame" tone="peach" /><Stat title="Term progress" :value="k.progress" sub="%" :icon="ClipboardCheck" tone="green"><Progress class="w-24" :value="k.progress" tone="green" /></Stat></div>
      <div class="mt-5"><Tabs v-model="tab" :items="tabs" /></div>
      <div v-if="tab === 'roster'" class="card mt-4 overflow-hidden p-2 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-3 p-2"><div class="w-full sm:w-[280px]"><SearchInput v-model="q" placeholder="Search learners" /></div><span class="text-[13px] text-mute">{{ rows.length }} learners</span></div>
        <div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Learner</th><th>Level progress</th><th>Accuracy</th><th>Streak</th><th>Last active</th><th>Status</th></tr></thead><tbody><tr v-for="l in rows" :key="l.id"><td><div class="flex items-center gap-3"><Avatar :name="l.name" :size="36" /><div><p class="font-medium">{{ l.name }}</p><p class="text-[12.5px] text-mute">{{ l.guardian }}</p></div></div></td><td class="w-[180px]"><div class="flex items-center gap-3"><Progress :value="l.pct" :tone="l.pct > 60 ? 'green' : l.pct > 30 ? 'blue' : 'amber'" /><span class="w-9 text-[12.5px] text-mute">{{ l.pct }}%</span></div></td><td>{{ l.accuracy }}%</td><td>{{ l.streak }} d</td><td class="text-mute">{{ l.last }}</td><td><Pill :tone="l.status === 'On track' ? 'ok' : 'bad'" dot>{{ l.status }}</Pill></td></tr></tbody></table></div>
      </div>
      <div v-else-if="tab === 'work'" class="mt-4 space-y-3"><div v-for="a in work" :key="a.id" class="card flex flex-wrap items-center gap-4 p-4"><div class="min-w-[180px] flex-1"><p class="text-[15px] font-medium">{{ a.title }}</p><p class="text-[13px] text-mute">Lesson: {{ a.lesson }}</p></div><div class="w-[200px]"><div class="mb-1.5 flex justify-between text-[12.5px] text-mute"><span>{{ a.done }} of {{ a.total }} done</span></div><Progress :value="(a.done / a.total) * 100" :tone="a.tone" /></div><Pill :tone="a.status === 'Overdue' ? 'bad' : 'blue'">{{ a.status }}</Pill></div></div>
      <div v-else class="mt-4"><Card title="Recent activity" :icon="Flame" tone="peach"><ul class="space-y-3 text-[14px]"><li v-for="t in ['Zainab Bello finished Family · 92%', 'Tobi Adeyemi started Numbers 1 to 10', 'Live class attended by 21 learners', 'Greetings review sent to the class']" :key="t" class="flex items-center gap-3 border-b border-line pb-3 last:border-0 last:pb-0"><i class="h-2 w-2 rounded-full bg-brand" />{{ t }}</li></ul></Card></div>
    </div>
    <Modal v-if="add" title="Add learners" :sub="`to ${k.name}`" @close="add = false">
      <div class="rounded-2xl border border-line p-4"><div class="flex items-center justify-between"><div><p class="text-[14.5px] font-medium">Class join code</p><p class="text-[13px] text-mute">Learners and guardians can join with this code.</p></div><Toggle v-model="joinOn" label="Join code" /></div><div v-if="joinOn" class="mt-3 flex items-center justify-between rounded-full bg-wash px-5 py-3"><span class="text-[20px] font-medium tracking-[0.3em]">KQ4M7Z</span><button class="icon-btn h-9 w-9" aria-label="Copy" @click="copy"><Copy :size="15" /></button></div></div>
      <p class="mt-4 text-[13.5px] text-mute">Or add people from <RouterLink class="link" to="/school/people">People</RouterLink>, one by one or from a CSV.</p>
      <template #footer><Btn @click="add = false">Done</Btn></template>
    </Modal>
  </div>
</template>
