<script setup>
import { Hand, Check, Video, Languages } from 'lucide-vue-next';
defineProps({ title: String, sub: String });
</script>
<template>
  <div class="grid min-h-full bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
    <div class="flex flex-col px-6 py-6 sm:px-12">
      <RouterLink to="/login" aria-label="Learnium"><img src="/logo.svg" alt="Learnium" class="h-7" /></RouterLink>
      <div class="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">
        <h1 class="text-[32px] font-medium leading-[1.1] tracking-[-0.035em] sm:text-[38px]">{{ title }}</h1>
        <p class="mt-3 text-[15px] leading-relaxed text-mute">{{ sub }}</p>
        <div class="mt-8"><slot /></div>
      </div>
      <p class="text-[12.5px] text-soft">By continuing you agree to the terms and privacy summary. Learnium never sells data and has no ads.</p>
    </div>
    <!-- brand panel -->
    <div class="relative m-3 hidden overflow-hidden rounded-[36px] lg:block" style="background:linear-gradient(100deg,#fdeee9 0%,#ffb3a6 55%,#f0b4ea 100%)">
      <div class="absolute inset-6 rounded-[28px]" style="background:#fddcdc" />
      <div class="absolute left-14 top-20 w-[250px] rounded-2xl bg-white p-4 shadow-float float-a"><div class="flex justify-between text-[14px] font-medium"><span>Heard</span><span class="text-[10px] text-mute">•••</span></div><div class="mt-3 flex gap-1.5"><span class="rounded-full bg-[#eef0fb] px-2.5 py-1 text-[11px]">Speech</span><span class="rounded-full bg-[#eef0fb] px-2.5 py-1 text-[11px]">English</span></div><p class="mt-3 text-[12.5px] leading-snug">“Good morning class, today we learn the signs for family.”</p></div>
      <div class="absolute right-14 top-[250px] w-[240px] rounded-2xl bg-white p-4 shadow-float float-b"><div class="flex justify-between text-[14px] font-medium"><span>Signing</span><span class="text-[10px] text-mute">•••</span></div><div class="mt-3 flex items-center gap-3"><span class="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-white ring-pulse"><Hand :size="20" /></span><p class="text-[12.5px] leading-snug">Nigerian Sign Language<br /><span class="text-soft">Avatar signing now</span></p></div></div>
      <div class="absolute bottom-20 left-24 w-[250px] rounded-2xl bg-white p-4 shadow-float float-c"><div class="flex justify-between text-[14px] font-medium"><span>Class is live</span><span class="text-[10px] text-mute">•••</span></div><ul class="mt-3 space-y-2 text-[12.5px]"><li class="flex items-center gap-2"><i class="flex h-4 w-4 items-center justify-center rounded-full bg-[#5cc98a] text-white"><Check :size="10" :stroke-width="3.5" /></i>21 learners joined</li><li class="flex items-center gap-2"><i class="flex h-4 w-4 items-center justify-center rounded-full bg-[#5cc98a] text-white"><Video :size="9" /></i>Captions on</li><li class="flex items-center gap-2"><i class="flex h-4 w-4 items-center justify-center rounded-full bg-[#5cc98a] text-white"><Languages :size="9" /></i>Signing view on</li></ul></div>
    </div>
  </div>
</template>
<style scoped>
.float-a { animation: bob 6s ease-in-out infinite; } .float-b { animation: bob 6s ease-in-out -2s infinite; } .float-c { animation: bob 6s ease-in-out -4s infinite; }
.ring-pulse { animation: ring 2.4s ease-out infinite; }
@keyframes bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-7px) } }
@keyframes ring { 0% { box-shadow: 0 0 0 0 rgba(37,87,232,.35) } 70%,100% { box-shadow: 0 0 0 12px rgba(37,87,232,0) } }
</style>
