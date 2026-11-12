import { reactive, computed } from 'vue';
import { roles } from '@/data/mock';

const KEY = 'learnium.session';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
const state = reactive({ role: read()?.role || null, collapsed: false });

export const session = {
  state,
  user: computed(() => (state.role ? roles[state.role] : null)),
  home: computed(() => (state.role ? '/' + roles[state.role].side : '/login')),
  signIn(role) { state.role = role; try { localStorage.setItem(KEY, JSON.stringify({ role })); } catch {} },
  signOut() { state.role = null; try { localStorage.removeItem(KEY); } catch {} },
};
