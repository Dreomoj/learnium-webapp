<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { School, Check, Hand } from 'lucide-vue-next';
import AuthFrame from './AuthFrame.vue';
import Btn from '@/components/Btn.vue';
import Field from '@/components/Field.vue';
import { session } from '@/store/session';
const router = useRouter();
const name = ref('Ngozi Okafor'); const agree = ref(true);
function accept() { session.signIn('guardian'); router.push('/app'); }
</script>
<template>
  <AuthFrame title="You are invited" sub="Greenfield Academy has invited you to follow your child's sign language lessons.">
    <div class="rounded-[22px] border border-line p-4" style="background:linear-gradient(180deg,rgba(255,205,190,.45),rgba(255,255,255,0))">
      <div class="flex items-center gap-3"><span class="flex h-11 w-11 items-center justify-center rounded-full bg-white ring-1 ring-line"><School :size="20" /></span><div><p class="text-[15px] font-medium">Greenfield Academy</p><p class="text-[13px] text-mute">greenfield.learniumai.com</p></div></div>
      <dl class="mt-4 grid grid-cols-2 gap-3 text-[13px]"><div><dt class="text-mute">Your role</dt><dd class="mt-0.5 font-medium">Parent</dd></div><div><dt class="text-mute">Child</dt><dd class="mt-0.5 font-medium">Amara Okafor, JSS 2 Blue</dd></div><div><dt class="text-mute">Sent by</dt><dd class="mt-0.5 font-medium">Mrs. Funke Bello</dd></div><div><dt class="text-mute">Expires</dt><dd class="mt-0.5 font-medium">in 9 days</dd></div></dl>
    </div>
    <form class="mt-6 space-y-4" @submit.prevent="accept">
      <Field label="Your name"><input v-model="name" class="input h-12" autocomplete="name" /></Field>
      <label class="flex items-start gap-3 text-[13.5px] text-mute"><input v-model="agree" type="checkbox" class="mt-0.5 h-4 w-4 accent-[#2557e8]" />I am Amara's parent or guardian and I agree to the privacy summary for children's data.</label>
      <Btn type="submit" size="lg" class="w-full" :icon="Check" :disabled="!agree || !name">Accept and continue</Btn>
      <p class="flex items-center justify-center gap-2 text-[13px] text-soft"><Hand :size="14" />A short sign video explains this page</p>
    </form>
  </AuthFrame>
</template>
