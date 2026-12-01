<script setup>
import { ref, computed } from 'vue';
import { Send, Megaphone, Video, Plus, ArrowLeft } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Avatar from '@/components/Avatar.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Tabs from '@/components/Tabs.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import { session } from '@/store/session';
import { threads, announcements, learners } from '@/data/mock';
import { toast } from '@/store/toast';
const ann = ref({ to: 'Whole school', title: '', body: '' });
function postAnn() { announcements.unshift({ id: 'n' + Date.now(), title: ann.value.title, to: ann.value.to, when: 'Just now', body: ann.value.body }); toast('Announcement sent'); compose.value = false; ann.value = { to: 'Whole school', title: '', body: '' }; tab.value = 'news'; }

const staff = computed(() => ['teacher', 'schooladmin'].includes(session.state.role));
const news = ref(null); const tab = ref('threads'); const sel = ref(threads[0]); const draft = ref(''); const compose = ref(false); const open = ref(false);
const convo = ref([{ me: false, t: 'Good morning. Amara did very well on Greetings this week.' }, { me: true, t: 'Thank you. She is practising every morning before school.' }, { me: false, t: 'Lovely. Try the Family signs together this weekend. I added three to practise.' }]);
const list = computed(() => (staff.value ? threads.map((t, i) => ({ ...t, who: learners[i].guardian, role: 'Guardian', about: learners[i].name })) : threads));
const tabs = [{ key: 'threads', label: 'Conversations' }, { key: 'news', label: 'Announcements' }];
function send() { if (!draft.value.trim()) return; convo.value.push({ me: true, t: draft.value }); draft.value = ''; }
</script>
<template>
  <div class="flex h-full flex-col">
    <PageHeader title="Messages" sub="One thread per child. Plain, short and kind.">
      <template v-if="staff" #actions><Btn variant="light" :icon="Megaphone" @click="compose = true">New announcement</Btn></template>
    </PageHeader>
    <div class="min-h-0 flex-1 px-5 pb-4 sm:px-8">
      <Tabs v-model="tab" :items="tabs" />
      <div v-if="tab === 'threads'" class="mt-4 grid min-h-[480px] gap-4 lg:grid-cols-[340px_1fr]">
        <div class="space-y-2" :class="open && 'hidden lg:block'">
          <button v-for="t in list" :key="t.id" class="flex w-full items-center gap-3 rounded-[20px] border p-3.5 text-left transition" :class="sel.id === t.id ? 'border-brand/40 bg-tint/40' : 'border-line hover:bg-wash'" @click="sel = t; open = true"><Avatar :name="t.who" :size="42" /><div class="min-w-0 flex-1"><div class="flex items-center justify-between"><p class="truncate text-[14.5px] font-medium">{{ t.who }}</p><span class="text-[12px] text-soft">{{ t.when }}</span></div><p class="truncate text-[13px] text-mute">{{ t.last }}</p></div><span v-if="t.unread" class="h-2.5 w-2.5 rounded-full bg-brand" /></button>
        </div>
        <div class="card flex min-h-[480px] flex-col overflow-hidden" :class="!open && 'hidden lg:flex'">
          <div class="flex items-center gap-3 border-b border-line p-4"><button class="icon-btn lg:hidden" aria-label="Back" @click="open = false"><ArrowLeft :size="17" /></button><Avatar :name="sel.who" :size="40" /><div><p class="text-[14.5px] font-medium">{{ sel.who }}</p><p class="text-[12.5px] text-mute">About {{ sel.about }}</p></div></div>
          <div class="flex-1 space-y-3 overflow-y-auto p-5"><div v-for="(m, i) in convo" :key="i" class="flex" :class="m.me && 'justify-end'"><p class="max-w-[78%] rounded-[20px] px-4 py-2.5 text-[14px] leading-snug" :class="m.me ? 'rounded-br-md bg-action text-white' : 'rounded-bl-md bg-wash'">{{ m.t }}</p></div></div>
          <form class="flex items-center gap-2 border-t border-line p-3" @submit.prevent="send"><input v-model="draft" class="input" placeholder="Write a message" aria-label="Message" /><button class="icon-btn h-11 w-11 shrink-0 border-0 bg-action text-white hover:bg-brand" aria-label="Send"><Send :size="17" /></button></form>
        </div>
      </div>
      <div v-else class="mt-4 space-y-3"><article v-for="a in announcements" :key="a.id" class="card cursor-pointer p-5 transition hover:shadow-float" tabindex="0" @click="news = a" @keydown.enter="news = a" style="background:linear-gradient(180deg,rgba(214,200,250,.3),#fff 60%)"><div class="flex items-center justify-between"><Pill tone="violet">{{ a.to }}</Pill><span class="text-[12.5px] text-soft">{{ a.when }}</span></div><h3 class="mt-3 text-[17px] font-medium tracking-[-0.02em]">{{ a.title }}</h3><p class="mt-1 text-[14px] text-mute">{{ a.body }}</p></article></div>
    </div>
    <Modal v-if="news" :title="news.title" :sub="`${news.to} · ${news.when}`" @close="news = null"><p class="text-[14.5px] leading-relaxed">{{ news.body }}</p><template #footer><Btn @click="news = null">Close</Btn></template></Modal>
    <Modal v-if="compose" title="New announcement" sub="Sent in the app and by email." @close="compose = false">
      <div class="space-y-4"><Field label="To"><select v-model="ann.to" class="input"><option>Whole school</option><option>JSS 2 Blue</option><option>All guardians</option></select></Field><Field label="Title"><input v-model="ann.title" class="input" placeholder="Live classes start Monday" /></Field><Field label="Message"><textarea v-model="ann.body" class="input" rows="4" placeholder="Keep it short and plain" /></Field></div>
      <template #footer><Btn variant="light" @click="compose = false">Cancel</Btn><Btn :disabled="!ann.title.trim()" @click="postAnn">Send</Btn></template>
    </Modal>
  </div>
</template>
