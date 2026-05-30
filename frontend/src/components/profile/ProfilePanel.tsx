import { type FormEvent, useEffect, useState } from "react";
import { Save, UserRound } from "lucide-react";
import type { Profile, Role } from "../../types";
import { PanelHeading } from "../common/PanelHeading";

type ProfilePanelProps = {
  profile: Profile | null;
  role: Role;
  onSave: (profile: Partial<Profile>) => Promise<void>;
};

export function ProfilePanel({ profile, role, onSave }: ProfilePanelProps) {
  const [form, setForm] = useState<Partial<Profile>>({});

  useEffect(() => {
    setForm(profile ?? {});
  }, [profile]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSave(form);
  }

  if (!profile) {
    return null;
  }

  const isSchool = role === "school";

  return (
    <section className="panel profile-panel">
      <PanelHeading title="Профиль" icon={<UserRound size={18} />} />
      <form className="stack-form" onSubmit={handleSubmit}>
        <div className="profile-head">
          <div className="avatar-preview">
            {form.avatar_url ? <img src={form.avatar_url} alt="" /> : <span>{(form.name || "?").slice(0, 1)}</span>}
          </div>
          <label>
            Ссылка на аватар
            <input
              value={form.avatar_url ?? ""}
              onChange={(event) => setForm({ ...form, avatar_url: event.target.value })}
              placeholder="https://..."
            />
          </label>
        </div>
        <div className="form-row">
          <label>
            {isSchool ? "Название" : "ФИО"}
            <input
              value={form.name ?? ""}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              required
            />
          </label>
          <label>
            Телефон
            <input
              value={form.phone ?? ""}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              placeholder="+7..."
            />
          </label>
        </div>
        {isSchool ? (
          <>
            <label>
              Адрес
              <input
                value={form.address ?? ""}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
                placeholder="Город, улица, дом"
              />
            </label>
            <label>
              Описание учреждения
              <textarea
                value={form.description ?? ""}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="Кратко об учреждении"
              />
            </label>
          </>
        ) : (
          <>
            <label>
              Дата рождения
              <input
                type="date"
                value={form.birth_date ?? ""}
                onChange={(event) => setForm({ ...form, birth_date: event.target.value })}
              />
            </label>
            <label>
              О себе
              <textarea
                value={form.bio ?? ""}
                onChange={(event) => setForm({ ...form, bio: event.target.value })}
                placeholder="Класс, интересы, достижения, удобный формат связи"
              />
            </label>
          </>
        )}
        <button className="primary-button" type="submit">
          Сохранить профиль
          <Save size={17} />
        </button>
      </form>
    </section>
  );
}
