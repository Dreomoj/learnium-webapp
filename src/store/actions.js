import { audit } from '@/data/mock';
import { session } from '@/store/session';

// Record something in the audit log (shown on the audit pages).
// Pass an undo function to make the entry revertable from the log.
export function record(action, target = '', space, undo) {
  const entry = { id: 'au' + Date.now() + Math.random().toString(36).slice(2, 6), who: session.user.value?.name || 'You', action, target, when: 'Just now', ip: '102.89.34.10', tenant: space || 'Greenfield Academy' };
  if (typeof undo === 'function') { entry.undo = undo; entry.reverted = false; }
  audit.unshift(entry);
  return audit[0];
}

// Remember the current values of some fields and return a function that puts them back
export function snap(obj, ...keys) {
  const old = {}; keys.forEach((k) => { old[k] = obj[k]; });
  return () => keys.forEach((k) => { obj[k] = old[k]; });
}

export const canRevert = (e) => !!e && typeof e.undo === 'function' && !e.reverted;

// Undo an action from the log. Returns { ok, message }.
export function revert(entry, reason = '') {
  if (!canRevert(entry)) return { ok: false, message: entry?.reverted ? 'This action was already reverted.' : 'This action cannot be reverted.' };
  try { entry.undo(); } catch { return { ok: false, message: 'Could not revert. The item may have changed or been removed.' }; }
  entry.reverted = true; entry.revertedBy = session.user.value?.name || 'You'; entry.revertedWhen = 'Just now'; entry.revertReason = reason;
  record(`Reverted: ${entry.action}`, entry.target, entry.tenant);
  return { ok: true, message: 'Action reverted' };
}

export function download(name, content, mime = 'text/plain') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function toCsv(rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const cols = Object.keys(rows[0] || {});
  return [cols.map(esc).join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}

// A very small PDF so "PDF" buttons really download a file
export function simplePdf(title, lines) {
  const esc = (t) => String(t).replace(/[()\\]/g, '\\$&');
  const body = ['BT /F1 18 Tf 50 780 Td (' + esc(title) + ') Tj ET', ...lines.map((l, i) => `BT /F1 11 Tf 50 ${750 - i * 18} Td (${esc(l)}) Tj ET`)].join('\n');
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>', `<< /Length ${body.length} >>\nstream\n${body}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let out = '%PDF-1.4\n'; const off = [];
  objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length; out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return new Blob([out], { type: 'application/pdf' });
}
