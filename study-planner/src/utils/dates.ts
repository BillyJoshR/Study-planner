const DAY_MS = 86400000;
const pad = (n: number) => String(n).padStart(2, "0");

export function toISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO(): string {
  return toISO(new Date());
}

// ISO date string for "today + n days"
export function isoFromOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISO(d);
}

// Whole days from today until the date (negative = already past)
export function daysUntil(iso: string): number {
  const due = new Date(iso + "T00:00:00").getTime();
  const today = new Date(todayISO() + "T00:00:00").getTime();
  return Math.round((due - today) / DAY_MS);
}

export function isOverdue(iso: string, done: boolean): boolean {
  return !done && daysUntil(iso) < 0;
}

export function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-PH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function shortDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-PH", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

// Plain-language due text shown on each row
export function dueLabel(iso: string, done: boolean): string {
  if (done) return "Completed";
  const d = daysUntil(iso);
  if (d < -1) return `${Math.abs(d)} days overdue`;
  if (d === -1) return "1 day overdue";
  if (d === 0) return "Due today";
  if (d === 1) return "Due tomorrow";
  return `Due ${shortDate(iso)}`;
}

export type Bucket = "Overdue" | "Today" | "This week" | "Later" | "Completed";
export const BUCKETS: Bucket[] = ["Overdue", "Today", "This week", "Later", "Completed"];

export function bucketOf(task: { dueDate: string; done: boolean }): Bucket {
  if (task.done) return "Completed";
  const d = daysUntil(task.dueDate);
  if (d < 0) return "Overdue";
  if (d === 0) return "Today";
  if (d <= 7) return "This week";
  return "Later";
}
