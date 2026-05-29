import { ClipboardList, Plus } from "lucide-react";
import type { AsyncFormHandler, Subject, TaskFormState } from "../../types";
import { PanelHeading } from "../common/PanelHeading";

type TaskFormProps = {
  subjects: Subject[];
  value: TaskFormState;
  onChange: (value: TaskFormState) => void;
  onSubmit: AsyncFormHandler;
};

export function TaskForm({ subjects, value, onChange, onSubmit }: TaskFormProps) {
  return (
    <section className="panel task-form-panel">
      <PanelHeading title="Загрузить задачу" icon={<ClipboardList size={18} />} />
      <form className="stack-form" onSubmit={onSubmit}>
        <div className="form-row">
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
            Сложность
            <select
              value={value.difficulty}
              onChange={(event) => onChange({ ...value, difficulty: event.target.value })}
            >
              <option>базовая</option>
              <option>средняя</option>
              <option>сложная</option>
            </select>
          </label>
        </div>
        <label>
          Название
          <input
            value={value.title}
            onChange={(event) => onChange({ ...value, title: event.target.value })}
            placeholder="Инвариант на доске"
            required
          />
        </label>
        <label>
          Условие
          <textarea
            value={value.statement}
            onChange={(event) => onChange({ ...value, statement: event.target.value })}
            placeholder="Полное условие задачи"
            required
          />
        </label>
        <div className="form-row">
          <label>
            Ответ для проверки
            <input
              value={value.answer}
              onChange={(event) => onChange({ ...value, answer: event.target.value })}
              placeholder="42"
              required
            />
          </label>
          <label>
            Разбор
            <input
              value={value.solution}
              onChange={(event) => onChange({ ...value, solution: event.target.value })}
              placeholder="Короткая идея решения"
            />
          </label>
        </div>
        <button className="primary-button" type="submit" disabled={!subjects.length}>
          Сохранить задачу
          <Plus size={17} />
        </button>
      </form>
    </section>
  );
}
