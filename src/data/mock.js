import { reactive } from 'vue';
// Mock data for the front-end build. Replace with API calls later.
const D = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString(); };

export const roles = {
  learner: { label: 'Student', side: 'app', name: 'Amara Okafor', title: 'Student · Basic 2', email: 'amara@greenfield.learniumai.com' },
  guardian: { label: 'Parent', side: 'app', name: 'Ngozi Okafor', title: 'Parent', email: 'ngozi.okafor@gmail.com' },
  teacher: { label: 'Teacher', side: 'school', name: 'Tunde Adebayo', title: 'Teacher · Greenfield Academy', email: 'tunde@greenfield.learniumai.com' },
  schooladmin: { label: 'School admin', side: 'school', name: 'Mrs. Funke Bello', title: 'School admin · Greenfield Academy', email: 'head@greenfield.learniumai.com' },
  superadmin: { label: 'Learnium admin', side: 'admin', name: 'Dami Jones', title: 'Super admin · Learnium', email: 'dami@learniumai.com' },
};

const _school = { name: 'Greenfield Academy', slug: 'greenfield', plan: 'School', seats: 250, used: 184, city: 'Lekki, Lagos' };

export const levels = [
  { key: 'basic', label: 'Basic', tone: 'blue', done: 6, total: 12, blurb: 'Greetings, family and everyday words.' },
  { key: 'intermediate', label: 'Intermediate', tone: 'violet', done: 0, total: 14, blurb: 'Sentences, questions and places.', locked: true },
  { key: 'expert', label: 'Expert', tone: 'pink', done: 0, total: 16, blurb: 'Stories, conversation and fluency.', locked: true },
];

const _lessons = [
  { id: 'l1', title: 'Greetings', level: 'basic', words: ['Hello', 'Goodbye', 'Please', 'Thank you'], mins: 6, state: 'done', score: 96, tone: 'peach' },
  { id: 'l2', title: 'Little words', level: 'basic', words: ['Yes', 'No', 'Help', 'Good morning'], mins: 5, state: 'done', score: 92, tone: 'pink' },
  { id: 'l3', title: 'Family', level: 'basic', words: ['Mother', 'Father', 'Sister', 'Brother'], mins: 7, state: 'current', score: null, tone: 'violet' },
  { id: 'l4', title: 'Numbers 1 to 10', level: 'basic', words: ['One', 'Two', 'Three', 'Ten'], mins: 8, state: 'next', score: null, tone: 'sky' },
  { id: 'l5', title: 'Food and drink', level: 'basic', words: ['Water', 'Rice', 'Bread', 'Hungry'], mins: 7, state: 'next', score: null, tone: 'peach' },
  { id: 'l6', title: 'School', level: 'basic', words: ['Teacher', 'Book', 'Class', 'Learn'], mins: 6, state: 'next', score: null, tone: 'blue' },
  { id: 'l7', title: 'Feelings', level: 'basic', words: ['Happy', 'Sad', 'Tired', 'Angry'], mins: 6, state: 'next', score: null, tone: 'pink' },
  { id: 'l8', title: 'Days and time', level: 'basic', words: ['Today', 'Tomorrow', 'Morning', 'Night'], mins: 8, state: 'next', score: null, tone: 'violet' },
];

export const badges = [
  { id: 'b1', name: 'First sign', got: true, tone: 'peach' },
  { id: 'b2', name: '3 day streak', got: true, tone: 'pink' },
  { id: 'b3', name: 'Family words', got: true, tone: 'violet' },
  { id: 'b4', name: '7 day streak', got: false, tone: 'sky' },
  { id: 'b5', name: 'Perfect lesson', got: false, tone: 'blue' },
  { id: 'b6', name: 'Basic finished', got: false, tone: 'peach' },
];

const _me = { xp: 1350, streak: 4, week: [1, 1, 1, 1, 0, 0, 0], goalMins: 10, todayMins: 7 };

const _children = [
  { id: 'c1', name: 'Amara Okafor', grade: 'JSS 2', klass: 'JSS 2 Blue', streak: 4, week: 3, overdue: 1, level: 'Basic', pct: 50, last: 'Today, 8:10 AM' },
  { id: 'c2', name: 'Chidi Okafor', grade: 'Primary 5', klass: 'Primary 5 Gold', streak: 9, week: 5, overdue: 0, level: 'Basic', pct: 75, last: 'Yesterday' },
];

const _classes = [
  { id: 'k1', name: 'JSS 2 Blue', level: 'Basic', teacher: 'Tunde Adebayo', learners: 28, progress: 62, active: 24, term: 'Term 1', tone: 'blue' },
  { id: 'k2', name: 'Primary 5 Gold', level: 'Basic', teacher: 'Tunde Adebayo', learners: 31, progress: 74, active: 29, term: 'Term 1', tone: 'peach' },
  { id: 'k3', name: 'JSS 1 Green', level: 'Basic', teacher: 'Adaeze Nwosu', learners: 26, progress: 38, active: 15, term: 'Term 1', tone: 'violet' },
  { id: 'k4', name: 'SS 1 Signing Club', level: 'Intermediate', teacher: 'Adaeze Nwosu', learners: 18, progress: 81, active: 17, term: 'Term 1', tone: 'pink' },
];

const names = ['Amara Okafor', 'Chidi Okafor', 'Zainab Bello', 'Emeka Eze', 'Halima Yusuf', 'Tobi Adeyemi', 'Ife Balogun', 'Kemi Salako', 'David Obi', 'Sade Ogunleye', 'Musa Ibrahim', 'Ngozi Umeh', 'Segun Lawal', 'Blessing Udo'];
const _learners = names.map((n, i) => ({
  id: 'u' + i, name: n, klass: _classes[i % 4].name, grade: ['JSS 2', 'Primary 5', 'JSS 1', 'SS 1'][i % 4],
  streak: [4, 9, 0, 12, 2, 6, 0, 3, 8, 1, 5, 0, 7, 2][i], pct: [50, 75, 22, 88, 40, 66, 12, 58, 71, 33, 49, 8, 80, 44][i],
  accuracy: [94, 91, 72, 97, 85, 89, 64, 88, 93, 78, 86, 59, 95, 82][i], last: ['Today', 'Today', '9 days ago', 'Today', 'Yesterday', 'Today', '12 days ago', 'Yesterday', 'Today', '3 days ago', 'Today', '14 days ago', 'Today', 'Yesterday'][i],
  status: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0][i] ? 'Needs attention' : 'On track', guardian: ['Ngozi Okafor', 'Ngozi Okafor', 'Aisha Bello', 'Obi Eze', 'Yusuf Bala', 'Femi Adeyemi', 'Bola Balogun', 'Tayo Salako', 'Ada Obi', 'Kunle Ogunleye', 'Ibrahim Musa', 'Chike Umeh', 'Lanre Lawal', 'Emem Udo'][i],
}));

const _teachers = [
  { id: 't1', name: 'Tunde Adebayo', email: 'tunde@greenfield.learniumai.com', classes: 2, status: 'Active', last: 'Today' },
  { id: 't2', name: 'Adaeze Nwosu', email: 'adaeze@greenfield.learniumai.com', classes: 2, status: 'Active', last: 'Yesterday' },
  { id: 't3', name: 'Ibrahim Danjuma', email: 'ibrahim@greenfield.learniumai.com', classes: 0, status: 'Invited', last: 'Not yet' },
];

const _invitations = [
  { id: 'i1', who: 'ibrahim@greenfield.learniumai.com', role: 'Teacher', klass: '—', sent: '2 days ago', expires: 'in 12 days', status: 'Pending' },
  { id: 'i2', who: 'aisha.bello@gmail.com', role: 'Guardian', klass: 'JSS 1 Green', sent: '5 days ago', expires: 'in 9 days', status: 'Pending' },
  { id: 'i3', who: 'obi.eze@gmail.com', role: 'Guardian', klass: 'JSS 2 Blue', sent: '9 days ago', expires: 'in 5 days', status: 'Pending' },
  { id: 'i4', who: 'yusuf.bala@gmail.com', role: 'Guardian', klass: 'JSS 1 Green', sent: '13 days ago', expires: 'tomorrow', status: 'Expiring' },
];

const _assignments = [
  { id: 'a1', title: 'Family signs', lesson: 'Family', target: 'JSS 2 Blue', due: D(2), done: 18, total: 28, status: 'Active', tone: 'violet' },
  { id: 'a2', title: 'Greetings review', lesson: 'Greetings', target: 'Primary 5 Gold', due: D(-1), done: 29, total: 31, status: 'Overdue', tone: 'peach' },
  { id: 'a3', title: 'Numbers practice', lesson: 'Numbers 1 to 10', target: 'JSS 1 Green', due: D(5), done: 4, total: 26, status: 'Active', tone: 'sky' },
  { id: 'a4', title: 'Food and drink', lesson: 'Food and drink', target: 'SS 1 Signing Club', due: D(7), done: 0, total: 18, status: 'Scheduled', tone: 'pink' },
];

const _myTasks = [
  { id: 'm1', title: 'Family signs', lesson: 'Family', from: 'Mr. Adebayo', due: 'Due in 2 days', state: 'In progress', tone: 'violet' },
  { id: 'm2', title: 'Greetings review', lesson: 'Greetings', from: 'Mr. Adebayo', due: 'Overdue by 1 day', state: 'Late', tone: 'peach' },
  { id: 'm3', title: 'Numbers practice', lesson: 'Numbers 1 to 10', from: 'Mr. Adebayo', due: 'Due in 5 days', state: 'Not started', tone: 'sky' },
  { id: 'm4', title: 'Little words', lesson: 'Little words', from: 'Mr. Adebayo', due: 'Done · 92%', state: 'Done', tone: 'pink' },
];

const _liveSessions = [
  { id: 's1', title: 'JSS 2 Blue: Family signs', klass: 'JSS 2 Blue', host: 'Tunde Adebayo', when: 'Today · 11:00 AM', mins: 40, state: 'live', attending: 21, tone: 'violet' },
  { id: 's2', title: 'Primary 5 Gold: Numbers', klass: 'Primary 5 Gold', host: 'Tunde Adebayo', when: 'Today · 1:30 PM', mins: 30, state: 'soon', attending: 0, tone: 'peach' },
  { id: 's3', title: 'SS 1 Signing Club: Conversation', klass: 'SS 1 Signing Club', host: 'Adaeze Nwosu', when: 'Tomorrow · 10:00 AM', mins: 45, state: 'scheduled', attending: 0, tone: 'pink' },
  { id: 's4', title: 'JSS 1 Green: Greetings review', klass: 'JSS 1 Green', host: 'Adaeze Nwosu', when: 'Wed · 9:00 AM', mins: 30, state: 'scheduled', attending: 0, tone: 'sky' },
];
const _pastSessions = [
  { id: 'p1', title: 'JSS 2 Blue: Greetings', when: 'Mon · 11:00 AM', mins: 38, attended: 25, recorded: true },
  { id: 'p2', title: 'Primary 5 Gold: Little words', when: 'Fri · 1:30 PM', mins: 29, attended: 28, recorded: false },
  { id: 'p3', title: 'SS 1 Signing Club: Questions', when: 'Thu · 10:00 AM', mins: 44, attended: 16, recorded: true },
];

const _alerts = [
  { id: 'f1', title: 'Blessing Udo has not practised for 14 days', klass: 'SS 1 Signing Club', tone: 'bad', kind: 'Inactive', who: 'Blessing Udo' },
  { id: 'f2', title: 'Ife Balogun missed 3 signs in Family', klass: 'JSS 1 Green', tone: 'warn', kind: 'Accuracy', who: 'Ife Balogun' },
  { id: 'f3', title: 'Greetings review is overdue for 2 learners', klass: 'Primary 5 Gold', tone: 'warn', kind: 'Overdue', who: '2 learners' },
  { id: 'f4', title: 'Zainab Bello dropped from 82% to 72% accuracy', klass: 'JSS 1 Green', tone: 'warn', kind: 'Accuracy', who: 'Zainab Bello' },
];

const _threads = [
  { id: 'th1', who: 'Mr. Adebayo', role: 'Teacher', about: 'Amara Okafor', last: 'Amara did very well on Greetings. Try the Family signs together this weekend.', when: '9:40 AM', unread: 1 },
  { id: 'th2', who: 'Mrs. Nwosu', role: 'Teacher', about: 'Chidi Okafor', last: 'Thanks for letting me know. I will extend the due date.', when: 'Yesterday', unread: 0 },
  { id: 'th3', who: 'Greenfield Academy', role: 'Announcement', about: 'Whole school', last: 'Live classes start Monday. Please test your camera in advance.', when: 'Mon', unread: 0 },
];

const _announcements = [
  { id: 'n1', title: 'Live classes start Monday', to: 'Whole school', when: 'Mon', body: 'Please test your camera and microphone in the join check before class.' },
  { id: 'n2', title: 'Term 1 progress reports', to: 'All guardians', when: 'Last week', body: 'Reports are now available in each child\'s Progress page.' },
];

export const schoolStats = { activeLearners: 163, completed: 1248, avgStreak: 5.2, onTime: 78, liveThisWeek: 9, enrolled: 184 };
export const weekly = [
  { d: 'Mon', v: 112 }, { d: 'Tue', v: 134 }, { d: 'Wed', v: 128 }, { d: 'Thu', v: 151 }, { d: 'Fri', v: 98 }, { d: 'Sat', v: 40 }, { d: 'Sun', v: 52 },
];

const _checklist = [
  { id: 'c1', label: 'Add your school logo', done: true },
  { id: 'c2', label: 'Invite a teacher', done: true },
  { id: 'c3', label: 'Create a class', done: true },
  { id: 'c4', label: 'Add learners', done: true },
  { id: 'c5', label: 'Schedule your first live class', done: false },
];

const _library = [
  { id: 'lb1', title: 'Greetings', level: 'Basic', signs: 8, kind: 'Shared', status: 'Approved', tone: 'peach' },
  { id: 'lb2', title: 'Family', level: 'Basic', signs: 10, kind: 'Shared', status: 'Approved', tone: 'violet' },
  { id: 'lb3', title: 'Numbers 1 to 10', level: 'Basic', signs: 10, kind: 'Shared', status: 'Approved', tone: 'sky' },
  { id: 'lb4', title: 'Greenfield places', level: 'Basic', signs: 7, kind: 'Private', status: 'Draft', tone: 'pink' },
  { id: 'lb5', title: 'Sports day', level: 'Basic', signs: 9, kind: 'Private', status: 'In review', tone: 'blue' },
  { id: 'lb6', title: 'Questions', level: 'Intermediate', signs: 12, kind: 'Shared', status: 'Approved', tone: 'violet' },
];

const _plans = [
  { id: 'free', name: 'Personal', price: '₦0', per: 'forever', note: 'Basic lessons for one learner', features: ['Basic level', 'Streak and XP', 'Talk, 10 min a day'], tenants: 842 },
  { id: 'family', name: 'Family', price: '₦4,500', per: 'per month', note: 'Up to 5 learners', features: ['All levels', 'Learn with your child', 'Talk, unlimited', 'Weekly summaries'], tenants: 211 },
  { id: 'school', name: 'School', price: '₦1,200', per: 'per learner / month', note: 'Classes, live and reports', features: ['Everything in Family', 'Live classes and translation', 'Class reports and exports', 'Teacher and admin tools'], tenants: 38 },
  { id: 'custom', name: 'Custom', price: 'Talk to us', per: '', note: 'Networks and funders', features: ['SSO', 'Custom domain', 'Funder reporting', 'Priority support'], tenants: 3 },
];
const _invoices = [
  { id: 'INV-0412', tenant: 'Greenfield Academy', date: '1 Nov 2026', due: '8 Nov 2026', amount: '₦220,800', status: 'Paid', method: 'Bank transfer', lines: '184 learners × ₦1,200' },
  { id: 'INV-0377', tenant: 'Greenfield Academy', date: '1 Oct 2026', due: '8 Oct 2026', amount: '₦214,800', status: 'Paid', method: 'Card', lines: '179 learners × ₦1,200' },
  { id: 'INV-0341', tenant: 'Greenfield Academy', date: '1 Sep 2026', due: '8 Sep 2026', amount: '₦198,000', status: 'Paid', method: 'Bank transfer', lines: '165 learners × ₦1,200' },
  { id: 'INV-0431', tenant: 'Bright Futures Centre', date: '1 Nov 2026', due: '8 Nov 2026', amount: '₦69,600', status: 'Unpaid', method: 'Card', lines: '58 learners × ₦1,200' },
  { id: 'INV-0432', tenant: 'Hope Special School', date: '1 Nov 2026', due: '8 Nov 2026', amount: '₦115,200', status: 'Paid', method: 'Bank transfer', lines: '96 learners × ₦1,200' },
];

const _audit = [
  { id: 'au1', who: 'Funke Bello', action: 'Invited a teacher', target: 'ibrahim@greenfield…', when: 'Today, 9:12 AM', ip: '102.89.34.10' },
  { id: 'au2', who: 'Tunde Adebayo', action: 'Exported class report', target: 'JSS 2 Blue', when: 'Today, 8:30 AM', ip: '102.89.34.52' },
  { id: 'au3', who: 'Funke Bello', action: 'Changed a role', target: 'Adaeze Nwosu to Teacher', when: 'Yesterday, 4:02 PM', ip: '102.89.34.10' },
  { id: 'au4', who: 'Adaeze Nwosu', action: 'Started a live class', target: 'SS 1 Signing Club', when: 'Yesterday, 10:00 AM', ip: '102.89.34.77' },
  { id: 'au5', who: 'Funke Bello', action: 'Updated school profile', target: 'Logo and colour', when: 'Mon, 2:20 PM', ip: '102.89.34.10' },
];

// ---------- super admin ----------
const _tenants = [
  { id: 'tn1', name: 'Greenfield Academy', slug: 'greenfield', city: 'Lekki, Lagos', plan: 'School', status: 'Active', learners: 184, seats: 250, active: 89, last: 'Today', mrr: '₦220,800', tone: 'blue' },
  { id: 'tn2', name: 'Hope Special School', slug: 'hope', city: 'Ikeja, Lagos', plan: 'School', status: 'Active', learners: 96, seats: 120, active: 94, last: 'Today', mrr: '₦115,200', tone: 'peach' },
  { id: 'tn3', name: 'Unity Primary', slug: 'unity', city: 'Abuja', plan: 'School', status: 'Trial', learners: 22, seats: 30, active: 73, last: 'Yesterday', mrr: '₦0', tone: 'violet' },
  { id: 'tn4', name: 'Bright Futures Centre', slug: 'bright', city: 'Ibadan', plan: 'School', status: 'Past due', learners: 58, seats: 80, active: 37, last: '6 days ago', mrr: '₦69,600', tone: 'pink' },
  { id: 'tn5', name: 'Sound of Hands NGO', slug: 'soh', city: 'Port Harcourt', plan: 'Custom', status: 'Active', learners: 140, seats: 200, active: 82, last: 'Today', mrr: 'Sponsored', tone: 'sky' },
  { id: 'tn6', name: 'Kings College Annex', slug: 'kings', city: 'Enugu', plan: 'School', status: 'Suspended', learners: 40, seats: 60, active: 0, last: '3 weeks ago', mrr: '₦0', tone: 'blue' },
];
const _waitlist = [
  { id: 'w1', name: 'Mrs. Aisha Garba', email: 'aisha@sunrise.edu.ng', who: 'School', country: 'Nigeria', lang: 'Hausa', src: 'Website modal', when: 'Today', size: '420 learners', status: 'New', note: '' },
  { id: 'w2', name: 'Emeka Okeke', email: 'emeka.okeke@gmail.com', who: 'Family', country: 'Nigeria', lang: 'Igbo', src: 'Website modal', when: 'Today' },
  { id: 'w3', name: 'Kofi Mensah', email: 'kofi@deafcentre.gh', who: 'School', country: 'Ghana', lang: 'English', src: 'Demo call', when: 'Yesterday' },
  { id: 'w4', name: 'Folake Ajayi', email: 'folake.ajayi@gmail.com', who: 'Family', country: 'Nigeria', lang: 'Yoruba', src: 'Website modal', when: 'Yesterday' },
  { id: 'w5', name: 'Grace Eze', email: 'grace@hopeacademy.ng', who: 'School', country: 'Nigeria', lang: 'English', src: 'LinkedIn', when: 'Mon' },
];
const _reviewQueue = [
  { id: 'r1', sign: 'Thank you', lesson: 'Greetings', contentId: 'lb1', signer: 'Chinedu A. (deaf signer)', flags: 4, status: 'Flagged', note: 'Hand shape unclear at the end.', tone: 'peach' },
  { id: 'r2', sign: 'Sister', lesson: 'Family', contentId: 'lb2', signer: 'Chinedu A. (deaf signer)', flags: 0, status: 'In review', note: 'New recording, v2.', tone: 'violet' },
  { id: 'r3', sign: 'Hospital', lesson: 'Places', signer: 'Amina S. (deaf signer)', flags: 0, status: 'In review', note: 'Proposed by Hope Special School.', tone: 'pink' },
  { id: 'r4', sign: 'Water', lesson: 'Food and drink', signer: 'Amina S. (deaf signer)', flags: 2, status: 'Flagged', note: 'Regional variant, check with reviewers.', tone: 'sky' },
];
export const platform = {
  tenants: 41, learners: 8214, lessonsDone: 62110, signins: 19430, mrr: '₦2.8M', trials: 9,
  growth: [22, 25, 27, 30, 33, 36, 41], labels: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
};
const _staff = [
  { id: 'sf1', name: 'Dami Jones', email: 'dami@learniumai.com', role: 'Super admin', mfa: true, last: 'Today' },
  { id: 'sf2', name: 'Ola Martins', email: 'ola@learniumai.com', role: 'Support', mfa: true, last: 'Today' },
  { id: 'sf3', name: 'Chinedu Anya', email: 'chinedu@learniumai.com', role: 'Content reviewer', mfa: true, last: 'Yesterday' },
  { id: 'sf4', name: 'Amina Sule', email: 'amina@learniumai.com', role: 'Content reviewer', mfa: true, last: '3 days ago' },
];
export const systemStatus = [
  { name: 'Web app', state: 'Operational', ms: '184 ms' },
  { name: 'Live classes (real-time video)', state: 'Operational', ms: '212 ms' },
  { name: 'Translation service', state: 'Degraded', ms: '1.9 s' },
  { name: 'Email delivery', state: 'Operational', ms: '99.4%' },
  { name: 'Video storage and CDN', state: 'Operational', ms: '96 ms' },
  { name: 'Payments', state: 'Operational', ms: '99.9%' },
];
const _supportTickets = [
  { id: 'tk1', tenant: 'Bright Futures Centre', subject: 'Payment failed twice', role: 'School admin', from: 'Mrs. Bola Ade', email: 'bola@brightfutures.ng', when: '1 h ago', state: 'Open', priority: 'High', category: 'Billing', assignee: 'Ola Martins', page: '/school/billing', device: 'Chrome 130 on Windows', messages: [{ me: false, who: 'Mrs. Bola Ade', t: 'Our card was declined twice this week but the bank says nothing is wrong. Learners are being locked out of live classes.', when: '1 h ago' }], notes: [], activity: [{ who: 'System', text: 'Ticket created from the billing page', when: '1 h ago' }], fixes: [] },
  { id: 'tk2', tenant: 'Hope Special School', subject: 'Learners cannot join live class', role: 'Teacher', from: 'Mr. Segun Ola', email: 'segun@hope.edu.ng', when: '3 h ago', state: 'Open', priority: 'Urgent', category: 'Live class', assignee: 'Dami Jones', page: '/live/s2', device: 'Safari on iPad, 3G network', messages: [{ me: false, who: 'Mr. Segun Ola', t: 'Half my class sees a spinning wheel when they press Join. It worked last week.', when: '3 h ago' }, { me: true, who: 'Ola Martins', t: 'Thanks Segun, looking into it now. Are they on school wifi or mobile data?', when: '2 h ago' }], notes: [{ who: 'Ola Martins', text: 'Translation service is degraded, may be related.', when: '2 h ago' }], activity: [{ who: 'System', text: 'Ticket created from the live room', when: '3 h ago' }, { who: 'Ola Martins', text: 'Replied to the school', when: '2 h ago' }], fixes: [] },
  { id: 'tk3', tenant: 'Unity Primary', subject: 'How do I import learners?', role: 'School admin', from: 'Mrs. Ify Obi', email: 'ify@unity.edu.ng', when: 'Yesterday', state: 'Waiting', priority: 'Low', category: 'Import', assignee: 'Ola Martins', page: '/school/people', device: 'Chrome 129 on Android', messages: [{ me: false, who: 'Mrs. Ify Obi', t: 'We have 30 learners on paper. Is there a template?', when: 'Yesterday' }, { me: true, who: 'Ola Martins', t: 'Yes. Open People, choose Import CSV, then Get template. Send it back when you are done and I will check it.', when: 'Yesterday' }], notes: [], activity: [{ who: 'System', text: 'Ticket created from People', when: 'Yesterday' }, { who: 'Ola Martins', text: 'Replied to the school', when: 'Yesterday' }], fixes: [] },
  { id: 'tk4', tenant: 'Kings College Annex', subject: 'Teacher locked out after 5 attempts', role: 'Teacher', from: 'Mr. Chuka Eze', email: 'chuka@kings.edu.ng', when: '2 days ago', state: 'Open', priority: 'Medium', category: 'Account', assignee: 'Unassigned', page: '/login', device: 'Firefox on Windows', messages: [{ me: false, who: 'Mr. Chuka Eze', t: 'I forgot my password and now my account is locked. I have a class at 9.', when: '2 days ago' }], notes: [], activity: [{ who: 'System', text: 'Ticket created from the sign-in page', when: '2 days ago' }], fixes: [] },
  { id: 'tk5', tenant: 'Greenfield Academy', subject: 'Guardian cannot see her child\'s progress', role: 'Guardian', from: 'Ngozi Okafor', email: 'ngozi.okafor@gmail.com', when: 'Last week', state: 'Resolved', priority: 'Medium', category: 'Account', assignee: 'Ola Martins', page: '/app/family', device: 'Safari on iPhone', messages: [{ me: false, who: 'Ngozi Okafor', t: 'Only one of my children shows up.', when: 'Last week' }, { me: true, who: 'Ola Martins', t: 'Linked Chidi to your account. Please refresh and check.', when: 'Last week' }], notes: [], activity: [{ who: 'Ola Martins', text: 'Resolved: linked second child', when: 'Last week' }], fixes: ['Linked guardian to second learner'], resolution: 'Linked the second child to the guardian account.' },
];
const _users = [
  { id: 'x1', name: 'Funke Bello', email: 'head@greenfield.learniumai.com', tenants: 'Greenfield Academy', role: 'School admin', last: 'Today', status: 'Active' },
  { id: 'x2', name: 'Ngozi Okafor', email: 'ngozi.okafor@gmail.com', tenants: 'Greenfield Academy, Personal', role: 'Guardian', last: 'Today', status: 'Active' },
  { id: 'x3', name: 'Tunde Adebayo', email: 'tunde@greenfield.learniumai.com', tenants: 'Greenfield Academy', role: 'Teacher', last: 'Today', status: 'Active' },
  { id: 'x4', name: 'Aisha Garba', email: 'aisha@sunrise.edu.ng', tenants: '—', role: 'Waitlist', last: '—', status: 'Invited' },
  { id: 'x5', name: 'Kofi Mensah', email: 'kofi@deafcentre.gh', tenants: 'Unity Primary', role: 'Teacher', last: 'Yesterday', status: 'Locked' },
];

export const phrases = ['Hello, I am deaf and I sign', 'Please face me and speak slowly', 'I need help', 'Thank you'];
export const demoConvo = [
  { who: 'them', text: 'Good morning, how can I help you today?' },
  { who: 'me', text: 'Good morning. I would like a glass of water, please.' },
  { who: 'them', text: 'Of course. Would you like it cold?' },
];

// reactive so the demo app can add, edit and remove things
export const school = reactive(_school);
export const me = reactive(_me);
export const checklist = reactive(_checklist);
export const classes = reactive(_classes);
export const learners = reactive(_learners);
export const teachers = reactive(_teachers);
export const invitations = reactive(_invitations);
export const assignments = reactive(_assignments);
export const myTasks = reactive(_myTasks);
export const liveSessions = reactive(_liveSessions);
export const pastSessions = reactive(_pastSessions);
export const alerts = reactive(_alerts);
export const threads = reactive(_threads);
export const announcements = reactive(_announcements);
export const library = reactive(_library);
export const plans = reactive(_plans);
export const invoices = reactive(_invoices);
_audit.forEach((x) => { x.tenant ||= 'Greenfield Academy'; });
export const audit = reactive(_audit);
export const tenants = reactive(_tenants);
export const waitlist = reactive(_waitlist);
export const reviewQueue = reactive(_reviewQueue);
export const staff = reactive(_staff);
export const supportTickets = reactive(_supportTickets);
export const users = reactive(_users);
export const children = reactive(_children);
export const lessons = reactive(_lessons);

// ---- Content library workflow (shared by Content, ContentDetail and Review) ----
// status: Draft -> In review -> Published, or Changes requested / Archived
const mkSigns = (words, ok = 'Approved') => words.map((w, i) => ({ id: 's' + i + w, word: w, clip: ok !== 'Pending', signer: ['Chinedu A.', 'Amina S.'][i % 2], ok }));
const ago = (n) => (n === 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n} days ago`);
const _content = [
  { id: 'lb1', title: 'Greetings', level: 'Basic', category: 'Everyday', description: 'Hello, goodbye and polite words for daily use.', status: 'Published', tone: 'peach', v: 3, owner: 'Chinedu A.', updated: ago(9), nslReviewed: true, signs: mkSigns(['Hello', 'Goodbye', 'Please', 'Thank you', 'Sorry', 'Welcome', 'Good morning', 'Good night']), comments: [], history: [{ v: 3, by: 'Chinedu A.', when: ago(9), action: 'Published', note: 'Re-recorded Thank you' }, { v: 2, by: 'Amina S.', when: ago(30), action: 'Published', note: 'Added Welcome' }, { v: 1, by: 'Chinedu A.', when: ago(70), action: 'Published', note: 'First version' }] },
  { id: 'lb2', title: 'Family', level: 'Basic', category: 'People', description: 'Words for close family members.', status: 'Published', tone: 'violet', v: 3, owner: 'Amina S.', updated: ago(14), nslReviewed: true, signs: mkSigns(['Mother', 'Father', 'Sister', 'Brother', 'Baby', 'Grandmother', 'Grandfather', 'Aunt', 'Uncle', 'Cousin']), comments: [], history: [{ v: 3, by: 'Amina S.', when: ago(14), action: 'Published', note: 'New recording for Sister' }, { v: 2, by: 'Chinedu A.', when: ago(40), action: 'Published', note: 'Added extended family' }, { v: 1, by: 'Amina S.', when: ago(80), action: 'Published', note: 'First version' }] },
  { id: 'lb3', title: 'Numbers 1 to 10', level: 'Basic', category: 'Numbers', description: 'Counting from one to ten.', status: 'Published', tone: 'sky', v: 3, owner: 'Chinedu A.', updated: ago(21), nslReviewed: true, signs: mkSigns(['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']), comments: [], history: [{ v: 3, by: 'Chinedu A.', when: ago(21), action: 'Published', note: 'Clearer framing' }, { v: 1, by: 'Chinedu A.', when: ago(90), action: 'Published', note: 'First version' }] },
  { id: 'lb6', title: 'Questions', level: 'Intermediate', category: 'Conversation', description: 'Asking who, what, where, when and why.', status: 'Published', tone: 'violet', v: 3, owner: 'Amina S.', updated: ago(18), nslReviewed: true, signs: mkSigns(['Who', 'What', 'Where', 'When', 'Why', 'How', 'Which', 'How many', 'How much', 'Can you', 'Do you', 'Is it']), comments: [], history: [{ v: 3, by: 'Amina S.', when: ago(18), action: 'Published', note: 'Fixed facial grammar on Why' }, { v: 1, by: 'Amina S.', when: ago(75), action: 'Published', note: 'First version' }] },
  { id: 'l4', title: 'Numbers 11 to 20', level: 'Basic', category: 'Numbers', description: 'Counting from eleven to twenty.', status: 'In review', tone: 'sky', v: 1, owner: 'Chinedu A.', updated: ago(1), nslReviewed: false, signs: mkSigns(['Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen']), comments: [], history: [{ v: 1, by: 'Chinedu A.', when: ago(1), action: 'Submitted for review', note: 'Ready for NSL review' }] },
  { id: 'l5', title: 'Food and drink', level: 'Basic', category: 'Everyday', description: 'Common foods and drinks.', status: 'Changes requested', tone: 'peach', v: 1, owner: 'Amina S.', updated: ago(2), nslReviewed: false, signs: [...mkSigns(['Water', 'Rice', 'Bread']), { id: 'sHungry', word: 'Hungry', clip: true, signer: 'Amina S.', ok: 'Flagged' }, { id: 'sTea', word: 'Tea', clip: false, signer: '', ok: 'Pending' }], comments: [{ id: 'cm1', by: 'Dami J.', when: ago(2), text: 'Hungry has a regional variant. Please re-record with the standard NSL sign and add Tea.' }], history: [{ v: 1, by: 'Dami J.', when: ago(2), action: 'Changes requested', note: 'Re-record Hungry, add Tea' }, { v: 1, by: 'Amina S.', when: ago(4), action: 'Submitted for review', note: '' }] },
  { id: 'l6', title: 'School', level: 'Basic', category: 'Places', description: 'Words used in school.', status: 'Draft', tone: 'blue', v: 1, owner: 'Chinedu A.', updated: ago(3), nslReviewed: false, signs: [...mkSigns(['Teacher', 'Book']), ...mkSigns(['Class', 'Learn'], 'Pending')], comments: [], history: [{ v: 1, by: 'Chinedu A.', when: ago(3), action: 'Created', note: 'Draft started' }] },
  { id: 'lb7', title: 'Feelings', level: 'Intermediate', category: 'Conversation', description: 'Describing how you feel.', status: 'Draft', tone: 'pink', v: 1, owner: 'Amina S.', updated: ago(6), nslReviewed: false, signs: mkSigns(['Happy', 'Sad', 'Tired', 'Angry'], 'Pending'), comments: [], history: [{ v: 1, by: 'Amina S.', when: ago(6), action: 'Created', note: 'Draft started' }] },
  { id: 'lb8', title: 'Old greetings (2024)', level: 'Basic', category: 'Everyday', description: 'Replaced by Greetings.', status: 'Archived', tone: 'peach', v: 2, owner: 'Chinedu A.', updated: ago(120), nslReviewed: true, signs: mkSigns(['Hello', 'Goodbye']), comments: [], history: [{ v: 2, by: 'Dami J.', when: ago(120), action: 'Archived', note: 'Replaced by Greetings v1' }] },
];
export const contentItems = reactive(_content);
export const contentCategories = ['Everyday', 'People', 'Numbers', 'Places', 'Conversation', 'Stories'];

// ---- Platform directory: classes, teachers and learners for tenants other than Greenfield ----
const _extraClasses = [
  { id: 'xk1', tid: 'tn2', name: 'Hope Blue', level: 'Basic', teacher: 'Segun Ola', learners: 32, progress: 81, active: 30, term: 'Term 1', tone: 'blue' },
  { id: 'xk2', tid: 'tn2', name: 'Hope Gold', level: 'Basic', teacher: 'Kemi Adisa', learners: 34, progress: 74, active: 31, term: 'Term 1', tone: 'peach' },
  { id: 'xk3', tid: 'tn2', name: 'Hope Signing Club', level: 'Intermediate', teacher: 'Segun Ola', learners: 30, progress: 88, active: 29, term: 'Term 1', tone: 'violet' },
  { id: 'xk4', tid: 'tn3', name: 'Primary 3 A', level: 'Basic', teacher: 'Ify Obi', learners: 12, progress: 44, active: 7, term: 'Term 1', tone: 'pink' },
  { id: 'xk5', tid: 'tn3', name: 'Primary 4 B', level: 'Basic', teacher: 'Daniel Eke', learners: 10, progress: 52, active: 8, term: 'Term 1', tone: 'sky' },
  { id: 'xk6', tid: 'tn4', name: 'Year 7', level: 'Basic', teacher: 'Tayo Ajayi', learners: 30, progress: 31, active: 10, term: 'Term 1', tone: 'pink' },
  { id: 'xk7', tid: 'tn4', name: 'Year 8', level: 'Basic', teacher: 'Nkechi Obi', learners: 28, progress: 42, active: 11, term: 'Term 1', tone: 'blue' },
  { id: 'xk8', tid: 'tn5', name: 'Beginners 1', level: 'Basic', teacher: 'Amina Yusuf', learners: 50, progress: 79, active: 41, term: 'Term 1', tone: 'sky' },
  { id: 'xk9', tid: 'tn5', name: 'Beginners 2', level: 'Basic', teacher: 'Amina Yusuf', learners: 45, progress: 83, active: 40, term: 'Term 1', tone: 'peach' },
  { id: 'xk10', tid: 'tn5', name: 'Advanced', level: 'Expert', teacher: 'Joy Okoro', learners: 45, progress: 90, active: 44, term: 'Term 1', tone: 'violet' },
  { id: 'xk11', tid: 'tn6', name: 'JSS 1', level: 'Basic', teacher: 'Chuka Eze', learners: 40, progress: 18, active: 0, term: 'Term 1', tone: 'blue' },
];
const _extraTeachers = [
  ['xt1', 'tn2', 'Segun Ola', 'segun@hope.edu.ng', 'Today'], ['xt2', 'tn2', 'Kemi Adisa', 'kemi@hope.edu.ng', 'Today'],
  ['xt3', 'tn3', 'Ify Obi', 'ify@unity.edu.ng', 'Yesterday'], ['xt4', 'tn3', 'Daniel Eke', 'daniel@unity.edu.ng', 'Today'],
  ['xt5', 'tn4', 'Tayo Ajayi', 'tayo@brightfutures.ng', '6 days ago'], ['xt6', 'tn4', 'Nkechi Obi', 'nkechi@brightfutures.ng', '4 days ago'],
  ['xt7', 'tn5', 'Amina Yusuf', 'amina@soundofhands.org', 'Today'], ['xt8', 'tn5', 'Joy Okoro', 'joy@soundofhands.org', 'Today'],
  ['xt9', 'tn6', 'Chuka Eze', 'chuka@kings.edu.ng', '3 weeks ago'],
].map(([id, tid, name, email, last]) => ({ id, tid, name, email, classes: 0, status: 'Active', last }));
const _extraLearners = [
  ['xl1', 'tn5', 'Chioma Eze', 'Advanced', 28, 96, 98, 'Today', 'Obi Eze'], ['xl2', 'tn5', 'Yakubu Lawal', 'Advanced', 21, 93, 95, 'Today', 'Hadiza Lawal'],
  ['xl3', 'tn2', 'Adaobi Nnadi', 'Hope Signing Club', 19, 91, 94, 'Today', 'Ike Nnadi'], ['xl4', 'tn2', 'Tolu Bankole', 'Hope Blue', 14, 85, 90, 'Yesterday', 'Sade Bankole'],
  ['xl5', 'tn5', 'Ruth Akpan', 'Beginners 2', 17, 84, 92, 'Today', 'Idara Akpan'], ['xl6', 'tn3', 'Femi Salau', 'Primary 4 B', 6, 55, 71, 'Yesterday', 'Ayo Salau'],
  ['xl7', 'tn4', 'Zara Idris', 'Year 8', 1, 38, 64, '5 days ago', 'Maryam Idris'], ['xl8', 'tn6', 'Obinna Ugo', 'JSS 1', 0, 16, 55, '3 weeks ago', 'Chike Ugo'],
].map(([id, tid, name, klass, streak, pct, accuracy, last, guardian]) => ({ id, tid, name, klass, extra: [], grade: '', streak, pct, accuracy, last, status: pct < 40 ? 'Needs attention' : 'On track', guardian }));
export const extraClasses = reactive(_extraClasses);
export const extraTeachers = reactive(_extraTeachers);
export const extraLearners = reactive(_extraLearners);
// Greenfield learners can be in more than one class
learners.forEach((l) => { l.extra ||= []; l.tid = 'tn1'; });
classes.forEach((c) => { c.tid = 'tn1'; c.coTeachers ||= []; });
teachers.forEach((t) => { t.tid = 'tn1'; });
extraClasses.forEach((c) => { c.coTeachers ||= []; });

// Make the Users directory look like a real platform
const tName = (id) => _tenants.find((t) => t.id === id).name;
[['x6', 'Adaeze Nwosu', 'adaeze@greenfield.learniumai.com', 'Greenfield Academy', 'Teacher', 'Yesterday', 'Active'], ['x7', 'Ibrahim Danjuma', 'ibrahim@greenfield.learniumai.com', 'Greenfield Academy', 'Teacher', '—', 'Invited'],
  ['x8', 'Aisha Bello', 'aisha.bello@gmail.com', 'Greenfield Academy', 'Guardian', 'Today', 'Active'], ['x9', 'Obi Eze', 'obi.eze@gmail.com', 'Greenfield Academy', 'Guardian', '2 days ago', 'Active'], ['x10', 'Yusuf Bala', 'yusuf.bala@gmail.com', 'Greenfield Academy', 'Guardian', 'Yesterday', 'Active'],
].forEach(([id, name, email, tenants, role, last, status]) => users.push({ id, name, email, tenants, role, last, status }));
_extraTeachers.forEach((t) => users.push({ id: 'u' + t.id, name: t.name, email: t.email, tenants: tName(t.tid), role: 'Teacher', last: t.last, status: t.last === '3 weeks ago' ? 'Locked' : 'Active', tid: t.tid }));
[['Ife Balogun', 'u6'], ['Zainab Bello', 'u2'], ['Amara Okafor', 'u0'], ['Emeka Eze', 'u3']].forEach(([name, lid], i) => { const l = learners.find((x) => x.id === lid); users.push({ id: 'xlu' + i, name, email: `${name.toLowerCase().replace(/\W+/g, '.')}@greenfield.learniumai.com`, tenants: 'Greenfield Academy', role: 'Learner', last: l.last, status: 'Active', learnerId: lid }); });
_extraLearners.forEach((l, i) => users.push({ id: 'xle' + i, name: l.name, email: `${l.name.toLowerCase().replace(/\W+/g, '.')}@learner.learniumai.com`, tenants: tName(l.tid), role: 'Learner', last: l.last, status: 'Active', learnerId: l.id, tid: l.tid }));
users.forEach((u) => { if (!u.tid) u.tid = tenants.find((t) => u.tenants.split(', ').includes(t.name))?.id || null; });
