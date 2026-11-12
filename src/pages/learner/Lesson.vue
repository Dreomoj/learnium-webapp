<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { X, Check, Gauge, Repeat, FlipHorizontal, Captions, PartyPopper, ArrowRight, Zap } from 'lucide-vue-next';
import SignClip from '@/components/SignClip.vue';
import Btn from '@/components/Btn.vue';
import Progress from '@/components/Progress.vue';
import { lessons } from '@/data/mock';
import { toast } from '@/store/toast';

const route = useRoute(); const router = useRouter();
const lesson = computed(() => lessons.find((l) => l.id === route.params.id) || lessons[2]);
const steps = computed(() => [
  ...lesson.value.words.map((w) => ({ kind: 'watch', word: w })),
  ...lesson.value.words.slice(0, 3).map((w, i) => ({ kind: 'choose', word: w, options: shuffle([w, ...lesson.value.words.filter((x) => x !== w).slice(0, 2)], i) })),
]);
function shuffle(a, k) { return [...a].sort((x, y) => ((x.charCodeAt(0) * (k + 3)) % 7) - ((y.charCodeAt(0) * (k + 3)) % 7)); }
const i = ref(0);
const picked = ref(null);
const correct = ref(0);
const speed = ref(1); const loop = ref(true); const mirror = ref(false); const caps = ref(true);
const step = computed(() => steps.value[i.value]);
const finished = computed(() => i.value >= steps.value.length);
const pct = computed(() => Math.round((i.value / steps.value.length) * 100));
function next() { if (step.value.kind === 'choose' && picked.value === step.value.word) correct.value++; picked.value = null; i.value++; if (finished.value) toast('Lesson saved. +40 XP'); }
function pick(o) { if (picked.value) return; picked.value = o; }
</script>
<template>
  <div class="flex min-h-full flex-col">
    <div class="flex items-center gap-4 px-5 pb-2 pt-5 sm:px-8"><button class="icon-btn" aria-label="Exit lesson" @click="router.push('/app/learn')"><X :size="18" /></button><div class="flex-1"><Progress :value="finished ? 100 : pct" tone="violet" :height="10" /></div><span class="text-[13px] text-mute">{{ Math.min(i + 1, steps.length) }} / {{ steps.length }}</span></div>

    <div v-if="!finished" class="mx-auto flex w-full max-w-[720px] flex-1 flex-col px-5 pb-8 pt-4 sm:px-8">
      <p class="text-[13px] text-mute">{{ lesson.title }} · {{ step.kind === 'watch' ? 'Watch and repeat' : 'Which sign is this?' }}</p>
      <h1 class="mt-1 text-[30px] font-medium tracking-[-0.035em]">{{ step.kind === 'watch' ? step.word : 'Choose the meaning' }}</h1>
      <div class="mt-5 h-[300px] sm:h-[360px]" :style="{ transform: mirror ? 'scaleX(-1)' : '' }"><SignClip :tone="lesson.tone" playing :label="caps && step.kind === 'watch' ? step.word : ''" rounded="28px" /></div>
      <div v-if="step.kind === 'watch'" class="mt-4 flex flex-wrap gap-2">
        <button v-for="s in [0.5, 0.75, 1]" :key="s" class="rounded-full border px-3.5 py-1.5 text-[13px] transition" :class="speed === s ? 'border-ink-deep bg-ink-deep text-white' : 'border-line text-mute hover:bg-wash'" @click="speed = s"><Gauge :size="13" class="mr-1 inline" />{{ s }}x</button>
        <button class="rounded-full border px-3.5 py-1.5 text-[13px] transition" :class="loop ? 'border-brand bg-tint text-brand' : 'border-line text-mute'" @click="loop = !loop"><Repeat :size="13" class="mr-1 inline" />Loop</button>
        <button class="rounded-full border px-3.5 py-1.5 text-[13px] transition" :class="mirror ? 'border-brand bg-tint text-brand' : 'border-line text-mute'" @click="mirror = !mirror"><FlipHorizontal :size="13" class="mr-1 inline" />Mirror</button>
        <button class="rounded-full border px-3.5 py-1.5 text-[13px] transition" :class="caps ? 'border-brand bg-tint text-brand' : 'border-line text-mute'" @click="caps = !caps"><Captions :size="13" class="mr-1 inline" />Captions</button>
      </div>
      <div v-else class="mt-5 grid gap-2.5 sm:grid-cols-3"><button v-for="o in step.options" :key="o" class="flex h-14 items-center justify-center gap-2 rounded-full border text-[15px] font-medium transition" :class="picked ? (o === step.word ? 'border-ok bg-ok-bg text-ok' : o === picked ? 'border-bad bg-bad-bg text-bad' : 'border-line text-soft') : 'border-line hover:bg-wash'" @click="pick(o)"><Check v-if="picked && o === step.word" :size="16" />{{ o }}</button></div>
      <div class="mt-auto pt-8"><Btn size="lg" class="w-full sm:w-auto sm:min-w-[220px]" variant="dark" :disabled="step.kind === 'choose' && !picked" :icon-right="ArrowRight" @click="next">{{ step.kind === 'watch' ? 'I have got it' : 'Continue' }}</Btn></div>
    </div>

    <div v-else class="mx-auto flex w-full max-w-[460px] flex-1 flex-col items-center justify-center px-6 text-center">
      <span class="flex h-20 w-20 items-center justify-center rounded-full" style="background:linear-gradient(135deg,#ffd1c4,#f0b4ea)"><PartyPopper :size="34" /></span>
      <h1 class="mt-6 text-[32px] font-medium tracking-[-0.035em]">Lesson complete</h1>
      <p class="mt-2 text-[15px] text-mute">You finished {{ lesson.title }}. Keep your streak going tomorrow.</p>
      <div class="mt-6 grid w-full grid-cols-3 gap-2"><div class="card p-3"><p class="text-[22px] font-medium">{{ Math.round((correct / 3) * 100) }}%</p><p class="text-[12px] text-mute">accuracy</p></div><div class="card p-3"><p class="text-[22px] font-medium">+40</p><p class="text-[12px] text-mute">XP earned</p></div><div class="card p-3"><p class="text-[22px] font-medium">5 days</p><p class="text-[12px] text-mute">streak</p></div></div>
      <div class="mt-7 flex w-full flex-col gap-2 sm:flex-row"><Btn variant="light" size="lg" class="flex-1" to="/app/learn">Back to lessons</Btn><Btn variant="dark" size="lg" class="flex-1" to="/app/learn/l4">Next lesson</Btn></div>
    </div>
  </div>
</template>
