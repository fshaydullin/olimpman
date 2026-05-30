import { LogOut } from "lucide-react";
import type { User } from "../../types";
import { BrandMark } from "../common/BrandMark";

type TopBarProps = {
  user: User;
  onLogout: () => void;
};

export function TopBar({ user, onLogout }: TopBarProps) {
  const roleLabel = {
    student: "Ученик",
    teacher: "Учитель",
    admin: "Администратор",
    school: "Учреждение",
  }[user.role];

  return (
    <header className="topbar">
      <div>
        <BrandMark compact />
        <p>
          {user.role === "student"
            ? "Кабинет ученика"
            : user.role === "teacher"
              ? "Кабинет учителя"
              : user.role === "school"
                ? "Кабинет учреждения"
                : "Админская панель"}
        </p>
      </div>
      <div className="profile-pill">
        <span>{user.name}</span>
        <strong>{roleLabel}</strong>
        <button type="button" onClick={onLogout} title="Выйти">
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}
