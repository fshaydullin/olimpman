import { Plus, RotateCcw } from "lucide-react";
import type { AsyncFormHandler, SubjectFormState } from "../../types";
import { PanelHeading } from "../common/PanelHeading";

type SubjectFormProps = {
  value: SubjectFormState;
  onChange: (value: SubjectFormState) => void;
  onSubmit: AsyncFormHandler;
  onReset: () => void;
};

export function SubjectForm({ value, onChange, onSubmit, onReset }: SubjectFormProps) {
  return (
    <section className="panel">
      <PanelHeading title={value.id ? "Редактировать предмет" : "Новый предмет"} icon={<Plus size={18} />} />
      <form className="stack-form" onSubmit={onSubmit}>
        <label>
          Название
          <input
            value={value.title}
            onChange={(event) => onChange({ ...value, title: event.target.value })}
            required
          />
        </label>
        <label>
          Описание
          <textarea
            value={value.description}
            onChange={(event) => onChange({ ...value, description: event.target.value })}
          />
        </label>
        <button className="primary-button" type="submit">
          {value.id ? "Сохранить предмет" : "Добавить предмет"}
          <Plus size={17} />
        </button>
        {value.id ? (
          <button className="secondary-button" type="button" onClick={onReset}>
            Отменить редактирование
            <RotateCcw size={16} />
          </button>
        ) : null}
      </form>
    </section>
  );
}
