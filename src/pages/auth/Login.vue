<script setup>
import { ref, computed, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ArrowRight, ArrowLeft } from 'lucide-vue-next';
import AuthFrame from './AuthFrame.vue';
import Field from '@/components/Field.vue';
import Btn from '@/components/Btn.vue';
import Avatar from '@/components/Avatar.vue';
import { session } from '@/store/session';
import { roles } from '@/data/mock';
import { toast } from '@/store/toast';

const router = useRouter(); const route = useRoute();
const step = ref('id');
const id = ref('');
const code = ref(['', '', '', '', '', '']);
const boxes = ref([]);
const err = ref('');
const demo = ref(false);
const valid = computed(() => /^\S+@\S+\.\S+$/.test(id.value) || /^\+?[0-9 ]{8,15}$/.test(id.value));

function send() { if (!valid.value) { err.value = 'Enter an email address or phone number.'; return; } err.value = ''; step.value = 'code'; toast('Code sent. For this demo, any 6 digits work.'); nextTick(() => boxes.value[0]?.focus()); }
function typeIn(i, e) {
  const v = e.target.value.replace(/\D/g, '').slice(-1); code.value[i] = v;
  if (v && i < 5) boxes.value[i + 1]?.focus();
  if (code.value.every(Boolean)) verify();
}
function back(i, e) { if (e.key === 'Backspace' && !code.value[i] && i > 0) boxes.value[i - 1]?.focus(); }
function paste(e) { const d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!d) return; e.preventDefault(); d.split('').forEach((c, i) => (code.value[i] = c)); if (d.length === 6) verify(); }
function verify() { step.value = 'who'; }
function enter(role) { session.signIn(role); router.push(route.query.next && String(route.query.next).startsWith('/' + roles[role].side) ? String(route.query.next) : '/' + roles[role].side); }
</script>

<template>
  <AuthFrame :title="step === 'who' ? 'Choose a space' : step === 'code' ? 'Check your messages' : 'Welcome to Learnium'" :sub="step === 'who' ? 'You belong to more than one space. Pick where to go first. You can switch any time.' : step === 'code' ? `We sent a 6 digit code to ${id}. It works for 10 minutes.` : 'Sign in or create an account with a one-time code. No password to remember.'">
    <form v-if="step === 'id'" class="space-y-4" @submit.prevent="send">
      <Field label="Email or phone number" :hint="err"><input v-model="id" class="input h-12" :class="err && 'border-bad'" inputmode="email" autocomplete="username" placeholder="you@school.com or 0803 000 0000" autofocus /></Field>
      <Btn type="submit" size="lg" class="w-full" :icon-right="ArrowRight">Send me a code</Btn>
      <div class="flex items-center gap-3 py-1 text-[12.5px] text-soft"><i class="h-px flex-1 bg-line" />or<i class="h-px flex-1 bg-line" /></div>
      <Btn variant="light" size="lg" class="w-full" @click="demo = !demo">Try the demo as someone</Btn>
      <div v-if="demo" class="space-y-2 pt-1">
        <button v-for="(r, k) in roles" :key="k" type="button" class="flex w-full items-center gap-3 rounded-[20px] border border-line p-3 text-left transition hover:bg-wash" @click="enter(k)"><Avatar :name="r.name" :size="38" /><span class="min-w-0 flex-1"><span class="block text-[14px] font-medium">{{ r.label }}</span><span class="block truncate text-[12.5px] text-mute">{{ r.title }}</span></span><ArrowRight :size="16" class="text-soft" /></button>
      </div>
      <p class="pt-2 text-center text-[13.5px] text-mute">Setting up a school? <RouterLink to="/signup/school" class="link font-medium">Start here</RouterLink></p>
    </form>

    <div v-else-if="step === 'code'">
      <div class="flex gap-2.5" @paste="paste"><input v-for="(c, i) in code" :key="i" :ref="(el) => (boxes[i] = el)" :value="c" inputmode="numeric" maxlength="1" :aria-label="`Digit ${i + 1}`" class="h-14 w-full min-w-0 rounded-2xl border border-line text-center text-[22px] font-medium focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10" @input="typeIn(i, $event)" @keydown="back(i, $event)" /></div>
      <div class="mt-6 flex items-center justify-between"><button class="btn btn-ghost btn-sm" @click="step = 'id'"><ArrowLeft :size="15" />Change</button><button class="text-[13.5px] text-brand hover:underline" @click="toast('New code sent')">Send a new code</button></div>
    </div>

    <div v-else class="space-y-2">
      <button v-for="k in ['schooladmin', 'guardian', 'teacher', 'learner', 'superadmin']" :key="k" class="flex w-full items-center gap-3 rounded-[20px] border border-line p-3.5 text-left transition hover:bg-wash" @click="enter(k)"><Avatar :name="roles[k].name" :size="42" /><span class="min-w-0 flex-1"><span class="block text-[14.5px] font-medium">{{ roles[k].title }}</span><span class="block truncate text-[12.5px] text-mute">{{ roles[k].label }}</span></span><ArrowRight :size="16" class="text-soft" /></button>
    </div>
  </AuthFrame>
</template>
