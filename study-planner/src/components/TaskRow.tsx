import { Link } from "react-router-dom";
import type { Task } from "../types";
import { bucketOf, dueLabel } from "../utils/dates";
import { subjectColor } from "../utils/subjects";

interface Props {
  task: Task;
  onToggle: (task: Task) => void;
}

// One task as a row of the agenda: date, checkbox, title + details, due text
export default function TaskRow({ task, onToggle }: Props) {
  const date = new Date(task.dueDate + "T00:00:00");
  const bucket = bucketOf(task);

  const classes = ["task", `priority-${task.priority.toLowerCase()}`];
  if (task.done) classes.push("is-done");
  if (bucket === "Today") classes.push("is-today");
  if (bucket === "Overdue") classes.push("is-overdue");

  return (
    <li className={classes.join(" ")}>
      <time className="when" dateTime={task.dueDate}>
        <span className="when-day">{date.getDate()}</span>
        <span className="when-month">{date.toLocaleDateString("en-PH", { month: "short" })}</span>
      </time>

      <label className="tick">
        <input type="checkbox" checked={task.done} onChange={() => onToggle(task)} />
        <span className="sr-only">
          {task.done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
        </span>
      </label>

      <div className="task-main">
        <Link to={`/tasks/${task.id}`} className="task-title">
          {task.title}
        </Link>
        <p className="task-meta">
          <span className="subject">
            <span className="dot" style={{ background: subjectColor(task.subject) }} aria-hidden="true" />
            {task.subject}
          </span>
          <span>{task.priority} priority</span>
        </p>
      </div>

      <p className="task-due">{dueLabel(task.dueDate, task.done)}</p>
    </li>
  );
}
