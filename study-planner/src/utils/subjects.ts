// Each subject gets a steady color so students can spot a class at a glance.
const COLORS = ["#2f6fde", "#c2410c", "#7c3aed", "#0f766e", "#be185d", "#4d7c0f"];

export function subjectColor(subject: string): string {
  const s = subject.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  }
  return COLORS[hash % COLORS.length];
}
