import type { Task } from "../../types";

type TaskTabsProps = {
  tasks: Task[];
  selectedTask: Task | null;
  onSelectTask: (id: number) => void;
};

export function TaskTabs({ tasks, selectedTask, onSelectTask }: TaskTabsProps) {
  return (
    <div className="task-tabs">
      {tasks.map((task) => (
        <button
          key={task.id}
          type="button"
          className={selectedTask?.id === task.id ? "active" : ""}
          onClick={() => onSelectTask(task.id)}
        >
          {task.group_title ? `${task.group_title}: ` : ""}{task.title}
        </button>
      ))}
    </div>
  );
}
