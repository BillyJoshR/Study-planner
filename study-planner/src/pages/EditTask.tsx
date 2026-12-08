import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getTask, updateTask } from "../services/taskService";
import { useAuth } from "../context/AuthContext";
import type { Task, TaskInput } from "../types";
import TaskForm from "../components/TaskForm";
import Spinner from "../components/Spinner";
import Alert from "../components/Alert";

export default function EditTask() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getTask(id)
      .then(setTask)
      .catch(() => setTask(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;

  if (!task || task.userId !== user?.uid) {
    return (
      <section className="container section">
        <Alert type="error">You can only edit your own tasks.</Alert>
        <Link className="btn btn-outline" to="/tasks">Back to my tasks</Link>
      </section>
    );
  }

  const handleUpdate = async (data: TaskInput) => {
    await updateTask(task.id, data);
    navigate(`/tasks/${task.id}`);
  };

  return (
    <section className="container section narrow">
      <h1>Edit task</h1>
      <TaskForm initial={task} submitLabel="Save changes" onSubmit={handleUpdate} />
    </section>
  );
}
