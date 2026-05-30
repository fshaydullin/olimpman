import { useState } from "react";
import { Brain, Building2, ChevronRight, ClipboardList, Target, UserRound, UsersRound } from "lucide-react";
import type { AuthMode, AuthPayload, Role } from "../../types";
import { BrandMark } from "../common/BrandMark";

type AuthPageProps = {
  error: string;
  isLoading: boolean;
  onSubmit: (mode: AuthMode, payload: AuthPayload) => Promise<void>;
};

export function AuthPage({ error, isLoading, onSubmit }: AuthPageProps) {
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [role, setRole] = useState<Exclude<Role, "admin">>("student");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <div className="auth-copy">
          <BrandMark />
          <h1>Подготовка к олимпиадам с личной траекторией</h1>
          <p>
            Ученики решают задачи и получают мягкие подсказки, учителя видят
            прогресс, слабые темы и могут быстро добавлять новые материалы.
          </p>
          <div className="auth-highlights">
            <span><Target size={16} /> Статистика по предметам</span>
            <span><Brain size={16} /> ИИ-помощник без готовых ответов</span>
            <span><ClipboardList size={16} /> База задач от учителей</span>
          </div>
        </div>

        <form
          className="auth-card"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit(authMode, { ...form, role });
          }}
        >
          <div className="segmented">
            <button
              type="button"
              className={authMode === "login" ? "active" : ""}
              onClick={() => setAuthMode("login")}
            >
              Вход
            </button>
            <button
              type="button"
              className={authMode === "register" ? "active" : ""}
              onClick={() => setAuthMode("register")}
            >
              Регистрация
            </button>
          </div>

          {authMode === "register" && (
            <label>
              {role === "school" ? "Название учреждения" : "Имя"}
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                minLength={2}
                required
              />
            </label>
          )}
          <label>
            {authMode === "login" ? "Логин или почта" : "Почта"}
            <input
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              type={authMode === "login" ? "text" : "email"}
              placeholder={authMode === "login" ? "student@example.com" : "student@example.com"}
              required
            />
          </label>
          <label>
            Пароль
            <input
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              type="password"
              minLength={6}
              required
            />
          </label>

          {authMode === "register" && (
            <div className="role-picker three" aria-label="Роль">
              <button
                type="button"
                className={role === "student" ? "active" : ""}
                onClick={() => setRole("student")}
              >
                <UserRound size={17} /> Ученик
              </button>
              <button
                type="button"
                className={role === "teacher" ? "active" : ""}
                onClick={() => setRole("teacher")}
              >
                <UsersRound size={17} /> Учитель
              </button>
              <button
                type="button"
                className={role === "school" ? "active" : ""}
                onClick={() => setRole("school")}
              >
                <Building2 size={17} /> Учреждение
              </button>
            </div>
          )}

          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" type="submit" disabled={isLoading}>
            {isLoading ? "Загрузка..." : authMode === "login" ? "Войти" : "Создать аккаунт"}
            <ChevronRight size={18} />
          </button>
        </form>
      </section>
    </main>
  );
}
