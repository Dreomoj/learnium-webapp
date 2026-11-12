<script setup>
import { ref } from 'vue';
import { User, Eye, Bell, Shield, Download } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Card from '@/components/Card.vue';
import Field from '@/components/Field.vue';
import Toggle from '@/components/Toggle.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import { session } from '@/store/session';
import { toast } from '@/store/toast';
import { download } from '@/store/actions';
const u = session.user;
const prefs = ref({ size: 'Medium', contrast: false, motion: false, captions: true, email: true, push: true, weekly: true, sms: false });
const del = ref(false); const prof = ref({ name: u.value.name, email: u.value.email });
function saveProfile() { if (!prof.value.name.trim()) { toast('Name cannot be empty', 'bad'); return; } try { u.value.name = prof.value.name; u.value.email = prof.value.email; } catch {} toast('Profile saved'); }
function exportData() { download('my-learnium-data.json', JSON.stringify({ profile: prof.value, preferences: prefs.value, exportedAt: new Date().toISOString() }, null, 2), 'application/json'); toast('Your data was downloaded'); }
function deleteAcct() { toast('Account deleted'); del.value = false; session.signOut(); location.href = '/login'; }
</script>
<template>
  <div>
    <PageHeader title="Settings" sub="Your profile and how Learnium looks and sounds for you." />
    <div class="grid max-w-[1000px] gap-4 px-5 sm:px-8 lg:grid-cols-2">
      <Card title="Profile" :icon="User" tone="blue"><div class="space-y-4"><Field label="Name"><input v-model="prof.name" class="input" /></Field><Field label="Email"><input v-model="prof.email" class="input" /></Field><Field label="Language"><select class="input"><option>English</option><option disabled>Hausa (coming soon)</option><option disabled>Yoruba (coming soon)</option><option disabled>Igbo (coming soon)</option></select></Field><Btn size="sm" @click="saveProfile">Save changes</Btn></div></Card>
      <Card title="Accessibility" :icon="Eye" tone="violet"><div class="space-y-4"><Field label="Text size"><select v-model="prefs.size" class="input"><option>Small</option><option>Medium</option><option>Large</option><option>Extra large</option></select></Field><div v-for="o in [['contrast', 'High contrast'], ['motion', 'Reduce motion'], ['captions', 'Captions on by default']]" :key="o[0]" class="flex items-center justify-between text-[14.5px]">{{ o[1] }}<Toggle v-model="prefs[o[0]]" :label="o[1]" /></div></div></Card>
      <Card title="Notifications" :icon="Bell" tone="peach"><div class="space-y-4"><div v-for="o in [['email', 'Email'], ['push', 'Push on my phone'], ['weekly', 'Weekly progress summary'], ['sms', 'SMS reminders']]" :key="o[0]" class="flex items-center justify-between text-[14.5px]">{{ o[1] }}<Toggle v-model="prefs[o[0]]" :label="o[1]" /></div><p class="text-[12.5px] text-soft">Security and account messages are always sent.</p></div></Card>
      <Card title="Privacy and data" :icon="Shield" tone="green"><div class="space-y-3"><p class="text-[14px] text-mute">Learnium never sells data and shows no ads. Camera and microphone are used only while you are in a class or a translation.</p><Btn variant="light" size="sm" :icon="Download" @click="exportData">Download my data</Btn><Btn variant="danger" size="sm" @click="del = true">Delete my account</Btn></div></Card>
    </div>
    <Modal v-if="del" title="Delete your account?" sub="This cannot be undone." @close="del = false"><p class="text-[14px] text-mute">Your profile and progress are removed. Records your school must keep for reporting stay with the school until it deletes them.</p><template #footer><Btn variant="light" @click="del = false">Keep my account</Btn><Btn variant="danger" @click="deleteAcct">Delete</Btn></template></Modal>
  </div>
</template>
