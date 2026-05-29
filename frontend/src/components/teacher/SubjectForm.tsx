import { Plus } from "lucide-react";
import type { AsyncFormHandler, SubjectFormState } from "../../types";
import { PanelHeading } from "../common/PanelHeading";

type SubjectFormProps = {
  value: SubjectFormState;
  onChange: (value: SubjectFormState) => void;
  onSubmit: AsyncFormHandler;
};

export function SubjectForm({ value, onChange, onSubmit }: SubjectFormProps) {
  return (
    <section className="panel">
      <PanelHeading title="Новый предмет" icon={<Plus size={18} />} />
      <form className="stack-form" onSubmit={onSubmit}>
        <label>
          Название
          <input
            value={value.title}
            onChange={(event) => onChange({ ...value, title: event.target.value })}
            placeholder="Физика"
            required
          />
        </label>
        <label>
          Описание
          <textarea
            value={value.description}
            onChange={(event) => onChange({ ...value, description: event.target.value })}
            placeholder="Темы, форматы задач, цели подготовки"
          />
        </label>
        <button className="primary-button" type="submit">
          Добавить предмет
          <Plus size={17} />
        </button>
      </form>
    </section>
  );
}
