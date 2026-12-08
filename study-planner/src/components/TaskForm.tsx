import { useState } from "react";
import type { FormEvent } from "react";
import { PRIORITIES } from "../types";
import type { Priority, TaskInput } from "../types";
import { validateTask } from "../utils/validation";
import type { Errors } from "../utils/validation";
import FormField from "./FormField";
import Alert from "./Alert";

interface Props {
  initial?: TaskInput;
  submitLabel: string;
  onSubmit: (data: TaskInput) => Promise<void>;
}

export default function TaskForm({ initial, submitLabel, onSubmit }: Props) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [subject, setSubject] = useState(initial?.subject ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? "");
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? "Medium");

  const [errors, setErrors] = useState<Errors<TaskInput>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // An error disappears as soon as the person starts fixing that field
  const clearError = (key: keyof TaskInput) =>
    setErrors((prev) => ({ ...prev, [key]: undefined }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    const found = validateTask({ title, subject, notes, dueDate });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        subject: subject.trim(),
        notes: notes.trim(),
        dueDate,
        priority,
      });
    } catch {
      setFormError("The task wasn't saved. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError && <Alert type="error">{formError}</Alert>}

      <FormField id="title" label="Title" error={errors.title}>
        <input
          id="title"
          value={title}
          onChange={(e) => { setTitle(e.target.value); clearError("title"); }}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? "title-error" : undefined}
        />
      </FormField>

      <div className="two-col">
        <FormField id="subject" label="Subject" error={errors.subject}>
          <input
            id="subject"
            value={subject}
            onChange={(e) => { setSubject(e.target.value); clearError("subject"); }}
            aria-invalid={!!errors.subject}
            aria-describedby={errors.subject ? "subject-error" : undefined}
          />
        </FormField>

        <FormField id="dueDate" label="Due date" error={errors.dueDate}>
          <input
            id="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => { setDueDate(e.target.value); clearError("dueDate"); }}
            aria-invalid={!!errors.dueDate}
            aria-describedby={errors.dueDate ? "dueDate-error" : undefined}
          />
        </FormField>
      </div>

      <FormField id="priority" label="Priority">
        <select
          id="priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </FormField>

      <FormField id="notes" label="Notes (optional)" error={errors.notes}>
        <textarea
          id="notes"
          rows={4}
          value={notes}
          onChange={(e) => { setNotes(e.target.value); clearError("notes"); }}
          aria-invalid={!!errors.notes}
          aria-describedby={errors.notes ? "notes-error" : undefined}
        />
      </FormField>

      <div className="actions">
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
