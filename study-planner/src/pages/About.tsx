export default function About() {
  return (
    <section className="container section narrow prose">
      <h1>About StudyPlanner</h1>
      <p>
        Between quizzes, projects and reports, it is easy to lose track of what is due and when.
        Deadlines end up in chat threads, notebooks and memory. StudyPlanner puts them in one
        private list, sorted by date.
      </p>

      <h2>What you can do</h2>
      <ul>
        <li>Create an account and keep a task list only you can see.</li>
        <li>Add, edit and delete tasks with a subject, due date, priority and notes.</li>
        <li>Tick tasks off and see how many are done.</li>
        <li>Search, or show only to-do, completed or overdue tasks.</li>
      </ul>

      <h2>Built with</h2>
      <p>
        React, TypeScript and Vite for the interface. Firebase Authentication for accounts and
        Cloud Firestore for the data. Deployed on Vercel.
      </p>
    </section>
  );
}
