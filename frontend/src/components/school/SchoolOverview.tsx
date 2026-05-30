import { ClipboardList, GraduationCap, UsersRound } from "lucide-react";
import type { SchoolDashboard } from "../../types";
import { StatCard } from "../common/StatCard";

type SchoolOverviewProps = {
  dashboard: SchoolDashboard;
};

export function SchoolOverview({ dashboard }: SchoolOverviewProps) {
  return (
    <section className="overview-band">
      <div>
        <h1>{dashboard.school.name}</h1>
        <p>
          Код учреждения: <strong>{dashboard.school.code}</strong>. Передайте его учителям и ученикам,
          чтобы они отправили заявку на вступление.
        </p>
      </div>
      <div className="stats-grid">
        <StatCard icon={<GraduationCap size={18} />} label="Учителя" value={dashboard.totals.teachers} />
        <StatCard icon={<UsersRound size={18} />} label="Ученики" value={dashboard.totals.students} />
        <StatCard icon={<ClipboardList size={18} />} label="Заявки" value={dashboard.totals.pending} />
      </div>
    </section>
  );
}
