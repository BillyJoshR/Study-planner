import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { bucketOf, dueLabel, isoFromOffset } from "../utils/dates";
import { subjectColor } from "../utils/subjects";

// Static example so visitors can see the agenda before they sign up
const SAMPLE = [
  { title: "Lab report: titration", subject: "Chemistry", priority: "High", offset: -1 },
  { title: "Read chapters 4 and 5", subject: "Literature", priority: "Medium", offset: 0 },
  { title: "Group project outline", subject: "Software Engineering", priority: "High", offset: 2 },
  { title: "Quiz 3 review", subject: "Statistics", priority: "Low", offset: 5 },
];

const FEATURES = [
  ["Grouped by urgency", "Overdue, today, this week and later each get their own section."],
  ["Priority you can see", "A colored edge and a written label mark low, medium and high priority."],
  ["Private to you", "Only you can read, edit or delete the tasks in your account."],
  ["Works on a phone", "The layout adapts from a desktop screen down to a phone."],
];

export default function Home() {
  const { user } = useAuth();

  return (
    <>
      <section className="hero-band">
        <div className="container hero">
          <div className="hero-text">
            <h1>Your deadlines, in the order they hit.</h1>
            <p className="lead">
              StudyPlanner is a private list for assignments, quizzes and projects. Tasks are
              grouped by due date, so the next thing to do is always at the top.
            </p>
            <div className="actions">
              {user ? (
                <Link className="btn btn-mark" to="/tasks">Open my tasks</Link>
              ) : (
                <>
                  <Link className="btn btn-mark" to="/register">Create an account</Link>
                  <Link className="text-link" to="/login">Log in</Link>
                </>
              )}
            </div>
          </div>

          <div>
            <ul className="task-list sample" aria-label="Example tasks">
              {SAMPLE.map((s) => {
                const dueDate = isoFromOffset(s.offset);
                const date = new Date(dueDate + "T00:00:00");
                const bucket = bucketOf({ dueDate, done: false });
                const classes = ["task", `priority-${s.priority.toLowerCase()}`];
                if (bucket === "Today") classes.push("is-today");
                if (bucket === "Overdue") classes.push("is-overdue");
                return (
                  <li key={s.title} className={classes.join(" ")}>
                    <time className="when" dateTime={dueDate}>
                      <span className="when-day">{date.getDate()}</span>
                      <span className="when-month">
                        {date.toLocaleDateString("en-PH", { month: "short" })}
                      </span>
                    </time>
                    <span className="tick" aria-hidden="true">
                      <span className="box" />
                    </span>
                    <div className="task-main">
                      <span className="task-title">{s.title}</span>
                      <p className="task-meta">
                        <span className="subject">
                          <span className="dot" style={{ background: subjectColor(s.subject) }} aria-hidden="true" />
                          {s.subject}
                        </span>
                        <span>{s.priority} priority</span>
                      </p>
                    </div>
                    <p className="task-due">{dueLabel(dueDate, false)}</p>
                  </li>
                );
              })}
            </ul>
            <p className="caption">Example tasks. Yours will look like this.</p>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2>What you get</h2>
        <dl className="facts">
          {FEATURES.map(([term, text]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
