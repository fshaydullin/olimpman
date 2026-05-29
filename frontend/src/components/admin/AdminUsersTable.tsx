import { useMemo, useState } from "react";
import { ArrowUpDown, Trash2 } from "lucide-react";
import type { AdminUser, Role } from "../../types";

type SortKey = "role" | "name" | "email" | "created_at" | "subjects_count" | "tasks_count" | "attempts_count";
type SortDirection = "asc" | "desc";
type RoleFilter = "all" | Exclude<Role, "admin">;

type AdminUsersTableProps = {
  users: AdminUser[];
  onDeleteUser: (userId: number) => Promise<void>;
};

const roleLabels = {
  student: "Ученик",
  teacher: "Учитель",
};

export function AdminUsersTable({ users, onDeleteUser }: AdminUsersTableProps) {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null);

  const sortedUsers = useMemo(() => {
    return users
      .filter((user) => roleFilter === "all" || user.role === roleFilter)
      .sort((first, second) => {
        const firstValue = first[sortKey];
        const secondValue = second[sortKey];
        const direction = sortDirection === "asc" ? 1 : -1;

        if (typeof firstValue === "number" && typeof secondValue === "number") {
          return (firstValue - secondValue) * direction;
        }

        return String(firstValue).localeCompare(String(secondValue), "ru") * direction;
      });
  }, [roleFilter, sortDirection, sortKey, users]);

  function changeSort(nextSortKey: SortKey) {
    if (nextSortKey === sortKey) {
      setSortDirection((current) => current === "asc" ? "desc" : "asc");
      return;
    }

    setSortKey(nextSortKey);
    setSortDirection("asc");
  }

  async function deleteUser(user: AdminUser) {
    const approved = window.confirm(`Удалить пользователя "${user.name}" и все связанные данные?`);
    if (!approved) {
      return;
    }

    setDeletingUserId(user.id);
    try {
      await onDeleteUser(user.id);
    } finally {
      setDeletingUserId(null);
    }
  }

  return (
    <section className="panel admin-users-panel">
      <div className="admin-table-toolbar">
        <div>
          <h2>Пользователи</h2>
          <p>{sortedUsers.length} записей в текущей выборке</p>
        </div>
        <div className="role-filter" aria-label="Фильтр по роли">
          <button
            type="button"
            className={roleFilter === "all" ? "active" : ""}
            onClick={() => setRoleFilter("all")}
          >
            Все
          </button>
          <button
            type="button"
            className={roleFilter === "teacher" ? "active" : ""}
            onClick={() => setRoleFilter("teacher")}
          >
            Учителя
          </button>
          <button
            type="button"
            className={roleFilter === "student" ? "active" : ""}
            onClick={() => setRoleFilter("student")}
          >
            Ученики
          </button>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <SortableHeader label="Роль" sortKey="role" activeKey={sortKey} onSort={changeSort} />
              <SortableHeader label="ФИО" sortKey="name" activeKey={sortKey} onSort={changeSort} />
              <SortableHeader label="Почта" sortKey="email" activeKey={sortKey} onSort={changeSort} />
              <th>Наставник</th>
              <SortableHeader label="Предметы" sortKey="subjects_count" activeKey={sortKey} onSort={changeSort} />
              <SortableHeader label="Задачи" sortKey="tasks_count" activeKey={sortKey} onSort={changeSort} />
              <SortableHeader label="Попытки" sortKey="attempts_count" activeKey={sortKey} onSort={changeSort} />
              <SortableHeader label="Создан" sortKey="created_at" activeKey={sortKey} onSort={changeSort} />
              <th className="actions-cell">Действие</th>
            </tr>
          </thead>
          <tbody>
            {sortedUsers.map((user) => (
              <tr key={user.id}>
                <td><span className={`role-badge ${user.role}`}>{roleLabels[user.role]}</span></td>
                <td><strong>{user.name}</strong></td>
                <td>{user.email}</td>
                <td>{user.teacher_name ?? "—"}</td>
                <td>{user.subjects_count}</td>
                <td>{user.tasks_count}</td>
                <td>{user.attempts_count}</td>
                <td>{new Date(user.created_at).toLocaleDateString("ru-RU")}</td>
                <td className="actions-cell">
                  <button
                    type="button"
                    className="danger-icon-button"
                    onClick={() => deleteUser(user)}
                    disabled={deletingUserId === user.id}
                    title="Удалить пользователя"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SortableHeader({
  label,
  sortKey,
  activeKey,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  activeKey: SortKey;
  onSort: (sortKey: SortKey) => void;
}) {
  return (
    <th>
      <button
        type="button"
        className={activeKey === sortKey ? "sort-button active" : "sort-button"}
        onClick={() => onSort(sortKey)}
      >
        {label}
        <ArrowUpDown size={14} />
      </button>
    </th>
  );
}
