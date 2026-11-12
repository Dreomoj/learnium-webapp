<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Mic, MicOff, Video, VideoOff, Captions, Languages, Hand, MonitorUp, Circle, PhoneOff, MessageSquare, Users, Send, Lock, ShieldCheck, Check, X, Volume2, Pin, ChevronLeft, Settings2 } from 'lucide-vue-next';
import Avatar from '@/components/Avatar.vue';
import Btn from '@/components/Btn.vue';
import Pill from '@/components/Pill.vue';
import SignClip from '@/components/SignClip.vue';
import Toggle from '@/components/Toggle.vue';
import Modal from '@/components/Modal.vue';
import { session } from '@/store/session';
import { liveSessions, learners } from '@/data/mock';
import { toast } from '@/store/toast';

const route = useRoute(); const router = useRouter();
const s = computed(() => liveSessions.find((x) => x.id === route.params.id) || liveSessions[0]);
const host = computed(() => ['teacher', 'schooladmin'].includes(session.state.role));
const back = computed(() => '/' + session.user.value.side + '/live');

// ---- pre-join ----
const joined = ref(false);
const mic = ref(true); const cam = ref(true);
const stream = ref(null); const camErr = ref(''); const pre = ref(null); const selfVid = ref(null);
const checks = ref({ cam: 'checking', mic: 'checking', net: 'checking' });
async function startMedia() {
  try { stream.value = await navigator.mediaDevices.getUserMedia({ video: true, audio: true }); checks.value.cam = 'ok'; checks.value.mic = 'ok'; }
  catch { try { stream.value = await navigator.mediaDevices.getUserMedia({ video: true }); checks.value.cam = 'ok'; checks.value.mic = 'off'; } catch { checks.value.cam = 'off'; checks.value.mic = 'off'; camErr.value = 'We could not reach your camera. You can still join with captions and the chat.'; } }
  setTimeout(() => (checks.value.net = 'ok'), 700);
  await nextTick(); attach();
}
function attach() { [pre.value, selfVid.value].forEach((v) => { if (v && stream.value) v.srcObject = stream.value; }); }
watch(joined, async () => { await nextTick(); attach(); });
onMounted(startMedia);
onBeforeUnmount(() => { stream.value?.getTracks().forEach((t) => t.stop()); clearInterval(timer); });
function toggleTrack(kind, on) { stream.value?.getTracks().filter((t) => t.kind === kind).forEach((t) => (t.enabled = on)); }
watch(cam, (v) => toggleTrack('video', v)); watch(mic, (v) => toggleTrack('audio', v));
const label = { checking: 'Checking…', ok: 'Working', off: 'Not available' };

// ---- room ----
const people = ref([
  { id: 'h', name: s.value.host, role: 'Teacher', hand: false, muted: false, tone: 'violet', signer: false },
  ...learners.slice(0, 7).map((l, i) => ({ id: l.id, name: l.name, role: 'Learner', hand: i === 3, muted: i % 2 === 0, tone: ['peach', 'pink', 'sky', 'blue'][i % 4], signer: i === 1 })),
]);
const you = { id: 'me', name: session.user.value.name, role: host.value ? 'Teacher (you)' : 'You' };
const waiting = ref([{ id: 'w1', name: 'Femi Adeyemi (guardian of Tobi)' }, { id: 'w2', name: 'Kunle Ogunleye (guardian of Sade)' }]);
const panel = ref('captions'); // captions | signing | chat | people
const captionsOn = ref(true); const signingOn = ref(true); const translateMine = ref(false); const handUp = ref(false); const recording = ref(false); const sharing = ref(false); const locked = ref(false);
const consent = ref(false);
const clock = ref(0); let timer;
function start() { joined.value = true; timer = setInterval(() => clock.value++, 1000); startCaptions(); }
const mmss = computed(() => `${String(Math.floor(clock.value / 60)).padStart(2, '0')}:${String(clock.value % 60).padStart(2, '0')}`);

// simulated live captions
const script = ['Good morning everyone, welcome to class.', 'Today we learn the signs for family.', 'Watch my hands. This is “mother”.', 'Now you try. Show me “mother” with me.', 'Very good, Zainab. Now “father”.', 'Amara, would you like to show the class?'];
const caps = ref([]); let ci = 0; let capTimer; const cbox = ref(null);
function startCaptions() { capTimer = setInterval(() => { caps.value.push({ who: s.value.host, t: script[ci++ % script.length] }); if (caps.value.length > 40) caps.value.shift(); nextTick(() => cbox.value && (cbox.value.scrollTop = cbox.value.scrollHeight)); }, 4200); }
onBeforeUnmount(() => clearInterval(capTimer));
const current = computed(() => caps.value[caps.value.length - 1]?.t || 'Waiting for the teacher to speak…');

// learner translation: confirm before speaking
const mine = ref(null);
function simulateMySign() { mine.value = 'May I ask a question, please?'; }
function speakMine() { caps.value.push({ who: 'You (signed)', t: mine.value }); mine.value = null; toast('Spoken to the class'); }

// chat
const chat = ref([{ who: 'Zainab Bello', t: 'Good morning!' }, { who: s.value.host, t: 'Welcome. Captions and the signing view are on for everyone.' }]);
const draft = ref('');
function send() { if (!draft.value.trim()) return; chat.value.push({ who: 'You', t: draft.value }); draft.value = ''; }

function admit(w) { waiting.value = waiting.value.filter((x) => x.id !== w.id); toast(`${w.name.split(' (')[0]} admitted`); }
function removeP(p) { people.value = people.value.filter((x) => x.id !== p.id); toast(`${p.name} removed. Logged for the school admin.`); }
function lower(p) { p.hand = false; }
function muteAll() { people.value.forEach((p) => p.role === 'Learner' && (p.muted = true)); toast('Everyone muted'); }
function toggleRec() { if (!recording.value) consent.value = true; else { recording.value = false; toast('Recording stopped'); } }
function startRec() { recording.value = true; consent.value = false; toast('Recording on. Everyone can see the banner.'); }
function leave() { stream.value?.getTracks().forEach((t) => t.stop()); router.push(back.value); }
const raised = computed(() => people.value.filter((p) => p.hand));
const gridCols = computed(() => (people.value.length > 6 ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3'));
</script>

<template>
  <!-- PRE-JOIN -->
  <div v-if="!joined" class="flex min-h-full flex-col bg-canvas p-3 sm:p-6">
    <div class="mx-auto flex w-full max-w-[1040px] flex-1 flex-col overflow-hidden rounded-[32px] border border-line bg-white shadow-soft md:flex-row">
      <div class="relative flex-1 bg-[#15171c] md:min-h-[480px]">
        <video v-show="cam && checks.cam === 'ok'" ref="pre" autoplay playsinline muted class="absolute inset-0 h-full w-full -scale-x-100 object-cover" />
        <div v-if="!cam || checks.cam !== 'ok'" class="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/80"><Avatar :name="session.user.value.name" :size="84" /><p class="max-w-[260px] px-4 text-center text-[13px]">{{ camErr || 'Your camera is off' }}</p></div>
        <div class="absolute inset-x-0 bottom-4 flex justify-center gap-3"><button class="flex h-12 w-12 items-center justify-center rounded-full text-white backdrop-blur" :class="mic ? 'bg-white/20' : 'bg-[#ef4458]'" :aria-label="mic ? 'Mute' : 'Unmute'" @click="mic = !mic"><Mic v-if="mic" :size="20" /><MicOff v-else :size="20" /></button><button class="flex h-12 w-12 items-center justify-center rounded-full text-white backdrop-blur" :class="cam ? 'bg-white/20' : 'bg-[#ef4458]'" :aria-label="cam ? 'Camera off' : 'Camera on'" @click="cam = !cam"><Video v-if="cam" :size="20" /><VideoOff v-else :size="20" /></button></div>
      </div>
      <div class="flex w-full flex-col p-7 md:w-[380px]">
        <button class="mb-5 inline-flex items-center gap-1 self-start text-[13px] text-mute hover:text-ink" @click="router.push(back)"><ChevronLeft :size="15" />Back</button>
        <Pill :tone="s.state === 'live' ? 'bad' : 'ink'" dot class="self-start">{{ s.state === 'live' ? 'Live now' : s.when }}</Pill>
        <h1 class="mt-3 text-[26px] font-medium leading-tight tracking-[-0.035em]">{{ s.title }}</h1>
        <p class="mt-1 text-[14px] text-mute">with {{ s.host }}</p>
        <div class="mt-6 space-y-2.5 rounded-[20px] border border-line p-4">
          <p class="text-[13px] font-medium">Quick check</p>
          <div v-for="c in [['cam', 'Camera'], ['mic', 'Microphone'], ['net', 'Connection']]" :key="c[0]" class="flex items-center justify-between text-[14px]"><span>{{ c[1] }}</span><span class="flex items-center gap-1.5" :class="checks[c[0]] === 'ok' ? 'text-ok' : checks[c[0]] === 'off' ? 'text-warn' : 'text-mute'"><Check v-if="checks[c[0]] === 'ok'" :size="14" />{{ label[checks[c[0]]] }}</span></div>
        </div>
        <div class="mt-4 space-y-3 text-[14px]"><div class="flex items-center justify-between">Live captions<Toggle v-model="captionsOn" label="Live captions" /></div><div class="flex items-center justify-between">Signing view of the teacher<Toggle v-model="signingOn" label="Signing view" /></div></div>
        <p class="mt-5 flex items-start gap-2 text-[12.5px] leading-snug text-soft"><ShieldCheck :size="15" class="mt-0.5 shrink-0" />A staff member is always in the class. Your camera and microphone are used only while you are in it.</p>
        <Btn size="lg" variant="dark" class="mt-auto w-full" @click="start">{{ host ? 'Start class' : 'Join class' }}</Btn>
      </div>
    </div>
  </div>

  <!-- ROOM -->
  <div v-else class="flex h-full flex-col bg-[#101216] text-white">
    <header class="flex items-center justify-between gap-3 px-4 py-3">
      <div class="flex min-w-0 items-center gap-3"><h1 class="truncate text-[15px] font-medium">{{ s.title }}</h1><span class="rounded-full bg-white/10 px-2.5 py-1 text-[12px] tabular-nums">{{ mmss }}</span><span v-if="recording" class="flex items-center gap-1.5 rounded-full bg-[#ef4458] px-2.5 py-1 text-[12px]"><i class="h-2 w-2 animate-pulse rounded-full bg-white" />Recording</span><span v-if="locked" class="hidden items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[12px] sm:flex"><Lock :size="12" />Locked</span></div>
      <div class="flex items-center gap-2"><span class="hidden text-[12.5px] text-white/60 md:inline">{{ people.length + 1 }} in class</span><button v-if="host" class="rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] hover:bg-white/20" @click="locked = !locked; toast(locked ? 'Class locked' : 'Class unlocked')">{{ locked ? 'Unlock' : 'Lock class' }}</button></div>
    </header>

    <div v-if="host && waiting.length" class="mx-4 mb-2 flex flex-wrap items-center gap-3 rounded-2xl bg-white/10 px-4 py-2.5 text-[13.5px]"><span>Waiting to join:</span><span v-for="w in waiting" :key="w.id" class="flex items-center gap-2 rounded-full bg-white/10 py-1 pl-3 pr-1">{{ w.name }}<button class="rounded-full bg-white px-2.5 py-1 text-[12px] text-ink" @click="admit(w)">Admit</button></span></div>
    <div v-if="raised.length" class="mx-4 mb-2 flex items-center gap-2 rounded-2xl bg-[#ffd98a] px-4 py-2.5 text-[14px] font-medium text-ink"><Hand :size="18" /><span>{{ raised.map((r) => r.name).join(', ') }} raised a hand</span><button v-if="host" class="ml-auto rounded-full bg-white/70 px-3 py-1 text-[12.5px]" @click="raised.forEach(lower)">Lower all</button></div>

    <div class="flex min-h-0 flex-1 gap-3 px-4 pb-3">
      <!-- stage -->
      <div class="flex min-w-0 flex-1 flex-col gap-3">
        <div class="relative min-h-0 flex-1 overflow-hidden rounded-[28px] bg-[#1b1e25]">
          <template v-if="sharing"><div class="absolute inset-0 p-4"><SignClip tone="violet" playing label="Lesson: Family · Mother" rounded="22px" /></div><span class="absolute left-6 top-6 rounded-full bg-white px-3 py-1 text-[12px] font-medium text-ink">Lesson shared in sync</span></template>
          <template v-else><div class="flex h-full items-center justify-center"><div class="text-center"><Avatar :name="s.host" :size="110" /><p class="mt-3 text-[15px]">{{ s.host }}</p></div></div><span class="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-[12.5px]"><Pin :size="12" />Teacher</span></template>
          <!-- own tile -->
          <div class="absolute bottom-4 right-4 h-[120px] w-[168px] overflow-hidden rounded-2xl border border-white/20 bg-[#2a2e38]"><video v-show="cam && stream" ref="selfVid" autoplay playsinline muted class="h-full w-full -scale-x-100 object-cover" /><div v-if="!cam || !stream" class="flex h-full items-center justify-center"><Avatar :name="you.name" :size="48" /></div><span class="absolute bottom-1.5 left-2 text-[11px]">You</span></div>
          <!-- caption bar -->
          <div v-if="captionsOn" class="absolute inset-x-4 bottom-4 mr-[190px] rounded-2xl bg-black/65 px-5 py-3 text-[18px] leading-snug backdrop-blur" aria-live="polite">{{ current }}</div>
        </div>
        <!-- participants strip -->
        <div class="flex gap-2 overflow-x-auto pb-1">
          <div v-for="p in people.slice(1)" :key="p.id" class="relative h-[84px] w-[118px] shrink-0 overflow-hidden rounded-2xl bg-[#1b1e25]"><div class="flex h-full items-center justify-center"><Avatar :name="p.name" :size="40" /></div><span class="absolute bottom-1 left-2 max-w-[90px] truncate text-[11px]">{{ p.name.split(' ')[0] }}</span><MicOff v-if="p.muted" :size="12" class="absolute right-1.5 top-1.5 text-white/70" /><span v-if="p.hand" class="absolute left-1.5 top-1.5 rounded-full bg-[#ffd98a] p-1 text-ink"><Hand :size="11" /></span><span v-if="p.signer" class="absolute bottom-1 right-1.5 rounded-full bg-white/20 px-1.5 text-[10px]">signing</span></div>
        </div>
      </div>

      <!-- side panel -->
      <aside class="hidden w-[340px] shrink-0 flex-col overflow-hidden rounded-[28px] bg-white text-ink lg:flex">
        <div class="flex gap-1 border-b border-line p-2"><button v-for="t in [['captions', 'Captions', Captions], ['signing', 'Signing', Languages], ['chat', 'Chat', MessageSquare], ['people', 'People', Users]]" :key="t[0]" class="flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-[12.5px] font-medium transition" :class="panel === t[0] ? 'bg-ink-deep text-white' : 'text-mute hover:bg-wash'" @click="panel = t[0]"><component :is="t[2]" :size="14" />{{ t[1] }}</button></div>
        <div v-if="panel === 'captions'" ref="cbox" class="flex-1 space-y-3 overflow-y-auto p-4"><p class="text-[12.5px] text-soft">Transcript is saved to the class notes.</p><div v-for="(c, i) in caps" :key="i"><p class="text-[12px] text-soft">{{ c.who }}</p><p class="text-[14.5px] leading-snug">{{ c.t }}</p></div></div>
        <div v-else-if="panel === 'signing'" class="flex flex-1 flex-col p-4"><p class="text-[13px] text-mute">What {{ s.host }} says, shown as signing.</p><div class="mt-3 h-[260px]"><SignClip tone="violet" :playing="signingOn" rounded="22px" /></div><p class="mt-3 rounded-2xl bg-wash p-3 text-[14px] leading-snug">{{ current }}</p><div class="mt-auto flex items-center justify-between pt-4 text-[14px]">Signing view<Toggle v-model="signingOn" label="Signing view" /></div></div>
        <div v-else-if="panel === 'chat'" class="flex flex-1 flex-col"><div class="flex-1 space-y-3 overflow-y-auto p-4"><div v-for="(m, i) in chat" :key="i"><p class="text-[12px] text-soft">{{ m.who }}</p><p class="mt-0.5 inline-block rounded-2xl bg-wash px-3.5 py-2 text-[14px]">{{ m.t }}</p></div></div><form class="flex gap-2 border-t border-line p-3" @submit.prevent="send"><input v-model="draft" class="input" placeholder="Message the class" aria-label="Chat message" /><button class="icon-btn h-11 w-11 shrink-0 border-0 bg-action text-white" aria-label="Send"><Send :size="16" /></button></form></div>
        <div v-else class="flex-1 overflow-y-auto p-3"><div v-if="host" class="mb-2 flex justify-end"><button class="rounded-full border border-line px-3 py-1.5 text-[12.5px] hover:bg-wash" @click="muteAll">Mute all learners</button></div><div v-for="p in people" :key="p.id" class="flex items-center gap-3 rounded-2xl p-2 hover:bg-wash"><Avatar :name="p.name" :size="36" /><div class="min-w-0 flex-1"><p class="truncate text-[14px] font-medium">{{ p.name }}</p><p class="text-[12px] text-mute">{{ p.role }}</p></div><Hand v-if="p.hand" :size="15" class="text-[#c98a00]" /><MicOff v-if="p.muted" :size="14" class="text-soft" /><button v-if="host && p.role === 'Learner'" class="rounded-full p-1.5 text-soft hover:bg-white hover:text-bad" :aria-label="`Remove ${p.name}`" @click="removeP(p)"><X :size="14" /></button></div></div>
      </aside>
    </div>

    <!-- learner translation confirm -->
    <div v-if="mine" class="mx-auto mb-3 flex w-[min(560px,92%)] items-center gap-3 rounded-[22px] bg-white p-3 pl-5 text-ink shadow-float"><div class="min-w-0 flex-1"><p class="text-[12px] text-brand">We understood your signing. Check it.</p><input v-model="mine" class="w-full bg-transparent text-[15px] outline-none" aria-label="Recognised text" /></div><Btn variant="light" size="sm" @click="mine = null">Cancel</Btn><Btn variant="dark" size="sm" :icon="Volume2" @click="speakMine">Speak</Btn></div>

    <!-- controls -->
    <footer class="flex flex-wrap items-center justify-center gap-2 px-4 pb-4 pt-1 sm:gap-3">
      <button v-for="b in [{ k: 'mic', on: mic, ic: mic ? Mic : MicOff, l: mic ? 'Mute' : 'Unmute', bad: !mic, f: () => (mic = !mic) }, { k: 'cam', on: cam, ic: cam ? Video : VideoOff, l: cam ? 'Camera off' : 'Camera on', bad: !cam, f: () => (cam = !cam) }, { k: 'cc', on: captionsOn, ic: Captions, l: 'Captions', f: () => (captionsOn = !captionsOn) }, { k: 'tr', on: translateMine, ic: Languages, l: 'Translate my signing', f: () => { translateMine = !translateMine; if (translateMine) { toast('Translation on. Sign, then confirm the text.'); setTimeout(simulateMySign, 1500); } } }, { k: 'hand', on: handUp, ic: Hand, l: handUp ? 'Lower hand' : 'Raise hand', f: () => { handUp = !handUp; toast(handUp ? 'Hand raised. The class can see it.' : 'Hand lowered'); } }]" :key="b.k" class="flex h-12 w-12 items-center justify-center rounded-full transition" :class="b.bad ? 'bg-[#ef4458]' : b.on && b.k !== 'mic' && b.k !== 'cam' ? 'bg-white text-ink' : 'bg-white/10 hover:bg-white/20'" :aria-label="b.l" :aria-pressed="b.on" :title="b.l" @click="b.f"><component :is="b.ic" :size="20" /></button>
      <template v-if="host"><button class="flex h-12 w-12 items-center justify-center rounded-full transition" :class="sharing ? 'bg-white text-ink' : 'bg-white/10 hover:bg-white/20'" aria-label="Share a lesson" title="Share a lesson" @click="sharing = !sharing"><MonitorUp :size="20" /></button><button class="flex h-12 w-12 items-center justify-center rounded-full transition" :class="recording ? 'bg-[#ef4458]' : 'bg-white/10 hover:bg-white/20'" aria-label="Record" title="Record" @click="toggleRec"><Circle :size="18" fill="currentColor" /></button></template>
      <button class="flex h-12 items-center gap-2 rounded-full bg-[#ef4458] px-6 text-[14px] font-medium hover:bg-[#d93a4d]" @click="leave"><PhoneOff :size="18" />{{ host ? 'End' : 'Leave' }}</button>
    </footer>

    <Modal v-if="consent" title="Record this class?" sub="Recording is off by default." @close="consent = false">
      <ul class="space-y-2 text-[14px] text-mute"><li>Everyone sees a clear “Recording” banner.</li><li>Learners under 18 are recorded only if their guardian allowed it.</li><li>The recording is kept for the class only, under your school's retention rules.</li></ul>
      <template #footer><Btn variant="light" @click="consent = false">Not now</Btn><Btn variant="dark" @click="startRec">Start recording</Btn></template>
    </Modal>
  </div>
</template>
