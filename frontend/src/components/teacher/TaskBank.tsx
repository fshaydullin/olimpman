import { BookOpen, Pencil, Trash2 } from "lucide-react";
import type { Subject, Task, TaskGroup } from "../../types";
import { PanelHeading } from "../common/PanelHeading";

type TaskBankProps = {
  subjects: Subject[];
  groups: TaskGroup[];
  tasks: Task[];
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subjectId: number) => Promise<void>;
  onEditGroup: (group: TaskGroup) => void;
  onDeleteGroup: (groupId: number) => Promise<void>;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: number) => Promise<void>;
};

export function TaskBank({
  subjects,
  groups,
  tasks,
  onEditSubject,
  onDeleteSubject,
  onEditGroup,
  onDeleteGroup,
  onEditTask,
  onDeleteTask,
}: TaskBankProps) {
  return (
    <section className="panel full-span">
      <PanelHeading title="Предметы, группы и задачи" icon={<BookOpen size={18} />} />
      <div className="teacher-resource-list">
        {subjects.map((subject) => {
          const subjectGroups = groups.filter((group) => group.subject_id === subject.id);

          return (
            <article key={subject.id} className="resource-card">
              <div className="resource-card-heading">
                <div>
                  <span>Предмет</span>
                  <strong>{subject.title}</strong>
                  <p>{subject.description || "Описание не указано"}</p>
                </div>
                <div className="row-actions">
                  <button type="button" title="Переименовать предмет" onClick={() => onEditSubject(subject)}>
                    <Pencil size={16} />
                  </button>
                  <button type="button" title="Удалить предмет" onClick={() => onDeleteSubject(subject.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="group-stack">
                {subjectGroups.length ? subjectGroups.map((group) => {
                  const groupTasks = tasks.filter((task) => task.group_id === group.id);

                  return (
                    <section key={group.id} className="group-card">
                      <div className="resource-card-heading compact">
                        <div>
                          <span>Группа задач</span>
                          <strong>{group.title}</strong>
                          <p>{group.description || "Описание не указано"}</p>
                        </div>
                        <div className="row-actions">
                          <button type="button" title="Переименовать группу" onClick={() => onEditGroup(group)}>
                            <Pencil size={16} />
                          </button>
                          <button type="button" title="Удалить группу" onClick={() => onDeleteGroup(group.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="task-bank">
                        {groupTasks.length ? groupTasks.map((task) => (
                          <article key={task.id} className="task-card-mini">
                            <span>{task.difficulty}</span>
                            <strong>{task.title}</strong>
                            <p>{task.statement}</p>
                            <div className="row-actions inline">
                              <button type="button" onClick={() => onEditTask(task)}>
                                <Pencil size={15} /> Изменить
                              </button>
                              <button type="button" onClick={() => onDeleteTask(task.id)}>
                                <Trash2 size={15} /> Удалить
                              </button>
                            </div>
                          </article>
                        )) : <p className="empty">В этой группе пока нет задач.</p>}
                      </div>
                    </section>
                  );
                }) : <p className="empty">Создайте первую группу задач для этого предмета.</p>}
              </div>
            </article>
          );
        })}

        {!subjects.length ? <p className="empty">Предметы появятся здесь после создания.</p> : null}
      </div>
    </section>
  );
}
