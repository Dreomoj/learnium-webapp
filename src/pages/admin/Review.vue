<script setup>
import { ref, computed } from 'vue';
import { Check, X, MessageSquareWarning } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import SignClip from '@/components/SignClip.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Field from '@/components/Field.vue';
import { reviewQueue, contentItems } from '@/data/mock';
import { record } from '@/store/actions';
import { toast } from '@/store/toast';
const f = ref('all'); const items = ref(reviewQueue.map((r) => ({ ...r }))); const sel = ref(items.value[0]); const note = ref('');
const list = computed(() => items.value.filter((r) => f.value === 'all' || r.status.toLowerCase().replace(' ', '') === f.value));
const tabs = computed(() => [{ key: 'all', label: 'All', count: items.value.length }, { key: 'flagged', label: 'Flagged' }, { key: 'inreview', label: 'In review' }]);
function decide(ok) {
  const ci = contentItems.find((x) => x.id === sel.value.contentId);
  if (ci && !sel.value.queueOnly) { const isLesson = sel.value.sign === ci.title; if (isLesson) { if (ok) { ci.status = 'Published'; ci.nslReviewed = true; ci.signs.forEach((s) => { if (s.clip) s.ok = 'Approved'; }); } else { ci.status = 'Changes requested'; ci.comments.unshift({ id: 'cm' + Date.now(), by: 'Review queue', when: 'Today', text: note.value || 'Re-record requested.' }); } ci.history.unshift({ v: ci.v, by: 'Review queue', when: 'Today', action: ok ? 'Published' : 'Changes requested', note: note.value }); ci.updated = 'Today'; } }
  record(ok ? 'Approved a sign' : 'Requested a re-record', sel.value.sign, 'Platform');
  toast(ok ? `${sel.value.sign} approved and live` : `${sel.value.sign} sent back for a new recording`); reviewQueue.splice(reviewQueue.findIndex((r) => r.id === sel.value.id), 1); items.value = items.value.filter((r) => r.id !== sel.value.id); sel.value = items.value[0]; note.value = ''; }
</script>
<template>
  <div>
    <PageHeader title="Review queue" sub="A fluent deaf signer approves every clip before learners see it." />
    <div class="px-5 sm:px-8"><Tabs v-model="f" :items="tabs" />
      <div v-if="sel" class="mt-4 grid gap-4 lg:grid-cols-[360px_1fr]">
        <div class="space-y-2"><button v-for="r in list" :key="r.id" class="flex w-full items-center gap-3 rounded-[20px] border p-3.5 text-left transition" :class="sel.id === r.id ? 'border-brand/40 bg-tint/40' : 'border-line hover:bg-wash'" @click="sel = r"><div class="h-14 w-14 shrink-0"><SignClip :tone="r.tone" rounded="16px" mini /></div><div class="min-w-0 flex-1"><p class="text-[14.5px] font-medium">{{ r.sign }}</p><p class="truncate text-[12.5px] text-mute">{{ r.lesson }} · {{ r.signer }}</p></div><Pill :tone="r.status === 'Flagged' ? 'bad' : 'warn'">{{ r.status }}</Pill></button></div>
        <div class="card p-5"><div class="flex items-start justify-between gap-3"><div><h2 class="text-[22px] font-medium tracking-[-0.03em]">{{ sel.sign }}</h2><p class="text-[13.5px] text-mute">{{ sel.lesson }} · {{ sel.signer }}</p></div><Pill v-if="sel.flags" tone="bad"><MessageSquareWarning :size="12" />{{ sel.flags }} reports</Pill></div><div class="mt-4 h-[300px]"><SignClip :tone="sel.tone" playing rounded="24px" /></div><p class="mt-4 rounded-2xl bg-wash p-4 text-[14px] text-mute">{{ sel.note }}</p><RouterLink v-if="sel.contentId" :to="`/admin/content/${sel.contentId}`" class="link mt-3 inline-block text-[13.5px]">Open the lesson in the content library</RouterLink><div class="mt-4"><Field label="Comment for the signer (optional)"><textarea v-model="note" class="input" rows="2" /></Field></div><div class="mt-4 flex flex-wrap justify-end gap-2"><Btn variant="danger" :icon="X" @click="decide(false)">Ask for a re-record</Btn><Btn variant="dark" :icon="Check" @click="decide(true)">Approve</Btn></div></div>
      </div>
      <div v-else class="mt-10 text-center text-[15px] text-mute">The queue is clear. Nice work.</div>
    </div>
  </div>
</template>
