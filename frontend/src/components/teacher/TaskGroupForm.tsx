import { Layers3, Plus, RotateCcw } from "lucide-react";
import type { AsyncFormHandler, Subject, TaskGroupFormState } from "../../types";
import { PanelHeading } from "../common/PanelHeading";

type TaskGroupFormProps = {
  subjects: Subject[];
  value: TaskGroupFormState;
  onChange: (value: TaskGroupFormState) => void;
  onSubmit: AsyncFormHandler;
  onReset: () => void;
};

export function TaskGroupForm({
  subjects,
  value,
  onChange,
  onSubmit,
  onReset,
}: TaskGroupFormProps) {
  return (
    <section className="panel">
      <PanelHeading title={value.id ? "Редактировать группу" : "Новая группа задач"} icon={<Layers3 size={18} />} />
      <form className="stack-form" onSubmit={onSubmit}>
        <label>
          Предмет
          <select
            value={value.subjectId}
            onChange={(event) => onChange({ ...value, subjectId: event.target.value })}
            required
          >
            <option value="" disabled>Выберите предмет</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>{subject.title}</option>
            ))}
          </select>
        </label>
        <label>
          Название группы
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
        <button className="primary-button" type="submit" disabled={!subjects.length}>
          {value.id ? "Сохранить группу" : "Добавить группу"}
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
