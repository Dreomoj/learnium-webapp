<script setup>
import { ref, watch } from 'vue';
import { School, Palette, ShieldCheck, Database, Upload } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Field from '@/components/Field.vue';
import Toggle from '@/components/Toggle.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import { school } from '@/data/mock';
import { toast } from '@/store/toast';
import { record } from '@/store/actions';

const profile = ref({ name: school.name, city: school.city, tz: 'Africa/Lagos (WAT)', term: '' });
const logo = ref(null); const file = ref(null);
const accent = ref(getComputedStyle(document.documentElement).getPropertyValue('--color-action').trim() || '#3e64ff');
const colors = ['#3e64ff', '#7c5cf0', '#e0527f', '#e8743b', '#138a5a', '#0b6a9a'];
const sec = ref({ mfa: true, record: false, guest: false });
const keep = ref({ learners: '12 months', recordings: '30 days' });
const del = ref(false); const confirmText = ref('');

function saveProfile() { school.name = profile.value.name; school.city = profile.value.city; record('Updated the school profile', profile.value.name); toast('Profile saved'); }
function pickFile(e) { const f = e.target.files[0]; if (!f) return; if (!f.type.startsWith('image/')) { toast('Please choose an image file', 'bad'); return; } if (f.size > 2e6) { toast('Logo must be under 2 MB', 'bad'); return; } logo.value = URL.createObjectURL(f); toast('Logo ready. Save branding to keep it.'); }
function applyAccent(c) { accent.value = c; document.documentElement.style.setProperty('--color-action', c); document.documentElement.style.setProperty('--color-brand', c); }
function saveBranding() { record('Updated branding', 'Logo and colour'); toast('Branding saved'); }
function setSec(k, label, v) { sec.value[k] = v; record(`Turned "${label}" ${v ? 'on' : 'off'}`, school.name); toast(`${label}: ${v ? 'on' : 'off'}`); }
function saveRetention() { record('Changed data retention', `${keep.value.learners} / ${keep.value.recordings}`); toast('Retention saved'); }
function requestDelete() { record('Requested school data deletion', school.name); toast('Request sent. Learnium support will confirm by email.'); del.value = false; confirmText.value = ''; }
</script>
<template>
  <div>
    <PageHeader title="School settings" sub="Your school profile, branding and data rules." />
    <div class="grid max-w-[1040px] gap-4 px-5 sm:px-8 lg:grid-cols-2">
      <Card title="School profile" :icon="School" tone="blue"><div class="space-y-4"><Field label="School name"><input v-model="profile.name" class="input" /></Field><Field label="Address" :hint="`${school.slug}.learniumai.com`"><input v-model="profile.city" class="input" /></Field><div class="grid grid-cols-2 gap-3"><Field label="Time zone"><select v-model="profile.tz" class="input"><option>Africa/Lagos (WAT)</option></select></Field><Field label="Term starts"><input v-model="profile.term" type="date" class="input" /></Field></div><Btn size="sm" :disabled="!profile.name" @click="saveProfile">Save changes</Btn></div></Card>
      <Card title="Branding" :icon="Palette" tone="pink"><div class="space-y-4"><div class="flex items-center gap-4"><span class="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-wash text-[22px] font-medium"><img v-if="logo" :src="logo" alt="School logo" class="h-full w-full object-cover" /><template v-else>{{ profile.name.split(' ').map((w) => w[0]).slice(0, 2).join('') }}</template></span><label class="btn btn-light btn-sm cursor-pointer"><Upload :size="15" />Upload logo<input type="file" accept="image/*" class="sr-only" @change="pickFile" /></label><button v-if="logo" class="text-[13px] text-mute hover:text-bad" @click="logo = null">Remove</button></div><div><span class="label mb-2 block">Accent colour (try one, it changes live)</span><div class="flex gap-2.5"><button v-for="c in colors" :key="c" class="h-9 w-9 rounded-full ring-offset-2 transition" :class="accent === c && 'ring-2 ring-ink'" :style="{ background: c }" :aria-label="`Accent ${c}`" @click="applyAccent(c)" /></div><p class="mt-2 text-[12.5px] text-soft">Layout, type and contrast rules stay fixed so every screen stays readable.</p></div><Btn size="sm" @click="saveBranding">Save branding</Btn></div></Card>
      <Card title="Security and classes" :icon="ShieldCheck" tone="green"><div class="space-y-4"><div v-for="o in [['mfa', 'Require two-step verification for admins'], ['record', 'Allow teachers to record live classes'], ['guest', 'Allow approved guests in live classes']]" :key="o[0]" class="flex items-center justify-between gap-4 text-[14.5px]">{{ o[1] }}<Toggle :model-value="sec[o[0]]" :label="o[1]" @update:model-value="(v) => setSec(o[0], o[1], v)" /></div></div></Card>
      <Card title="Data and retention" :icon="Database" tone="violet"><div class="space-y-4"><Field label="Keep inactive learners' records for"><select v-model="keep.learners" class="input"><option>6 months</option><option>12 months</option><option>24 months</option></select></Field><Field label="Keep class recordings for"><select v-model="keep.recordings" class="input"><option>30 days</option><option>90 days</option><option>1 year</option></select></Field><div class="flex flex-wrap gap-2"><Btn size="sm" variant="light" @click="saveRetention">Save retention</Btn><Btn variant="danger" size="sm" @click="del = true">Request school data deletion</Btn></div></div></Card>
    </div>
    <Modal v-if="del" title="Delete all school data?" sub="This closes the school and removes everything after a 30 day hold." @close="del = false">
      <p class="text-[14px] text-mute">Type <b class="text-ink">{{ school.name }}</b> to confirm. Learnium support reviews the request first.</p><input v-model="confirmText" class="input mt-3" :placeholder="school.name" aria-label="Type the school name" />
      <template #footer><Btn variant="light" @click="del = false">Keep my data</Btn><Btn variant="danger" :disabled="confirmText !== school.name" @click="requestDelete">Request deletion</Btn></template>
    </Modal>
  </div>
</template>
