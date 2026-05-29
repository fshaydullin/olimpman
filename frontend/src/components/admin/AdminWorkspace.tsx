import type { AdminDashboard, AdminUser } from "../../types";
import { AdminOverview } from "./AdminOverview";
import { AdminUsersTable } from "./AdminUsersTable";

type AdminWorkspaceProps = {
  dashboard: AdminDashboard;
  users: AdminUser[];
  onDeleteUser: (userId: number) => Promise<void>;
};

export function AdminWorkspace({ dashboard, users, onDeleteUser }: AdminWorkspaceProps) {
  return (
    <div className="workspace admin-workspace">
      <AdminOverview dashboard={dashboard} />
      <AdminUsersTable users={users} onDeleteUser={onDeleteUser} />
    </div>
  );
}
