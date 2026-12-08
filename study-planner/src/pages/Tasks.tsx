import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createTask, getTasks, setTaskDone } from "../services/taskService";
import { useAuth } from "../context/AuthContext";
import type { Task, TaskInput } from "../types";
import { daysUntil, dueLabel, isOverdue } from "../utils/dates";
import TaskList from "../components/TaskList";
import TaskFilter from "../components/TaskFilter";
import QuickAdd from "../components/QuickAdd";
import Spinner from "../components/Spinner";
import Alert from "../components/Alert";

function greetingForNow(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Tasks() {
  const { user, displayName } = useAuth();
  const flash = (useLocation().state as { message?: string } | null)?.message;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    if (!user) return;
    getTasks(user.uid)
      .then(setTasks)
      .catch(() => setError("Your tasks didn't load. Refresh the page to try again."))
      .finally(() => setLoading(false));
  }, [user]);

  const handleToggle = async (task: Task) => {
    setError("");
    setNotice("");
    const next = !task.done;
    // Show the change right away, then undo it if saving fails
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: next } : t)));
    try {
      await setTaskDone(task.id, next);
    } catch {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: task.done } : t)));
      setError(`"${task.title}" wasn't updated. Check your connection and try again.`);
    }
  };

  const handleQuickAdd = async (data: TaskInput) => {
    if (!user) return;
    await createTask(data, user.uid);
    setTasks(await getTasks(user.uid));
    setError("");
    setNotice(`Added "${data.title}".`);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesText =
        !q || t.title.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q);
      const matchesStatus =
        status === "all" ||
        (status === "todo" && !t.done) ||
        (status === "done" && t.done) ||
        (status === "overdue" && isOverdue(t.dueDate, t.done));
      return matchesText && matchesStatus;
    });
  }, [tasks, search, status]);

  const subjects = useMemo(
    () => Array.from(new Set(tasks.map((t) => t.subject))).sort(),
    [tasks]
  );

  const doneCount = tasks.filter((t) => t.done).length;
  const remaining = tasks.length - doneCount;
  const percent = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  const overdueCount = tasks.filter((t) => isOverdue(t.dueDate, t.done)).length;
  const todayCount = tasks.filter((t) => !t.done && daysUntil(t.dueDate) === 0).length;
  const nextUp = tasks.find((t) => !t.done);

  let summary = "";
  if (tasks.length === 0) {
    summary = "Add your first task below to get started.";
  } else if (remaining === 0) {
    summary = "You're all caught up. Nice work.";
  } else if (overdueCount + todayCount === 0) {
    summary = "Nothing is due today.";
  } else {
    const parts: string[] = [];
    if (overdueCount) parts.push(`${overdueCount} overdue`);
    if (todayCount) parts.push(`${todayCount} due today`);
    summary = `You have ${parts.join(" and ")}.`;
  }

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
  };

  const firstName = displayName.split(" ")[0];
  const message = notice || flash;

  return (
    <section className="container section">
      <header className="greeting">
        <h1>
          {greetingForNow()}
          {firstName ? `, ${firstName}` : ""}
        </h1>
        {!loading && <p className="summary">{summary}</p>}
      </header>

      {message && <Alert type="success">{message}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      <div className="tasks-layout">
        <div className="tasks-main">
          <QuickAdd subjects={subjects} onAdd={handleQuickAdd} />

          {loading ? (
            <Spinner label="Loading your tasks…" />
          ) : tasks.length === 0 ? (
            <div className="empty">
              <h2>No tasks yet</h2>
              <p>Use the form above. Your tasks will show up here, sorted by due date.</p>
            </div>
          ) : (
            <>
              <TaskFilter search={search} status={status} onSearch={setSearch} onStatus={setStatus} />
              {filtered.length === 0 ? (
                <div className="empty">
                  <h2>No matching tasks</h2>
                  <p>Nothing fits the current search and filter.</p>
                  <button className="btn btn-quiet" onClick={clearFilters}>
                    Clear search and filter
                  </button>
                </div>
              ) : (
                <TaskList tasks={filtered} onToggle={handleToggle} />
              )}
            </>
          )}
        </div>

        {!loading && tasks.length > 0 && (
          <aside className="tasks-side" aria-label="Progress">
            <div className="side-card">
              <h2 className="side-title">Progress</h2>
              <p className="big">
                <span className="big-num">{doneCount}</span>
                <span className="big-of"> of {tasks.length} done</span>
              </p>
              <div
                className="progress"
                role="progressbar"
                aria-label="Tasks completed"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="progress-fill" style={{ width: `${percent}%` }} />
              </div>
              <p className="side-note">{remaining === 0 ? "Nothing left to do." : `${remaining} left to do`}</p>
            </div>

            {nextUp && (
              <div className="side-card next-card">
                <h2 className="side-title">Next up</h2>
                <Link to={`/tasks/${nextUp.id}`} className="next-title">{nextUp.title}</Link>
                <p className="side-note">
                  {nextUp.subject}, {dueLabel(nextUp.dueDate, false).toLowerCase()}
                </p>
              </div>
            )}
          </aside>
        )}
      </div>
    </section>
  );
}
