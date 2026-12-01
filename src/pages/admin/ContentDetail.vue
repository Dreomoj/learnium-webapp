<script setup>
import { ref, computed, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Upload, FileVideo, Send, Check, MessageSquareWarning, Copy, Archive, Undo2, Plus, Trash2, Video, Flag, CircleCheck, Circle, PenLine } from 'lucide-vue-next';
import PageHeader from '@/components/PageHeader.vue';
import Tabs from '@/components/Tabs.vue';
import Card from '@/components/Card.vue';
import Pill from '@/components/Pill.vue';
import Btn from '@/components/Btn.vue';
import Modal from '@/components/Modal.vue';
import Field from '@/components/Field.vue';
import SignClip from '@/components/SignClip.vue';
import { contentItems, contentCategories, reviewQueue, staff } from '@/data/mock';
import { session } from '@/store/session';
import { record, snap } from '@/store/actions';
import { toast } from '@/store/toast';
const route = useRoute(); const router = useRouter();
const c = computed(() => contentItems.find((x) => x.id === route.params.id) || contentItems[0]);
const me = computed(() => session.user.value?.name || 'You');
const tab = ref('signs');
const tabs = computed(() => [{ key: 'signs', label: 'Signs', count: c.value.signs.length }, { key: 'details', label: 'Details' }, { key: 'review', label: 'Review', count: c.value.comments.length || undefined }, { key: 'history', label: 'History', count: c.value.history.length }]);
const tone = { Published: 'ok', 'In review': 'warn', 'Changes requested': 'bad', Draft: 'ink', Archived: 'ink' };
const editable = computed(() => ['Draft', 'Changes requested'].includes(c.value.status));
const steps = ['Draft', 'In review', 'Published'];
const stepIdx = computed(() => (c.value.status === 'Changes requested' ? 0 : Math.max(0, steps.indexOf(c.value.status))));

// Checklists
const submitChecks = computed(() => [
  { ok: c.value.signs.length >= 4, text: 'At least 4 signs' },
  { ok: c.value.signs.length > 0 && c.value.signs.every((s) => s.clip), text: 'Every sign has a recorded clip' },
  { ok: !!c.value.description.trim(), text: 'Description added' },
]);
const publishChecks = computed(() => [
  ...submitChecks.value,
  { ok: c.value.signs.every((s) => s.ok === 'Approved'), text: 'Every sign approved by a reviewer' },
  { ok: !c.value.signs.some((s) => s.ok === 'Flagged'), text: 'No flagged signs' },
  { ok: c.value.nslReviewed, text: 'Reviewed by a fluent deaf NSL signer' },
]);
const canSubmit = computed(() => submitChecks.value.every((x) => x.ok));
const canPublish = computed(() => publishChecks.value.every((x) => x.ok));

function log(action, note = '', undo) { const x = c.value; x.history.unshift({ v: x.v, by: me.value, when: 'Today', action, note }); x.updated = 'Today'; record(`${action} (lesson)`, x.title, 'Platform', undo && (() => { undo(); x.history.unshift({ v: x.v, by: 'Audit log', when: 'Today', action: `Reverted: ${action}`, note: '' }); })); }
// Snapshot the lifecycle state so a status change can be reverted
function state() { const x = c.value; const q = [...reviewQueue]; const cm = [...x.comments]; const u = snap(x, 'status', 'nslReviewed', 'v'); return () => { u(); reviewQueue.splice(0, reviewQueue.length, ...q); x.comments.splice(0, x.comments.length, ...cm); }; }
function save() { log('Edited details'); toast('Changes saved'); }
const newWord = ref('');
function addSign() { const w = newWord.value.trim(); if (!w) return; c.value.signs.push({ id: 's' + Date.now(), word: w, clip: false, signer: '', ok: 'Pending' }); log('Added a sign', w); newWord.value = ''; }
function removeSign(s) { c.value.signs.splice(c.value.signs.indexOf(s), 1); log('Removed a sign', s.word); }
// Upload a clip for a sign
const up = ref(null); const dragging = ref(false); const sel = ref(null); let timer = null;
const MAX_MB = 100;
const fmtSize = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
function openUpload(s) { up.value = { sign: s, file: null, url: '', error: '', signer: me.value, consent: false, progress: 0, busy: false }; }
function closeUpload() { clearInterval(timer); if (up.value?.url) URL.revokeObjectURL(up.value.url); up.value = null; dragging.value = false; }
function pick(file) {
  if (!file) return; const u = up.value; if (u.url) URL.revokeObjectURL(u.url);
  if (!file.type.startsWith('video/')) { u.error = 'That is not a video. Choose an MP4 or MOV file.'; u.file = null; u.url = ''; return; }
  if (file.size > MAX_MB * 1048576) { u.error = `That file is ${fmtSize(file.size)}. The limit is ${MAX_MB} MB.`; u.file = null; u.url = ''; return; }
  u.error = ''; u.file = file; u.url = URL.createObjectURL(file);
}
const onDrop = (e) => { dragging.value = false; pick(e.dataTransfer.files[0]); };
function doUpload() {
  const u = up.value; u.busy = true; u.progress = 0;
  timer = setInterval(() => { u.progress = Math.min(100, u.progress + 14); if (u.progress >= 100) { clearInterval(timer); finishUpload(); } }, 120);
}
function finishUpload() {
  const u = up.value; const s = u.sign; const replaced = s.clip;
  s.clip = true; s.signer = u.signer.trim() || me.value; s.ok = 'Pending'; s.clipName = u.file.name; s.clipSize = u.file.size; s.clipUrl = u.url; u.url = '';
  log(replaced ? 'Replaced a clip' : 'Uploaded a clip', `${s.word} (${u.file.name})`); toast(`Clip uploaded for ${s.word}`); sel.value = s; closeUpload();
}
onBeforeUnmount(() => clearInterval(timer));
const signer = computed(() => [...new Set([me.value, ...staff.filter((x) => x.role !== 'Support').map((x) => x.name), 'Chinedu A.', 'Amina S.'])]);
function mark(s, ok) { s.ok = ok; log(ok === 'Approved' ? 'Approved a sign' : 'Flagged a sign', s.word); }

function submit() { const undo = state(); c.value.status = 'In review'; c.value.nslReviewed = false; reviewQueue.push({ id: 'r' + Date.now(), contentId: c.value.id, sign: c.value.title, lesson: c.value.title, signer: `${c.value.owner} (content team)`, flags: 0, status: 'In review', note: `Lesson v${c.value.v} submitted for review.`, tone: c.value.tone }); log('Submitted for review', '', undo); toast(`${c.value.title} sent to the review queue`); }
function dropQueue() { const i = reviewQueue.findIndex((r) => r.contentId === c.value.id && r.sign === c.value.title); if (i > -1) reviewQueue.splice(i, 1); }
function publish() { const undo = state(); c.value.status = 'Published'; dropQueue(); log('Published', `v${c.value.v} is live for learners`, undo); toast(`${c.value.title} v${c.value.v} is live`); }
const changes = ref(false); const reason = ref('');
function requestChanges() { const undo = state(); c.value.status = 'Changes requested'; c.value.comments.unshift({ id: 'cm' + Date.now(), by: me.value, when: 'Today', text: reason.value }); dropQueue(); log('Changes requested', reason.value, undo); toast('Sent back to the content team'); changes.value = false; reason.value = ''; }
function newVersion() { const undo = state(); c.value.v += 1; c.value.status = 'Draft'; c.value.nslReviewed = false; log('Started a new version', `v${c.value.v} is a draft. v${c.value.v - 1} stays live until published.`, undo); toast(`v${c.value.v} draft started`); }
function unpublish() { const undo = state(); c.value.status = 'Draft'; log('Unpublished', 'Moved back to drafts', undo); toast('Unpublished. Learners no longer see it.'); }
function archive() { const undo = state(); c.value.status = 'Archived'; dropQueue(); log('Archived', '', undo); toast(`${c.value.title} archived`); confirmArchive.value = false; }
function restore() { const undo = state(); c.value.status = 'Draft'; log('Restored from archive', '', undo); toast('Restored as a draft'); }
const confirmArchive = ref(false);
function duplicate() { const copy = JSON.parse(JSON.stringify(c.value)); Object.assign(copy, { id: 'c' + Date.now(), title: `${c.value.title} (copy)`, status: 'Draft', v: 1, nslReviewed: false, updated: 'Today', comments: [], owner: me.value, history: [{ v: 1, by: me.value, when: 'Today', action: 'Created', note: `Duplicated from ${c.value.title}` }] }); copy.signs.forEach((s) => { s.ok = s.clip ? 'Pending' : s.ok; }); contentItems.unshift(copy); record('Duplicated a lesson', c.value.title, 'Platform'); toast('Duplicated as a draft'); router.push(`/admin/content/${copy.id}`); }
const comment = ref('');
function addComment() { c.value.comments.unshift({ id: 'cm' + Date.now(), by: me.value, when: 'Today', text: comment.value.trim() }); log('Commented', comment.value.trim()); comment.value = ''; }
function restoreVersion(h) { toast(`Restored the content of v${h.v} as a new draft`); newVersion(); }
</script>
<template>
  <div>
    <PageHeader :title="c.title" :sub="`${c.level} · ${c.category} · v${c.v} · Owner ${c.owner}`" back="/admin/content">
      <template #actions>
        <Pill :tone="tone[c.status]" dot>{{ c.status }}</Pill>
        <Btn variant="light" :icon="Copy" @click="duplicate">Duplicate</Btn>
        <template v-if="editable"><Btn variant="dark" :icon="Send" :disabled="!canSubmit" @click="submit">Submit for review</Btn></template>
        <template v-else-if="c.status === 'In review'"><Btn variant="danger" :icon="MessageSquareWarning" @click="changes = true">Request changes</Btn><Btn variant="dark" :icon="Check" :disabled="!canPublish" @click="publish">Approve and publish</Btn></template>
        <template v-else-if="c.status === 'Published'"><Btn variant="light" :icon="Archive" @click="confirmArchive = true">Archive</Btn><Btn variant="light" :icon="Undo2" @click="unpublish">Unpublish</Btn><Btn variant="dark" :icon="PenLine" @click="newVersion">Edit as new version</Btn></template>
        <Btn v-else variant="dark" :icon="Undo2" @click="restore">Restore as draft</Btn>
      </template>
    </PageHeader>

    <div class="px-5 sm:px-8">
      <ol class="mb-5 flex flex-wrap items-center gap-2 text-[13px]"><li v-for="(s, i) in steps" :key="s" class="flex items-center gap-2"><span class="flex h-6 w-6 items-center justify-center rounded-full text-[12px] font-medium" :class="c.status === 'Archived' ? 'bg-wash text-soft' : i <= stepIdx ? 'bg-ink-deep text-white' : 'bg-wash text-mute'">{{ i + 1 }}</span><span :class="i === stepIdx && c.status !== 'Archived' ? 'font-medium' : 'text-mute'">{{ s }}</span><span v-if="i < steps.length - 1" class="mx-1 h-px w-8 bg-line" /></li><li v-if="c.status === 'Changes requested'" class="ml-2"><Pill tone="bad" dot>Changes requested</Pill></li><li v-if="c.status === 'Archived'" class="ml-2"><Pill tone="ink" dot>Archived</Pill></li></ol>
      <Tabs v-model="tab" :items="tabs" />

      <div v-if="tab === 'signs'" class="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div class="card p-2 sm:p-4">
          <div v-if="editable" class="flex gap-2 p-2"><input v-model="newWord" class="input" placeholder="Add a sign, for example Tomorrow" @keydown.enter="addSign"><Btn variant="dark" :icon="Plus" :disabled="!newWord.trim()" @click="addSign">Add sign</Btn></div>
          <div class="overflow-x-auto"><table class="tbl"><thead><tr><th>Sign</th><th>Clip</th><th>Review</th><th /></tr></thead>
            <tbody><tr v-for="s in c.signs" :key="s.id" class="row-link" :class="sel === s && 'bg-wash/60'" @click="sel = s"><td class="font-medium">{{ s.word }}</td><td><Pill v-if="s.clip" tone="ok" dot :title="s.clipName">Recorded by {{ s.signer }}</Pill><Pill v-else tone="warn" dot>Missing</Pill></td><td><Pill :tone="s.ok === 'Approved' ? 'ok' : s.ok === 'Flagged' ? 'bad' : 'warn'">{{ s.ok }}</Pill></td>
              <td class="text-right" @click.stop><template v-if="editable"><Btn variant="light" size="sm" :icon="Video" @click="openUpload(s)">{{ s.clip ? 'Replace clip' : 'Upload clip' }}</Btn><Btn variant="ghost" size="sm" class="!text-bad" :icon="Trash2" aria-label="Remove sign" @click="removeSign(s)" /></template><template v-else-if="c.status === 'In review'"><Btn variant="ghost" size="sm" class="!text-bad" :icon="Flag" @click="mark(s, 'Flagged')">Flag</Btn><Btn variant="light" size="sm" :icon="Check" :disabled="s.ok === 'Approved'" @click="mark(s, 'Approved')">Approve</Btn></template></td></tr></tbody></table></div>
          <p v-if="!c.signs.length" class="py-12 text-center text-[14px] text-mute">No signs yet. {{ editable ? 'Add the first sign above.' : '' }}</p>
        </div>
        <div class="space-y-4"><div class="card p-3"><div class="h-[180px] overflow-hidden rounded-[20px] bg-ink-deep"><video v-if="sel?.clipUrl" :key="sel.clipUrl" :src="sel.clipUrl" class="h-full w-full object-contain" controls playsinline /><SignClip v-else :tone="c.tone" playing rounded="20px" /></div><p class="mt-2 px-1 text-[13.5px] font-medium">{{ sel ? sel.word : 'Select a sign to preview' }}</p><p class="px-1 pb-1 text-[12.5px] text-mute">{{ sel?.clipName ? `${sel.clipName} · ${fmtSize(sel.clipSize)}` : sel?.clip ? 'Placeholder clip. Real NSL footage replaces it once uploaded.' : sel ? 'No clip yet.' : 'Preview clip. Real NSL footage replaces this once recorded.' }}</p></div>
          <Card title="Ready to publish?" :icon="CircleCheck" tone="green"><ul class="space-y-2.5 text-[14px]"><li v-for="x in publishChecks" :key="x.text" class="flex items-center gap-2.5"><component :is="x.ok ? CircleCheck : Circle" :size="16" :class="x.ok ? 'text-ok' : 'text-soft'" />{{ x.text }}</li></ul></Card></div>
      </div>

      <div v-else-if="tab === 'review'" class="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card title="Reviewer comments" :icon="MessageSquareWarning" tone="peach">
          <div class="mb-4"><textarea v-model="comment" class="input" rows="2" placeholder="Leave a comment for the content team" /><div class="mt-2"><Btn size="sm" variant="light" :disabled="!comment.trim()" @click="addComment">Add comment</Btn></div></div>
          <ul v-if="c.comments.length" class="space-y-3"><li v-for="m in c.comments" :key="m.id" class="rounded-2xl border border-line p-3.5 text-[14px]"><p>{{ m.text }}</p><p class="mt-1 text-[12.5px] text-mute">{{ m.by }} · {{ m.when }}</p></li></ul><p v-else class="text-[14px] text-mute">No comments yet.</p>
        </Card>
        <Card title="NSL signer sign-off" :icon="CircleCheck" tone="green"><p class="text-[14px] text-mute">A fluent deaf NSL signer must confirm the signs are correct before this goes live.</p>
          <label class="mt-4 flex cursor-pointer items-center gap-2.5 text-[14.5px]"><input v-model="c.nslReviewed" type="checkbox" :disabled="c.status !== 'In review'" class="h-4 w-4" @change="log(c.nslReviewed ? 'NSL review confirmed' : 'NSL review withdrawn')">Reviewed by a deaf NSL signer</label>
          <p v-if="c.status !== 'In review'" class="mt-2 text-[12.5px] text-soft">Available while the lesson is in review.</p></Card>
      </div>

      <div v-else class="mt-4 max-w-[720px]"><ol class="space-y-3"><li v-for="(h, i) in c.history" :key="i" class="flex items-center gap-3 rounded-2xl border border-line p-3.5"><span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tint text-[13px] font-medium text-brand">v{{ h.v }}</span><div class="min-w-0 flex-1"><p class="text-[14px] font-medium">{{ h.action }}</p><p class="text-[12.5px] text-mute">{{ h.by }} · {{ h.when }}<span v-if="h.note"> · {{ h.note }}</span></p></div><Btn v-if="h.v < c.v && h.action === 'Published' && c.status === 'Published'" variant="light" size="sm" @click="restoreVersion(h)">Restore</Btn></li></ol></div>
    </div>

    <Modal v-if="up" :title="up.sign.clip ? `Replace clip for ${up.sign.word}` : `Upload clip for ${up.sign.word}`" sub="MP4 or MOV, up to 100 MB. One person signing, facing the camera." width="520px" @close="closeUpload">
      <label v-if="!up.file" class="flex cursor-pointer flex-col items-center rounded-[22px] border border-dashed px-5 py-10 text-center transition" :class="dragging ? 'border-brand bg-tint/40' : 'border-line hover:bg-wash'" @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="onDrop"><span class="flex h-12 w-12 items-center justify-center rounded-full bg-tint text-brand"><Upload :size="22" /></span><p class="mt-3 text-[14.5px] font-medium">Drop a video here, or choose a file</p><p class="mt-1 text-[12.5px] text-mute">Recommended: landscape, plain background, both hands in frame</p><input type="file" accept="video/*" class="sr-only" @change="pick($event.target.files[0])"></label>
      <div v-else><div class="h-[220px] overflow-hidden rounded-[20px] bg-ink-deep"><video :src="up.url" class="h-full w-full object-contain" controls playsinline /></div><div class="mt-3 flex items-center gap-3 rounded-2xl border border-line p-3"><FileVideo :size="18" class="shrink-0 text-soft" /><div class="min-w-0 flex-1"><p class="truncate text-[14px] font-medium">{{ up.file.name }}</p><p class="text-[12.5px] text-mute">{{ fmtSize(up.file.size) }}</p></div><Btn v-if="!up.busy" variant="ghost" size="sm" @click="up.file = null; up.url = ''">Change</Btn></div></div>
      <p v-if="up.error" class="mt-3 rounded-2xl bg-bad-bg p-3 text-[13.5px] text-bad">{{ up.error }}</p>
      <div v-if="up.file" class="mt-4 space-y-4"><Field label="Who is signing?"><select v-model="up.signer" class="input" :disabled="up.busy"><option v-for="n in signer" :key="n">{{ n }}</option></select></Field><label class="flex items-start gap-3 text-[13.5px] text-mute"><input v-model="up.consent" type="checkbox" class="mt-0.5 h-4 w-4 accent-[#2557e8]" :disabled="up.busy">The person signing has agreed to be recorded and shown to learners.</label></div>
      <div v-if="up.busy" class="mt-4"><div class="mb-1.5 flex justify-between text-[12.5px] text-mute"><span>Uploading</span><span>{{ up.progress }}%</span></div><div class="h-2 overflow-hidden rounded-full bg-wash"><div class="h-full rounded-full bg-action transition-all" :style="{ width: up.progress + '%' }" /></div></div>
      <template #footer><Btn variant="light" :disabled="up.busy" @click="closeUpload">Cancel</Btn><Btn :icon="Upload" :disabled="!up.file || !up.consent || up.busy" @click="doUpload">{{ up.busy ? 'Uploading...' : 'Upload clip' }}</Btn></template>
    </Modal>
    <Modal v-if="changes" title="Request changes" :sub="c.title" @close="changes = false">
      <Field label="What needs to change? (required)"><textarea v-model="reason" class="input" rows="4" placeholder="For example: re-record Hungry with the standard NSL sign." autofocus /></Field>
      <template #footer><Btn variant="light" @click="changes = false">Cancel</Btn><Btn variant="danger" :disabled="!reason.trim()" @click="requestChanges">Send back</Btn></template>
    </Modal>
    <Modal v-if="confirmArchive" :title="`Archive ${c.title}?`" @close="confirmArchive = false">
      <p class="text-[14px] text-mute">Learners will stop seeing this lesson. Existing assignments that use it keep their results. You can restore it later.</p>
      <template #footer><Btn variant="light" @click="confirmArchive = false">Cancel</Btn><Btn variant="danger" @click="archive">Archive</Btn></template>
    </Modal>
  </div>
</template>
