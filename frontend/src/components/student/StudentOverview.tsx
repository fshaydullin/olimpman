import { CheckCircle2, ClipboardList, Target } from "lucide-react";
import type { StudentDashboard } from "../../types";
import { formatScore } from "../../lib/format";
import { StatCard } from "../common/StatCard";

type StudentOverviewProps = {
  dashboard: StudentDashboard;
};

export function StudentOverview({ dashboard }: StudentOverviewProps) {
  return (
    <section className="overview-band">
      <div>
        <h1>Тренировка сегодня</h1>
        <p>
          Решайте задачи, отмечайте ответы и просите помощника подтолкнуть к идее,
          когда решение пока не складывается.
        </p>
      </div>
      <div className="stats-grid">
        <StatCard icon={<ClipboardList size={18} />} label="Попытки" value={dashboard.totals.attempts} />
        <StatCard icon={<CheckCircle2 size={18} />} label="Средний балл" value={formatScore(dashboard.totals.average_score)} />
        <StatCard icon={<Target size={18} />} label="Верных" value={dashboard.totals.correct ?? 0} />
      </div>
    </section>
  );
}
