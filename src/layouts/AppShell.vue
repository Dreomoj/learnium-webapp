<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { PanelLeftClose, PanelLeftOpen, ChevronRight, Menu, X, LogOut, Repeat, Bell, ChevronsUpDown } from 'lucide-vue-next';
import { session } from '@/store/session';
import { roles, school } from '@/data/mock';
import { navs } from './nav';
import Avatar from '@/components/Avatar.vue';
import Modal from '@/components/Modal.vue';

const route = useRoute();
const router = useRouter();
const items = computed(() => navs[session.state.role] || []);
const user = session.user;
const collapsed = ref(false);
const drawer = ref(false);
const menu = ref(false);
const switcher = ref(false);
watch(() => route.fullPath, () => { drawer.value = false; menu.value = false; });

const wash = computed(() => ({ app: 'peach', school: 'violet', admin: 'sky' }[user.value?.side]));
const space = computed(() => (user.value?.side === 'admin' ? 'Learnium Admin' : user.value?.side === 'school' ? school.name : session.state.role === 'guardian' ? 'Okafor family' : school.name));

function switchTo(role) { session.signIn(role); switcher.value = false; router.push('/' + roles[role].side); }
function out() { session.signOut(); router.push('/login'); }
</script>

<template>
  <div class="flex h-full w-full flex-col p-0 md:flex-row md:p-3">
    <!-- mobile top bar -->
    <div class="flex h-14 shrink-0 items-center justify-between border-b border-line bg-white px-4 md:hidden">
      <button class="icon-btn" aria-label="Open menu" @click="drawer = true"><Menu :size="18" /></button>
      <img src="/logo.svg" alt="Learnium" class="h-5" />
      <Avatar :name="user.name" :size="36" />
    </div>

    <!-- sidebar -->
    <aside class="relative z-40 hidden shrink-0 flex-col transition-[width] duration-300 md:flex" :class="collapsed ? 'w-[76px]' : 'w-[264px]'">
      <div class="flex h-14 items-center justify-between px-3">
        <RouterLink :to="session.home.value" class="flex items-center gap-2 pl-2" aria-label="Learnium home"><img v-if="!collapsed" src="/logo.svg" alt="Learnium" class="h-6" /><img v-else src="/favicon.svg" alt="Learnium" class="h-7 w-7" /></RouterLink>
        <button v-if="!collapsed" class="icon-btn border-transparent bg-transparent" aria-label="Collapse sidebar" @click="collapsed = true"><PanelLeftClose :size="18" /></button>
      </div>
      <button v-if="collapsed" class="icon-btn mx-auto mb-2 border-transparent bg-transparent" aria-label="Expand sidebar" @click="collapsed = false"><PanelLeftOpen :size="18" /></button>

      <button v-if="!collapsed" class="mx-1 mb-3 flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3 text-left text-[14px] font-medium ring-1 ring-line transition hover:bg-white" @click="switcher = true">
        <span class="truncate">{{ space }}</span><ChevronsUpDown :size="15" class="shrink-0 text-soft" />
      </button>

      <nav class="flex-1 space-y-0.5 overflow-y-auto px-1" aria-label="Main">
        <RouterLink v-for="n in items" :key="n.to" :to="n.to" :end="n.end" :title="n.label" v-slot="{ isActive, isExactActive }" custom>
          <a :href="n.to" class="group flex h-11 items-center gap-3 rounded-full px-3.5 text-[14px] transition" :class="[(n.end ? isExactActive : isActive) ? 'bg-white font-medium text-ink shadow-soft ring-1 ring-line' : 'text-mute hover:bg-white/70 hover:text-ink', collapsed && 'justify-center px-0']" @click.prevent="router.push(n.to)">
            <component :is="n.icon" :size="19" :stroke-width="1.7" />
            <span v-if="!collapsed" class="flex-1 truncate">{{ n.label }}</span>
            <span v-if="n.badge && !collapsed" class="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-medium" :class="(n.end ? isExactActive : isActive) ? 'bg-ink-deep text-white' : 'bg-white text-mute ring-1 ring-line'">{{ n.badge }}</span>
          </a>
        </RouterLink>
      </nav>

      <div class="relative p-1">
        <button class="flex w-full items-center gap-3 rounded-[22px] bg-gradient-to-r from-white to-[#f4ecfb] p-3 text-left ring-1 ring-line transition hover:shadow-soft" :class="collapsed && 'justify-center'" @click="menu = !menu">
          <Avatar :name="user.name" :size="38" />
          <span v-if="!collapsed" class="min-w-0 flex-1"><span class="block truncate text-[14px] font-medium">{{ user.name }}</span><span class="block truncate text-[12px] text-mute">{{ roles[session.state.role].label }}</span></span>
          <ChevronRight v-if="!collapsed" :size="16" class="text-soft" />
        </button>
        <div v-if="menu" class="absolute bottom-[78px] left-1 z-50 w-[240px] rounded-[20px] border border-line bg-white p-2 shadow-float">
          <button class="flex w-full items-center gap-3 rounded-full px-3 py-2.5 text-[14px] hover:bg-wash" @click="switcher = true; menu = false"><Repeat :size="16" />Switch demo role</button>
          <button class="flex w-full items-center gap-3 rounded-full px-3 py-2.5 text-[14px] hover:bg-wash" @click="out"><LogOut :size="16" />Sign out</button>
        </div>
      </div>
    </aside>

    <!-- main panel -->
    <main class="relative min-w-0 flex-1 overflow-hidden bg-white md:rounded-[28px] md:border md:border-line md:shadow-soft">
      <div id="scroller" class="h-full overflow-y-auto">
        <div class="absolute right-5 top-5 z-30 hidden md:block"><RouterLink :to="session.home.value.replace(/\/$/, '') + (user.side === 'app' ? '/messages' : user.side === 'school' ? '/messages' : '/support')" class="icon-btn relative" aria-label="Notifications"><Bell :size="18" /><i class="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#ff5d6c] ring-2 ring-white" /></RouterLink></div>
        <RouterView v-slot="{ Component }"><Transition name="page" mode="out-in"><component :is="Component" :key="route.path" /></Transition></RouterView>
        <div class="h-8" />
      </div>
    </main>

    <!-- mobile drawer -->
    <Teleport to="body">
      <div v-if="drawer" class="fixed inset-0 z-[70] bg-ink/35 md:hidden" @click.self="drawer = false">
        <div class="flex h-full w-[84%] max-w-[320px] flex-col bg-canvas p-3">
          <div class="flex items-center justify-between px-2"><img src="/logo.svg" alt="Learnium" class="h-6" /><button class="icon-btn" aria-label="Close menu" @click="drawer = false"><X :size="18" /></button></div>
          <button class="mt-4 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-left text-[14px] font-medium ring-1 ring-line" @click="switcher = true; drawer = false"><span class="truncate">{{ space }}</span><ChevronsUpDown :size="15" class="text-soft" /></button>
          <nav class="mt-3 flex-1 space-y-0.5 overflow-y-auto">
            <RouterLink v-for="n in items" :key="n.to" :to="n.to" :end="n.end" class="flex h-12 items-center gap-3 rounded-full px-4 text-[15px] text-mute" active-class="!bg-white !font-medium !text-ink ring-1 ring-line"><component :is="n.icon" :size="19" :stroke-width="1.7" /><span class="flex-1">{{ n.label }}</span><span v-if="n.badge" class="rounded-full bg-white px-2 text-[11px] ring-1 ring-line">{{ n.badge }}</span></RouterLink>
          </nav>
          <button class="flex items-center gap-3 rounded-full px-4 py-3 text-[15px] text-mute" @click="out"><LogOut :size="18" />Sign out</button>
        </div>
      </div>
    </Teleport>

    <!-- space / role switcher (demo) -->
    <Modal v-if="switcher" title="Switch view" sub="Demo only. In the live product you switch between your own spaces." width="440px" @close="switcher = false">
      <div class="space-y-2">
        <button v-for="(r, k) in roles" :key="k" class="flex w-full items-center gap-3 rounded-[20px] border p-3 text-left transition hover:bg-wash" :class="session.state.role === k ? 'border-brand bg-tint/40' : 'border-line'" @click="switchTo(k)">
          <Avatar :name="r.name" :size="40" /><span class="min-w-0 flex-1"><span class="block text-[14px] font-medium">{{ r.label }}</span><span class="block truncate text-[12.5px] text-mute">{{ r.title }}</span></span>
        </button>
      </div>
    </Modal>
  </div>
</template>
