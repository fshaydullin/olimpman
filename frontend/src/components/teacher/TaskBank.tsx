import { BookOpen } from "lucide-react";
import type { Task } from "../../types";
import { PanelHeading } from "../common/PanelHeading";

type TaskBankProps = {
  tasks: Task[];
};

export function TaskBank({ tasks }: TaskBankProps) {
  return (
    <section className="panel full-span">
      <PanelHeading title="Банк задач" icon={<BookOpen size={18} />} />
      <div className="task-bank">
        {tasks.map((task) => (
          <article key={task.id} className="task-card-mini">
            <span>{task.subject_title}</span>
            <strong>{task.title}</strong>
            <p>{task.statement}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
