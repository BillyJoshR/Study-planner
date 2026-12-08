import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import type { Task, TaskInput } from "../types";

const tasksRef = collection(db, "tasks");

// CREATE
export async function createTask(input: TaskInput, userId: string): Promise<string> {
  const ref = await addDoc(tasksRef, {
    ...input,
    userId,
    done: false,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

// READ (all tasks of the signed-in user)
export async function getTasks(userId: string): Promise<Task[]> {
  const snap = await getDocs(query(tasksRef, where("userId", "==", userId)));
  const tasks = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Task));
  // Sorted in the browser so no Firestore composite index is needed
  return tasks.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

// READ (one)
export async function getTask(id: string): Promise<Task | null> {
  const snap = await getDoc(doc(db, "tasks", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Task;
}

// UPDATE (edit form)
export async function updateTask(id: string, input: TaskInput): Promise<void> {
  await updateDoc(doc(db, "tasks", id), { ...input });
}

// UPDATE (mark done / not done)
export async function setTaskDone(id: string, done: boolean): Promise<void> {
  await updateDoc(doc(db, "tasks", id), { done });
}

// DELETE
export async function deleteTask(id: string): Promise<void> {
  await deleteDoc(doc(db, "tasks", id));
}
