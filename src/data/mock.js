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
  { id: 'INV-0412', date: '1 Nov 2026', amount: '₦220,800', status: 'Paid', method: 'Bank transfer' },
  { id: 'INV-0377', date: '1 Oct 2026', amount: '₦214,800', status: 'Paid', method: 'Card' },
  { id: 'INV-0341', date: '1 Sep 2026', amount: '₦198,000', status: 'Paid', method: 'Bank transfer' },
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
  { id: 'w1', name: 'Mrs. Aisha Garba', email: 'aisha@sunrise.edu.ng', who: 'School', country: 'Nigeria', lang: 'Hausa', src: 'Website modal', when: 'Today' },
  { id: 'w2', name: 'Emeka Okeke', email: 'emeka.okeke@gmail.com', who: 'Family', country: 'Nigeria', lang: 'Igbo', src: 'Website modal', when: 'Today' },
  { id: 'w3', name: 'Kofi Mensah', email: 'kofi@deafcentre.gh', who: 'School', country: 'Ghana', lang: 'English', src: 'Demo call', when: 'Yesterday' },
  { id: 'w4', name: 'Folake Ajayi', email: 'folake.ajayi@gmail.com', who: 'Family', country: 'Nigeria', lang: 'Yoruba', src: 'Website modal', when: 'Yesterday' },
  { id: 'w5', name: 'Grace Eze', email: 'grace@hopeacademy.ng', who: 'School', country: 'Nigeria', lang: 'English', src: 'LinkedIn', when: 'Mon' },
];
const _reviewQueue = [
  { id: 'r1', sign: 'Thank you', lesson: 'Greetings', signer: 'Chinedu A. (deaf signer)', flags: 4, status: 'Flagged', note: 'Hand shape unclear at the end.', tone: 'peach' },
  { id: 'r2', sign: 'Sister', lesson: 'Family', signer: 'Chinedu A. (deaf signer)', flags: 0, status: 'In review', note: 'New recording, v2.', tone: 'violet' },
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
  { id: 'tk1', tenant: 'Bright Futures Centre', subject: 'Payment failed twice', role: 'School admin', when: '1 h ago', state: 'Open' },
  { id: 'tk2', tenant: 'Hope Special School', subject: 'Learners cannot join live class', role: 'Teacher', when: '3 h ago', state: 'Open' },
  { id: 'tk3', tenant: 'Unity Primary', subject: 'How do I import learners?', role: 'School admin', when: 'Yesterday', state: 'Waiting' },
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
export const audit = reactive(_audit);
export const tenants = reactive(_tenants);
export const waitlist = reactive(_waitlist);
export const reviewQueue = reactive(_reviewQueue);
export const staff = reactive(_staff);
export const supportTickets = reactive(_supportTickets);
export const users = reactive(_users);
export const children = reactive(_children);
export const lessons = reactive(_lessons);
