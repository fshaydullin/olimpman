import type { ReactNode } from "react";

type StatCardProps = {
  icon: ReactNode;
  label: string;
  value: string | number;
};

export function StatCard({ icon, label, value }: StatCardProps) {
  return (
    <article className="stat-card">
      <div className="icon-badge">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}
