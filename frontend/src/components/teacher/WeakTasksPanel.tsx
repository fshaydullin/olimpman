import { Target } from "lucide-react";
import type { TeacherDashboard } from "../../types";
import { formatScore } from "../../lib/format";
import { PanelHeading } from "../common/PanelHeading";

type WeakTasksPanelProps = {
  tasks: TeacherDashboard["weakTasks"];
};

export function WeakTasksPanel({ tasks }: WeakTasksPanelProps) {
  return (
    <section className="panel">
      <PanelHeading title="Слабые задачи" icon={<Target size={18} />} />
      <div className="compact-list">
        {tasks.map((task) => (
          <div key={task.id}>
            <strong>{task.title}</strong>
            <span>{task.subject_title} · средний балл {formatScore(task.average_score)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
