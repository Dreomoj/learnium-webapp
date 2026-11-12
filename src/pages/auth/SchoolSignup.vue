<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowRight, ArrowLeft, Check, PartyPopper } from 'lucide-vue-next';
import AuthFrame from './AuthFrame.vue';
import Btn from '@/components/Btn.vue';
import Field from '@/components/Field.vue';
import { session } from '@/store/session';
const router = useRouter();
const step = ref(1);
const f = ref({ school: '', slug: '', type: 'School', state: 'Lagos', name: '', email: '' });
const slug = computed(() => f.value.slug || f.value.school.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 24));
const ok1 = computed(() => f.value.school.length > 2 && slug.value.length > 2);
const ok2 = computed(() => f.value.name.length > 2 && /^\S+@\S+\.\S+$/.test(f.value.email));
function done() { session.signIn('schooladmin'); router.push('/school'); }
const states = ['Lagos', 'Abuja (FCT)', 'Oyo', 'Rivers', 'Enugu', 'Kano', 'Kaduna', 'Other'];
</script>
<template>
  <AuthFrame :title="step === 3 ? 'You are all set' : 'Set up your school'" :sub="step === 3 ? 'Your 30 day trial has started. No card needed.' : `Step ${step} of 2. It takes about two minutes, and you can change anything later.`">
    <form v-if="step === 1" class="space-y-4" @submit.prevent="ok1 && (step = 2)">
      <Field label="School name"><input v-model="f.school" class="input h-12" placeholder="Greenfield Academy" autofocus /></Field>
      <Field label="Your school address" :hint="`Your space will live at ${slug || 'yourschool'}.learniumai.com`"><div class="flex items-center rounded-full border border-line pr-4 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10"><input v-model="f.slug" class="h-12 min-w-0 flex-1 rounded-full bg-transparent px-4 text-[14px] outline-none" :placeholder="slug || 'yourschool'" /><span class="text-[14px] text-soft">.learniumai.com</span></div></Field>
      <div class="grid grid-cols-2 gap-3"><Field label="Type"><select v-model="f.type" class="input h-12"><option>School</option><option>Learning centre</option><option>NGO</option><option>Clinic</option></select></Field><Field label="State"><select v-model="f.state" class="input h-12"><option v-for="s in states" :key="s">{{ s }}</option></select></Field></div>
      <Btn type="submit" size="lg" class="w-full" :icon-right="ArrowRight" :disabled="!ok1">Continue</Btn>
    </form>
    <form v-else-if="step === 2" class="space-y-4" @submit.prevent="ok2 && (step = 3)">
      <Field label="Your name"><input v-model="f.name" class="input h-12" autocomplete="name" autofocus /></Field>
      <Field label="Work email" hint="We will send a one-time code here. You become the school admin."><input v-model="f.email" class="input h-12" type="email" autocomplete="email" /></Field>
      <div class="flex gap-3"><Btn variant="light" size="lg" :icon="ArrowLeft" @click="step = 1">Back</Btn><Btn type="submit" size="lg" class="flex-1" :icon-right="ArrowRight" :disabled="!ok2">Start my trial</Btn></div>
    </form>
    <div v-else>
      <ul class="space-y-2.5 text-[14.5px]"><li v-for="t in ['Add your logo', 'Invite a teacher', 'Create a class', 'Add learners', 'Schedule your first live class']" :key="t" class="flex items-center gap-3"><i class="flex h-6 w-6 items-center justify-center rounded-full bg-tint text-brand"><Check :size="13" :stroke-width="2.6" /></i>{{ t }}</li></ul>
      <Btn size="lg" class="mt-7 w-full" :icon-right="ArrowRight" @click="done">Go to my school</Btn>
    </div>
    <p class="mt-6 text-center text-[13.5px] text-mute">Already have a space? <RouterLink to="/login" class="link font-medium">Sign in</RouterLink></p>
  </AuthFrame>
</template>
