import { classes, learners, teachers, extraClasses, extraTeachers } from '@/data/mock';
import { record, snap } from '@/store/actions';
import { toast } from '@/store/toast';
import { classesOf, teachersOf, enrolled } from '@/store/performance';

const sp = (tid) => (tid === 'tn1' || !tid ? undefined : 'Platform');
const cls = (name, tid = 'tn1') => classesOf(tid).find((c) => c.name === name);

// Keep each teacher's class count in step with the classes they lead
export function syncTeacherCounts() {
  [...teachers, ...extraTeachers].forEach((t) => { t.classes = classesOf(t.tid || 'tn1').filter((c) => c.teacher === t.name).length; });
}
syncTeacherCounts();

// ---- Teachers and classes
export function setLead(c, teacher, tid = c.tid || 'tn1') {
  const u = snap(c, 'teacher', 'coTeachers'); const was = c.teacher;
  c.coTeachers = (c.coTeachers || []).filter((n) => n !== teacher); c.teacher = teacher; syncTeacherCounts();
  record('Assigned a class to a teacher', `${c.name}: ${was || 'nobody'} to ${teacher}`, sp(tid), () => { u(); syncTeacherCounts(); });
  toast(`${teacher} now leads ${c.name}`);
}
export function removeLead(c, tid = c.tid || 'tn1') {
  const u = snap(c, 'teacher'); const was = c.teacher; c.teacher = 'Unassigned'; syncTeacherCounts();
  record('Removed a teacher from a class', `${c.name}: ${was}`, sp(tid), () => { u(); syncTeacherCounts(); });
  toast(`${was} removed from ${c.name}`);
}
export function addCo(c, teacher, tid = c.tid || 'tn1') {
  if ((c.coTeachers || []).includes(teacher) || c.teacher === teacher) return toast('They already teach this class', 'bad');
  const u = snap(c, 'coTeachers'); c.coTeachers = [...(c.coTeachers || []), teacher];
  record('Added a co-teacher', `${teacher} to ${c.name}`, sp(tid), u); toast(`${teacher} added as co-teacher`);
}
export function removeCo(c, teacher, tid = c.tid || 'tn1') {
  const u = snap(c, 'coTeachers'); c.coTeachers = (c.coTeachers || []).filter((n) => n !== teacher);
  record('Removed a co-teacher', `${teacher} from ${c.name}`, sp(tid), u); toast(`${teacher} removed from ${c.name}`);
}

// ---- Learners and classes (a learner has one main class and any number of extra classes)
const bump = (name, d, tid) => { const c = cls(name, tid); if (c) c.learners = Math.max(0, c.learners + d); };
export function enrol(l, className, { primary = false, tid = l.tid || 'tn1' } = {}) {
  if (enrolled(l).includes(className)) return toast(`${l.name} is already in ${className}`, 'bad');
  const u = snap(l, 'klass', 'extra'); const oldCount = [l.klass, ...l.extra];
  if (primary || !l.klass) { if (l.klass) l.extra = [...l.extra, l.klass]; l.klass = className; } else l.extra = [...l.extra, className];
  bump(className, 1, tid);
  record('Added a learner to a class', `${l.name} to ${className}`, sp(tid), () => { u(); bump(className, -1, tid); });
  toast(`${l.name} added to ${className}`); return oldCount;
}
export function unenrol(l, className, tid = l.tid || 'tn1') {
  const u = snap(l, 'klass', 'extra');
  if (l.klass === className) { l.klass = l.extra[0] || ''; l.extra = l.extra.slice(1); } else l.extra = l.extra.filter((n) => n !== className);
  bump(className, -1, tid);
  record('Removed a learner from a class', `${l.name} from ${className}`, sp(tid), () => { u(); bump(className, 1, tid); });
  toast(`${l.name} removed from ${className}`);
}
export function makePrimary(l, className, tid = l.tid || 'tn1') {
  const u = snap(l, 'klass', 'extra'); l.extra = [l.klass, ...l.extra.filter((n) => n !== className)].filter(Boolean); l.klass = className;
  record('Changed main class', `${l.name}: ${className}`, sp(tid), u); toast(`${className} is now ${l.name}'s main class`);
}
// Move: replace the main class with another (the old behaviour of "Move class")
export function moveTo(l, className, tid = l.tid || 'tn1') {
  if (l.klass === className) return;
  const u = snap(l, 'klass', 'extra'); const was = l.klass;
  l.extra = l.extra.filter((n) => n !== className); l.klass = className;
  if (was) bump(was, -1, tid); bump(className, 1, tid);
  record('Moved a learner', `${l.name} to ${className}`, sp(tid), () => { u(); if (was) bump(was, 1, tid); bump(className, -1, tid); });
  toast(`${l.name} moved to ${className}`);
}
