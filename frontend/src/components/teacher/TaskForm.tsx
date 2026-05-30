import { ClipboardList, Plus, RotateCcw } from "lucide-react";
import type { AsyncFormHandler, Subject, TaskFormState, TaskGroup } from "../../types";
import { PanelHeading } from "../common/PanelHeading";

type TaskFormProps = {
  subjects: Subject[];
  groups: TaskGroup[];
  value: TaskFormState;
  onChange: (value: TaskFormState) => void;
  onSubmit: AsyncFormHandler;
  onReset: () => void;
};

export function TaskForm({ subjects, groups, value, onChange, onSubmit, onReset }: TaskFormProps) {
  const availableGroups = groups.filter((group) => String(group.subject_id) === value.subjectId);

  return (
    <section className="panel task-form-panel">
      <PanelHeading title={value.id ? "Редактировать задачу" : "Загрузить задачу"} icon={<ClipboardList size={18} />} />
      <form className="stack-form" onSubmit={onSubmit}>
        <div className="form-row">
          <label>
            Предмет
            <select
              value={value.subjectId}
              onChange={(event) => onChange({ ...value, subjectId: event.target.value, groupId: "" })}
              required
            >
              <option value="" disabled>Выберите предмет</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>{subject.title}</option>
              ))}
            </select>
          </label>
          <label>
            Группа задач
            <select
              value={value.groupId}
              onChange={(event) => onChange({ ...value, groupId: event.target.value })}
              required
            >
              <option value="" disabled>Выберите группу</option>
              {availableGroups.map((group) => (
                <option key={group.id} value={group.id}>{group.title}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-row">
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
            required
          />
        </label>
        <label>
          Условие
          <textarea
            value={value.statement}
            onChange={(event) => onChange({ ...value, statement: event.target.value })}
            required
          />
        </label>
        <div className="form-row">
          <label>
            Ответ для проверки
            <input
              value={value.answer}
              onChange={(event) => onChange({ ...value, answer: event.target.value })}
              required
            />
          </label>
          <label>
            Разбор
            <input
              value={value.solution}
              onChange={(event) => onChange({ ...value, solution: event.target.value })}
            />
          </label>
        </div>
        <button className="primary-button" type="submit" disabled={!subjects.length || !availableGroups.length}>
          {value.id ? "Сохранить задачу" : "Сохранить задачу"}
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
