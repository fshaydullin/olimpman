import { UsersRound, UserRound, GraduationCap } from "lucide-react";
import type { AdminDashboard } from "../../types";
import { StatCard } from "../common/StatCard";

type AdminOverviewProps = {
  dashboard: AdminDashboard;
};

export function AdminOverview({ dashboard }: AdminOverviewProps) {
  return (
    <section className="overview-band">
      <div>
        <h1>Администрирование пользователей</h1>
        <p>
          Просматривайте учителей и учеников, сортируйте таблицу и удаляйте аккаунты
          вместе со связанными данными из базы.
        </p>
      </div>
      <div className="stats-grid">
        <StatCard icon={<UsersRound size={18} />} label="Всего" value={dashboard.totals.users} />
        <StatCard icon={<GraduationCap size={18} />} label="Учителя" value={dashboard.totals.teachers} />
        <StatCard icon={<UserRound size={18} />} label="Ученики" value={dashboard.totals.students} />
      </div>
    </section>
  );
}
