<script setup>
import { ref, onBeforeUnmount, nextTick } from 'vue';
import { Hand, Mic, Keyboard, Volume2, Maximize2, Camera, CameraOff, Square, Send, RotateCcw } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Btn from '@/components/Btn.vue';
import Pill from '@/components/Pill.vue';
import SignClip from '@/components/SignClip.vue';
import { phrases, demoConvo } from '@/data/mock';
import { toast } from '@/store/toast';
import Modal from '@/components/Modal.vue';
const watching = ref(null);
function sayAgain(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 0.95; speechSynthesis.speak(u); toast('Speaking'); } catch { toast('Speech is not available in this browser', 'bad'); } }

const mode = ref('idle'); // idle | signing | thinking | speaking | listening
const msgs = ref([...demoConvo.map((m) => ({ ...m }))]);
const pending = ref(null);
const big = ref(false);
const typing = ref(false); const text = ref('');
const cam = ref(null); const video = ref(null); const camErr = ref('');
let stream;
const demoSigned = ['Good morning. I would like a glass of water, please.', 'Thank you very much.', 'Can you speak slowly, please?'];
let di = 0;

async function toggleCam() {
  if (cam.value) { stream?.getTracks().forEach((t) => t.stop()); cam.value = false; return; }
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false }); cam.value = true; await nextTick(); video.value.srcObject = stream; camErr.value = ''; }
  catch { camErr.value = 'Camera is blocked. Allow it in your browser, or keep using type and phrases.'; }
}
onBeforeUnmount(() => stream?.getTracks().forEach((t) => t.stop()));

function primary() {
  if (mode.value === 'signing') { mode.value = 'thinking'; setTimeout(() => { pending.value = demoSigned[di++ % demoSigned.length]; mode.value = 'idle'; }, 900); return; }
  if (mode.value === 'listening') { mode.value = 'idle'; msgs.value.push({ who: 'them', text: 'Of course. Would you like it cold?' }); scroll(); return; }
  mode.value = 'signing';
}
function speak() { const t = pending.value; pending.value = null; mode.value = 'speaking'; msgs.value.push({ who: 'me', text: t }); scroll(); if ('speechSynthesis' in window) { try { const u = new SpeechSynthesisUtterance(t); u.onend = () => (mode.value = 'idle'); speechSynthesis.speak(u); return; } catch {} } setTimeout(() => (mode.value = 'idle'), 1600); }
function listen() { mode.value = mode.value === 'listening' ? 'idle' : 'listening'; }
function sendText() { if (!text.value.trim()) return; pending.value = text.value; text.value = ''; typing.value = false; }
function phrase(p) { pending.value = p; }
const box = ref(null);
const scroll = () => nextTick(() => box.value && (box.value.scrollTop = box.value.scrollHeight));
const label = { idle: 'Tap to sign', signing: 'Signing… tap when done', thinking: 'Understanding…', speaking: 'Speaking…', listening: 'Listening…' };
</script>

<template>
  <div class="flex h-full flex-col">
    <PageHeader title="Talk" sub="Sign to speak, and see what they say as signing. Works on a laptop, tablet or phone.">
      <template #actions><button class="btn btn-light" @click="big = true"><Maximize2 :size="16" />Show to them</button></template>
    </PageHeader>
    <div class="grid flex-1 gap-4 px-5 pb-4 sm:px-8 lg:grid-cols-[1fr_340px]">
      <!-- conversation -->
      <div class="card flex min-h-[460px] flex-col overflow-hidden">
        <div ref="box" class="flex-1 space-y-3 overflow-y-auto p-5">
          <div v-for="(m, i) in msgs" :key="i" class="flex" :class="m.who === 'me' && 'justify-end'">
            <div class="max-w-[82%]"><p class="mb-1 text-[11.5px] text-soft" :class="m.who === 'me' && 'text-right'">{{ m.who === 'me' ? 'You signed' : 'They said' }}</p>
              <div class="rounded-[20px] px-4 py-3 text-[15px] leading-snug" :class="m.who === 'me' ? 'rounded-br-md bg-action text-white' : 'rounded-bl-md bg-wash'">{{ m.text }}</div>
              <button v-if="m.who === 'them'" class="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-[12.5px] text-mute hover:bg-wash" @click="watching = m"><Hand :size="13" />Watch in sign</button>
              <button v-else class="mt-1.5 ml-auto flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-[12.5px] text-mute hover:bg-wash" @click="sayAgain(m.text)"><Volume2 :size="13" />Say again</button>
            </div>
          </div>
        </div>
        <!-- recognised text, always confirmed before speaking -->
        <div v-if="pending" class="mx-4 mb-3 rounded-[20px] border border-brand/30 bg-tint/50 p-4">
          <p class="text-[12.5px] text-brand">We understood. Check it before it is spoken.</p>
          <textarea v-model="pending" rows="2" class="mt-2 w-full resize-none bg-transparent text-[16px] outline-none" aria-label="Recognised text" />
          <div class="mt-2 flex justify-end gap-2"><Btn variant="light" size="sm" :icon="RotateCcw" @click="pending = null; mode = 'signing'">Sign again</Btn><Btn size="sm" variant="dark" :icon="Volume2" @click="speak">Speak it</Btn></div>
        </div>
        <div v-if="typing" class="mx-4 mb-3 flex gap-2"><input v-model="text" class="input" placeholder="Type what you want to say" aria-label="Type text" @keyup.enter="sendText" /><button class="icon-btn h-11 w-11 border-0 bg-action text-white" aria-label="Use text" @click="sendText"><Send :size="16" /></button></div>
        <!-- control bar -->
        <div class="flex items-center justify-between gap-3 border-t border-line p-4">
          <button class="icon-btn" :class="typing && 'bg-ink-deep text-white'" aria-label="Type instead" @click="typing = !typing"><Keyboard :size="18" /></button>
          <div class="flex flex-col items-center gap-1.5"><button class="flex h-[68px] w-[68px] items-center justify-center rounded-full text-white ring-4 ring-white transition" :class="[mode === 'signing' ? 'bg-[#ef4458] ring-pulse' : mode === 'listening' ? 'bg-ink-deep ring-pulse' : 'bg-action hover:bg-brand', mode === 'thinking' && 'opacity-60']" :aria-label="label[mode]" @click="primary"><Square v-if="mode === 'signing' || mode === 'listening'" :size="22" fill="currentColor" /><Hand v-else :size="28" /></button><span class="text-[12.5px] text-mute">{{ label[mode] }}</span></div>
          <button class="icon-btn" :class="mode === 'listening' && 'bg-ink-deep text-white'" aria-label="Listen to them" @click="listen"><Mic :size="18" /></button>
        </div>
      </div>

      <!-- side: camera + phrases -->
      <div class="space-y-4">
        <div class="card overflow-hidden"><div class="relative h-[220px] bg-[#15171c]"><video v-show="cam" ref="video" autoplay playsinline muted class="h-full w-full -scale-x-100 object-cover" /><div v-if="!cam" class="flex h-full flex-col items-center justify-center gap-2 text-center text-white/80"><CameraOff :size="26" /><p class="px-6 text-[13px]">{{ camErr || 'Camera is off. Turn it on to sign.' }}</p></div><Pill v-if="cam" tone="bad" dot class="absolute left-3 top-3 !bg-white">Camera on</Pill></div><div class="p-3"><Btn :variant="cam ? 'light' : 'dark'" class="w-full" :icon="cam ? CameraOff : Camera" @click="toggleCam">{{ cam ? 'Turn camera off' : 'Turn camera on' }}</Btn></div></div>
        <div class="card p-5"><h3 class="text-[15px] font-medium">Quick phrases</h3><div class="mt-3 space-y-2"><button v-for="p in phrases" :key="p" class="w-full rounded-full border border-line px-4 py-2.5 text-left text-[13.5px] transition hover:bg-wash" @click="phrase(p)">{{ p }}</button></div></div>
        <p class="px-2 text-[12px] leading-relaxed text-soft">Recognition in this preview is simulated with sample phrases. Not a replacement for a professional interpreter in medical or legal settings.</p>
      </div>
    </div>

    <Teleport to="body"><div v-if="big" class="fixed inset-0 z-[90] flex flex-col bg-white p-6" @click="big = false"><button class="icon-btn ml-auto" aria-label="Close" @click="big = false">✕</button><div class="flex flex-1 items-center justify-center"><p class="max-w-[900px] text-center text-[56px] font-medium leading-[1.1] tracking-[-0.04em] sm:text-[80px]">{{ msgs.filter((m) => m.who === 'me').slice(-1)[0]?.text || 'Hello, I am deaf and I sign.' }}</p></div><p class="text-center text-[14px] text-mute">Tap anywhere to close</p></div></Teleport>
    <Modal v-if="watching" title="Watch in sign" sub="Nigerian Sign Language" @close="watching = null"><div class="mx-auto h-[240px] w-full max-w-[320px]"><SignClip tone="violet" label="Signing" playing /></div><p class="mt-4 rounded-2xl bg-wash px-4 py-3 text-center text-[15px]">{{ watching.text }}</p><template #footer><Btn variant="light" @click="sayAgain(watching.text)">Hear it</Btn><Btn @click="watching = null">Done</Btn></template></Modal>
</div>
</template>
<style scoped>
.ring-pulse { animation: ring 1.6s ease-out infinite; }
@keyframes ring { 0% { box-shadow: 0 0 0 4px #fff, 0 0 0 4px rgba(239,68,88,.35) } 70%,100% { box-shadow: 0 0 0 4px #fff, 0 0 0 16px rgba(239,68,88,0) } }
</style>
