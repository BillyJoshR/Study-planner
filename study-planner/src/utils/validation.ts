import type { TaskInput } from "../types";

export type Errors<T> = Partial<Record<keyof T, string>>;

export function validateTask(v: {
  title: string;
  subject: string;
  notes: string;
  dueDate: string;
}): Errors<TaskInput> {
  const e: Errors<TaskInput> = {};
  if (v.title.trim().length < 3) e.title = "Enter a title with at least 3 characters.";
  if (!v.subject.trim()) e.subject = "Enter a subject, for example Math.";
  if (!v.dueDate) e.dueDate = "Choose a due date.";
  if (v.notes.length > 500) e.notes = "Shorten the notes to 500 characters or fewer.";
  return e;
}

export interface AuthErrors {
  name?: string;
  email?: string;
  password?: string;
}

export function validateAuth(
  v: { name?: string; email: string; password: string },
  needsName: boolean
): AuthErrors {
  const e: AuthErrors = {};
  if (needsName && (v.name ?? "").trim().length < 2) e.name = "Enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = "Enter an email address like name@school.edu.";
  if (v.password.length < 6) e.password = "Use a password with at least 6 characters.";
  return e;
}

export function friendlyAuthError(code: string): string {
  switch (code) {
    case "auth/email-already-in-use":
      return "That email already has an account. Log in instead.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "The email or password doesn't match. Check both and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a minute, then try again.";
    default:
      return "Something went wrong on our side. Try again in a moment.";
  }
}
