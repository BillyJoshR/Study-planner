import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteTask, getTask, setTaskDone } from "../services/taskService";
import { useAuth } from "../context/AuthContext";
import type { Task } from "../types";
import { dueLabel, formatDate } from "../utils/dates";
import Spinner from "../components/Spinner";
import Alert from "../components/Alert";
import ConfirmDialog from "../components/ConfirmDialog";

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    getTask(id)
      .then(setTask)
      .catch(() => setError("This task didn't load."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleToggle = async () => {
    if (!task) return;
    setError("");
    try {
      await setTaskDone(task.id, !task.done);
      setTask({ ...task, done: !task.done });
    } catch {
      setError("The task wasn't updated. Check your connection and try again.");
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    setDeleting(true);
    try {
      await deleteTask(task.id);
      navigate("/tasks", { state: { message: "Task deleted." } });
    } catch {
      setError("The task wasn't deleted. Check your connection and try again.");
      setConfirming(false);
      setDeleting(false);
    }
  };

  if (loading) return <Spinner label="Loading task…" />;

  // Tasks are private: anything that isn't the signed-in user's looks missing
  if (!task || task.userId !== user?.uid) {
    return (
      <section className="container section narrow">
        {error && <Alert type="error">{error}</Alert>}
        <h1>Task not found</h1>
        <p>It may have been deleted, or it belongs to another account.</p>
        <Link className="btn btn-quiet" to="/tasks">Back to my tasks</Link>
      </section>
    );
  }

  return (
    <section className="container section narrow">
      <p className="crumb"><Link to="/tasks">My tasks</Link></p>
      {error && <Alert type="error">{error}</Alert>}
      <h1>{task.title}</h1>

      <dl className="detail-list">
        <div><dt>Subject</dt><dd>{task.subject}</dd></div>
        <div><dt>Due</dt><dd>{formatDate(task.dueDate)}</dd></div>
        <div><dt>Priority</dt><dd>{task.priority}</dd></div>
        <div><dt>Status</dt><dd>{dueLabel(task.dueDate, task.done)}</dd></div>
      </dl>

      <h2>Notes</h2>
      <p className="notes">{task.notes || "No notes for this task."}</p>

      <div className="actions">
        <button className="btn btn-primary" onClick={handleToggle}>
          {task.done ? "Mark as to do" : "Mark as done"}
        </button>
        <Link className="btn btn-quiet" to={`/tasks/${task.id}/edit`}>Edit task</Link>
        <button className="btn btn-danger-quiet" onClick={() => setConfirming(true)}>
          Delete task
        </button>
      </div>

      {confirming && (
        <ConfirmDialog
          title={`Delete "${task.title}"?`}
          message="The task is removed for good. This can't be undone."
          confirmLabel="Delete task"
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => setConfirming(false)}
        />
      )}
    </section>
  );
}
