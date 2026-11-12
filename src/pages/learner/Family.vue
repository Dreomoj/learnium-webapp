<script setup>
import { ref } from 'vue';
import { Plus, Link2, ShieldCheck, Flame, MessageSquare } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Avatar from '@/components/Avatar.vue';
import Progress from '@/components/Progress.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import DotBars from '@/components/DotBars.vue';
import Toggle from '@/components/Toggle.vue';
import { children } from '@/data/mock';
import { toast } from '@/store/toast';
const pendingLinks = ref([]);
function link() { pendingLinks.value.push(code.value.toUpperCase()); toast('Link request sent to the school'); add.value = false; code.value = ''; }
const sel = ref(children[0]); const add = ref(false); const code = ref('');
const consent = ref({ recordings: true, progress: true });
</script>
<template>
  <div>
    <PageHeader title="My children" sub="Everything for each child in one place. You only ever see your own children.">
      <template #actions><Btn variant="dark" :icon="Link2" @click="add = true">Link a child</Btn></template>
    </PageHeader>
    <div class="px-5 sm:px-8">
      <div class="flex flex-wrap gap-3"><button v-for="c in children" :key="c.id" class="flex items-center gap-3 rounded-full border py-2 pl-2 pr-5 transition" :class="sel.id === c.id ? 'border-ink-deep bg-white shadow-soft' : 'border-line hover:bg-wash'" @click="sel = c"><Avatar :name="c.name" :size="38" /><span class="text-left"><span class="block text-[14px] font-medium">{{ c.name.split(' ')[0] }}</span><span class="block text-[12px] text-mute">{{ c.klass }}</span></span></button></div>

      <div class="mt-5 grid gap-4 lg:grid-cols-3">
        <Card class="lg:col-span-2" :title="`${sel.name.split(' ')[0]}'s week`" :icon="Flame" tone="peach">
          <div class="grid gap-6 sm:grid-cols-[1fr_1.2fr]"><div class="space-y-3"><div class="flex items-baseline gap-2"><span class="big-num">{{ sel.streak }}</span><span class="text-mute">day streak</span></div><div><div class="mb-1.5 flex justify-between text-[13px] text-mute"><span>{{ sel.level }} level</span><span>{{ sel.pct }}%</span></div><Progress :value="sel.pct" tone="green" /></div><Pill :tone="sel.overdue ? 'bad' : 'ok'" dot>{{ sel.overdue ? sel.overdue + ' task overdue' : 'Nothing overdue' }}</Pill></div><DotBars :data="[6, 10, 9, 12, 0, 0, 0]" color="#f08c6a" :rows="7" :height="90" :labels="['M', 'T', 'W', 'T', 'F', 'S', 'S']" /></div>
          <div class="mt-6 rounded-2xl border border-line p-4"><p class="text-[13px] font-medium">Three signs to practise together</p><div class="mt-3 flex flex-wrap gap-2"><span v-for="w in ['Sister', 'Please', 'Brother']" :key="w" class="rounded-full bg-tint px-3.5 py-1.5 text-[13.5px] text-brand">{{ w }}</span></div></div>
        </Card>
        <Card title="Teacher" :icon="MessageSquare" tone="violet"><div class="flex items-center gap-3"><Avatar name="Tunde Adebayo" :size="44" /><div><p class="text-[14.5px] font-medium">Mr. Adebayo</p><p class="text-[13px] text-mute">{{ sel.klass }}</p></div></div><p class="mt-4 text-[14px] leading-relaxed text-mute">“Amara did very well on Greetings. Try the Family signs together this weekend.”</p><div class="mt-4"><Btn variant="light" size="sm" to="/app/messages">Reply</Btn></div></Card>
        <Card class="lg:col-span-3" title="Privacy and consent" :icon="ShieldCheck" tone="green">
          <div class="grid gap-3 sm:grid-cols-2">
            <div class="flex items-center justify-between gap-4 rounded-2xl border border-line p-4"><div><p class="text-[14.5px] font-medium">Allow class recordings</p><p class="text-[13px] text-mute">{{ sel.name.split(' ')[0] }} can appear in recorded live classes.</p></div><Toggle v-model="consent.recordings" label="Allow class recordings" @update:model-value="toast('Consent updated')" /></div>
            <div class="flex items-center justify-between gap-4 rounded-2xl border border-line p-4"><div><p class="text-[14.5px] font-medium">Weekly progress summary</p><p class="text-[13px] text-mute">A plain-language email with three signs to practise.</p></div><Toggle v-model="consent.progress" label="Weekly summary" @update:model-value="toast('Preference saved')" /></div>
          </div>
        </Card>
      </div>
    </div>
    <Modal v-if="add" title="Link a child" sub="Enter the code your child's school or your child shows you." @close="add = false">
      <Field label="Link code"><input v-model="code" class="input h-12 text-center text-[18px] tracking-[0.3em]" maxlength="6" placeholder="······" /></Field>
      <p class="mt-3 text-[13px] text-mute">For children under 18 the school confirms the link before you see anything.</p>
      <template #footer><Btn variant="light" @click="add = false">Cancel</Btn><Btn :disabled="code.length < 6" @click="link">Request link</Btn></template>
    </Modal>
  </div>
</template>
