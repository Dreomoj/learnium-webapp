import { createRouter, createWebHistory } from 'vue-router';
import { session } from '@/store/session';
import { roles } from '@/data/mock';

const AppShell = () => import('@/layouts/AppShell.vue');
const pages = import.meta.glob('./pages/**/*.vue');
const p = (path) => pages[`./pages/${path}.vue`];

const routes = [
  { path: '/', redirect: () => session.home.value },
  { path: '/login', component: p('auth/Login'), meta: { public: true, title: 'Sign in' } },
  { path: '/join/:token?', component: p('auth/Join'), meta: { public: true, title: 'Join your school' } },
  { path: '/signup/school', component: p('auth/SchoolSignup'), meta: { public: true, title: 'Set up your school' } },

  { path: '/live/:id', component: p('live/Room'), meta: { title: 'Live class' } },

  {
    path: '/app', component: AppShell, meta: { side: 'app' },
    children: [
      { path: '', component: p('learner/Home'), meta: { title: 'Home' } },
      { path: 'learn', component: p('learner/Learn'), meta: { title: 'Learn' } },
      { path: 'learn/:id', component: p('learner/Lesson'), meta: { title: 'Lesson' } },
      { path: 'assignments', component: p('learner/Assignments'), meta: { title: 'Assignments' } },
      { path: 'progress', component: p('learner/Progress'), meta: { title: 'Progress' } },
      { path: 'family', component: p('learner/Family'), meta: { title: 'My children' } },
      { path: 'live', component: p('shared/LiveList'), meta: { title: 'Live classes' } },
      { path: 'talk', component: p('shared/Talk'), meta: { title: 'Talk' } },
      { path: 'messages', component: p('shared/Messages'), meta: { title: 'Messages' } },
      { path: 'settings', component: p('shared/Settings'), meta: { title: 'Settings' } },
    ],
  },
  {
    path: '/school', component: AppShell, meta: { side: 'school' },
    children: [
      { path: '', component: p('school/Home'), meta: { title: 'Home' } },
      { path: 'classes', component: p('school/Classes'), meta: { title: 'Classes' } },
      { path: 'classes/:id', component: p('school/ClassDetail'), meta: { title: 'Class' } },
      { path: 'people/learners/:id', component: p('school/LearnerDetail'), meta: { title: 'Learner' } },
      { path: 'people/teachers/:id', component: p('school/TeacherDetail'), meta: { title: 'Teacher', admin: true } },
      { path: 'people', component: p('school/People'), meta: { title: 'People', admin: true } },
      { path: 'live', component: p('shared/LiveList'), meta: { title: 'Live classes' } },
      { path: 'assignments', component: p('school/Assignments'), meta: { title: 'Assignments' } },
      { path: 'assignments/:id', component: p('school/AssignmentDetail'), meta: { title: 'Assignment' } },
      { path: 'curriculum', component: p('shared/Curriculum'), meta: { title: 'Curriculum' } },
      { path: 'curriculum/:cls/:subject', component: p('shared/CurriculumSubject'), meta: { title: 'Subject' } },
      { path: 'library', component: p('school/Library'), meta: { title: 'Library' } },
      { path: 'library/:id', component: p('school/LibraryDetail'), meta: { title: 'Lesson' } },
      { path: 'reports', component: p('school/Reports'), meta: { title: 'Reports' } },
      { path: 'messages', component: p('shared/Messages'), meta: { title: 'Messages' } },
      { path: 'talk', component: p('shared/Talk'), meta: { title: 'Talk' } },
      { path: 'billing', component: p('school/Billing'), meta: { title: 'Plan and billing', admin: true } },
      { path: 'billing/invoices/:id', component: p('shared/InvoiceDetail'), meta: { title: 'Invoice', admin: true } },
      { path: 'audit', component: p('school/Audit'), meta: { title: 'Audit log', admin: true } },
      { path: 'settings', component: p('school/Settings'), meta: { title: 'Settings', admin: true } },
    ],
  },
  {
    path: '/admin', component: AppShell, meta: { side: 'admin' },
    children: [
      { path: '', component: p('admin/Dashboard'), meta: { title: 'Dashboard' } },
      { path: 'tenants', component: p('admin/Tenants'), meta: { title: 'Tenants' } },
      { path: 'tenants/:id', component: p('admin/TenantDetail'), meta: { title: 'Tenant' } },
      { path: 'users/:id', component: p('admin/UserDetail'), meta: { title: 'User' } },
      { path: 'curriculum', component: p('shared/Curriculum'), meta: { title: 'Curriculum' } },
      { path: 'curriculum/:cls/:subject', component: p('shared/CurriculumSubject'), meta: { title: 'Subject' } },
      { path: 'performance', component: p('admin/Performance'), meta: { title: 'Performance' } },
      { path: 'waitlist', component: p('admin/Waitlist'), meta: { title: 'Waitlist' } },
      { path: 'waitlist/:id', component: p('admin/WaitlistDetail'), meta: { title: 'Waitlist entry' } },
      { path: 'users', component: p('admin/Users'), meta: { title: 'Users' } },
      { path: 'billing', component: p('admin/Billing'), meta: { title: 'Plans and billing' } },
      { path: 'billing/invoices/:id', component: p('shared/InvoiceDetail'), meta: { title: 'Invoice' } },
      { path: 'content', component: p('admin/Content'), meta: { title: 'Content library' } },
      { path: 'content/:id', component: p('admin/ContentDetail'), meta: { title: 'Lesson' } },
      { path: 'review', component: p('admin/Review'), meta: { title: 'Review queue' } },
      { path: 'support', component: p('admin/Support'), meta: { title: 'Support' } },
      { path: 'support/:id', component: p('admin/TicketDetail'), meta: { title: 'Ticket' } },
      { path: 'staff', component: p('admin/Staff'), meta: { title: 'Staff' } },
      { path: 'staff/:id', component: p('admin/StaffDetail'), meta: { title: 'Staff member' } },
      { path: 'audit', component: p('admin/Audit'), meta: { title: 'Audit log' } },
      { path: 'status', component: p('admin/Status'), meta: { title: 'System status' } },
    ],
  },
  { path: '/:pathMatch(.*)*', component: p('NotFound'), meta: { public: true, title: 'Not found' } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to) => {
  const role = session.state.role;
  if (!to.meta.public && !role) return { path: '/login', query: { next: to.fullPath } };
  if (role && to.matched.some((r) => r.meta.side)) {
    const side = to.matched.find((r) => r.meta.side).meta.side;
    if (roles[role].side !== side) return session.home.value;
  }
  if (to.meta.admin && role === 'teacher') return '/school';
});
router.afterEach((to) => { document.title = (to.meta.title ? to.meta.title + ' · ' : '') + 'Learnium'; document.getElementById('scroller')?.scrollTo(0, 0); });

export default router;
