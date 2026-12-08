import type { Task } from "../types";
import { BUCKETS, bucketOf } from "../utils/dates";
import TaskRow from "./TaskRow";

interface Props {
  tasks: Task[];
  onToggle: (task: Task) => void;
}

// Groups tasks by urgency: Overdue, Today, This week, Later, Completed
export default function TaskList({ tasks, onToggle }: Props) {
  const groups = BUCKETS.map((name) => ({
    name,
    items: tasks.filter((t) => bucketOf(t) === name),
  })).filter((g) => g.items.length > 0);

  return (
    <div>
      {groups.map((g) => {
        const headingId = `group-${g.name.toLowerCase().replace(/\s+/g, "-")}`;
        return (
          <section key={g.name} className="group" aria-labelledby={headingId}>
            <h2 id={headingId} className="group-title">
              {g.name} <span className="group-count">({g.items.length})</span>
            </h2>
            <ul className="task-list">
              {g.items.map((t) => (
                <TaskRow key={t.id} task={t} onToggle={onToggle} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
