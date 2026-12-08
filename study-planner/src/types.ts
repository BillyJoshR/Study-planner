export type Priority = "Low" | "Medium" | "High";

export const PRIORITIES: Priority[] = ["Low", "Medium", "High"];

// Data the user fills in on the form
export interface TaskInput {
  title: string;
  subject: string;
  notes: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
}

// A task as stored in the Firestore "tasks" collection
export interface Task extends TaskInput {
  id: string;
  userId: string;
  done: boolean;
}
