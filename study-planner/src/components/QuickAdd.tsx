import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { PRIORITIES } from "../types";
import type { Priority, TaskInput } from "../types";
import { validateTask } from "../utils/validation";
import type { Errors } from "../utils/validation";
import { todayISO } from "../utils/dates";
import FormField from "./FormField";
import Alert from "./Alert";

interface Props {
  subjects: string[];
  onAdd: (data: TaskInput) => Promise<void>;
}

// A short form at the top of the task list so adding a task takes a few seconds
export default function QuickAdd({ subjects, onAdd }: Props) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState(todayISO());
  const [priority, setPriority] = useState<Priority>("Medium");

  const [errors, setErrors] = useState<Errors<TaskInput>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);

  const clearError = (key: keyof TaskInput) =>
    setErrors((prev) => ({ ...prev, [key]: undefined }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    const found = validateTask({ title, subject, notes: "", dueDate });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await onAdd({
        title: title.trim(),
        subject: subject.trim(),
        notes: "",
        dueDate,
        priority,
      });
      // Keep subject, date and priority so several tasks can be added in a row
      setTitle("");
      titleRef.current?.focus();
    } catch {
      setFormError("The task wasn't saved. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="quick-add" onSubmit={handleSubmit} noValidate>
      <h2>Add a task</h2>
      {formError && <Alert type="error">{formError}</Alert>}

      <div className="quick-grid">
        <div className="quick-title">
          <FormField id="qa-title" label="What do you need to do?" error={errors.title}>
            <input
              id="qa-title"
              ref={titleRef}
              value={title}
              onChange={(e) => { setTitle(e.target.value); clearError("title"); }}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? "qa-title-error" : undefined}
            />
          </FormField>
        </div>

        <FormField id="qa-subject" label="Subject" error={errors.subject}>
          <input
            id="qa-subject"
            list="subject-options"
            value={subject}
            onChange={(e) => { setSubject(e.target.value); clearError("subject"); }}
            aria-invalid={!!errors.subject}
            aria-describedby={errors.subject ? "qa-subject-error" : undefined}
          />
          <datalist id="subject-options">
            {subjects.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </FormField>

        <FormField id="qa-due" label="Due date" error={errors.dueDate}>
          <input
            id="qa-due"
            type="date"
            value={dueDate}
            onChange={(e) => { setDueDate(e.target.value); clearError("dueDate"); }}
            aria-invalid={!!errors.dueDate}
            aria-describedby={errors.dueDate ? "qa-due-error" : undefined}
          />
        </FormField>

        <FormField id="qa-priority" label="Priority">
          <select
            id="qa-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </FormField>

        <div className="quick-submit">
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Adding…" : "Add task"}
          </button>
        </div>
      </div>
    </form>
  );
}
