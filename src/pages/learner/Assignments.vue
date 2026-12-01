<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ClipboardCheck, Search, MessageCircleQuestion, ArrowRight } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import Pill from '@/components/Pill.vue';
import IconChip from '@/components/IconChip.vue';
import Modal from '@/components/Modal.vue';
import Btn from '@/components/Btn.vue';
import EmptyState from '@/components/EmptyState.vue';
import { myTasks, lessons } from '@/data/mock';
import { toast } from '@/store/toast';
const router = useRouter(); const lessonFor = (t) => `/app/learn/${(lessons.find((l) => l.title === t.lesson) || lessons[2]).id}`;
const f = ref('all'); const ask = ref(null); const q = ref('');
const list = computed(() => myTasks.filter((t) => f.value === 'all' || (f.value === 'todo' && t.state !== 'Done') || (f.value === 'done' && t.state === 'Done')));
const tabs = computed(() => [{ key: 'all', label: 'All', count: myTasks.length }, { key: 'todo', label: 'To do', count: myTasks.filter((t) => t.state !== 'Done').length }, { key: 'done', label: 'Done', count: myTasks.filter((t) => t.state === 'Done').length }]);
function send() { toast('Question sent to your teacher'); ask.value = null; q.value = ''; }
</script>
<template>
  <div>
    <PageHeader title="Assignments" sub="Work set by your teachers. Do the oldest first." />
    <div class="px-5 sm:px-8">
      <Tabs v-model="f" :items="tabs" />
      <div class="mt-4 space-y-3">
        <div v-for="t in list" :key="t.id" class="card flex cursor-pointer flex-wrap items-center gap-4 p-4 transition hover:shadow-float sm:p-5" tabindex="0" @click="router.push(lessonFor(t))" @keydown.enter="router.push(lessonFor(t))">
          <IconChip :icon="ClipboardCheck" :tone="t.tone" :size="46" />
          <div class="min-w-[180px] flex-1"><p class="text-[16px] font-medium tracking-[-0.02em]">{{ t.title }}</p><p class="text-[13.5px] text-mute">Lesson: {{ t.lesson }} · From {{ t.from }}</p></div>
          <p class="w-[150px] text-[13.5px]" :class="t.state === 'Late' ? 'text-bad' : 'text-mute'">{{ t.due }}</p>
          <Pill :tone="t.state === 'Late' ? 'bad' : t.state === 'Done' ? 'ok' : t.state === 'In progress' ? 'blue' : 'ink'" dot>{{ t.state }}</Pill>
          <div class="flex gap-2" @click.stop><button class="icon-btn" aria-label="Ask a question" @click="ask = t"><MessageCircleQuestion :size="17" /></button><Btn v-if="t.state !== 'Done'" variant="dark" size="sm" :to="lessonFor(t)" :icon-right="ArrowRight">{{ t.state === 'Not started' ? 'Start' : 'Continue' }}</Btn><Btn v-else variant="light" size="sm" :to="lessonFor(t)">Review</Btn></div>
        </div>
        <EmptyState v-if="!list.length" :icon="ClipboardCheck" title="Nothing here" text="When your teacher sets work, it shows up here." />
      </div>
    </div>
    <Modal v-if="ask" :title="`Ask about “${ask.title}”`" sub="Your teacher will answer here." @close="ask = null">
      <textarea v-model="q" class="input" rows="4" placeholder="Type your question" aria-label="Your question" />
      <template #footer><Btn variant="light" @click="ask = null">Cancel</Btn><Btn :disabled="!q" @click="send">Send to teacher</Btn></template>
    </Modal>
  </div>
</template>
