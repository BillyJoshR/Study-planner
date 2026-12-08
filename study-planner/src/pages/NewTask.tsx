import { useNavigate } from "react-router-dom";
import { createTask } from "../services/taskService";
import { useAuth } from "../context/AuthContext";
import TaskForm from "../components/TaskForm";
import type { TaskInput } from "../types";

export default function NewTask() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCreate = async (data: TaskInput) => {
    if (!user) return;
    await createTask(data, user.uid);
    navigate("/tasks", { state: { message: "Task added." } });
  };

  return (
    <section className="container section narrow">
      <h1>Add a task</h1>
      <TaskForm submitLabel="Add task" onSubmit={handleCreate} />
    </section>
  );
}
