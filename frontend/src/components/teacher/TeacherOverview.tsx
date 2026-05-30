import { BookOpen, ClipboardList, Layers3, UsersRound } from "lucide-react";
import type { TeacherDashboard } from "../../types";
import { StatCard } from "../common/StatCard";

type TeacherOverviewProps = {
  dashboard: TeacherDashboard;
};

export function TeacherOverview({ dashboard }: TeacherOverviewProps) {
  return (
    <section className="overview-band">
      <div>
        <h1>Управление подготовкой</h1>
        <p>
          {dashboard.school?.name
            ? `Учреждение: ${dashboard.school.name}. Создавайте предметы и задачи, отслеживайте учеников и темы.`
            : "Вы можете отправить заявку в образовательное учреждение по коду, а затем вести подготовку внутри него."}
        </p>
      </div>
      <div className="stats-grid">
        <StatCard icon={<BookOpen size={18} />} label="Предметы" value={dashboard.totals.subjects} />
        <StatCard icon={<Layers3 size={18} />} label="Группы" value={dashboard.totals.groups} />
        <StatCard icon={<ClipboardList size={18} />} label="Задачи" value={dashboard.totals.tasks} />
        <StatCard icon={<UsersRound size={18} />} label="Ученики" value={dashboard.totals.students} />
      </div>
    </section>
  );
}
