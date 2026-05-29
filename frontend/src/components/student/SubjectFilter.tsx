import type { Subject, SubjectFilter as SubjectFilterValue, Task } from "../../types";

type SubjectFilterProps = {
  subjects: Subject[];
  allTasks: Task[];
  selectedSubjectId: SubjectFilterValue;
  onSelectSubject: (id: SubjectFilterValue) => void;
};

export function SubjectFilter({
  subjects,
  allTasks,
  selectedSubjectId,
  onSelectSubject,
}: SubjectFilterProps) {
  return (
    <div className="subject-filter">
      <button
        type="button"
        className={selectedSubjectId === "all" ? "active" : ""}
        onClick={() => onSelectSubject("all")}
      >
        Все задачи <span>{allTasks.length}</span>
      </button>
      {subjects.map((subject) => (
        <button
          type="button"
          key={subject.id}
          className={selectedSubjectId === subject.id ? "active" : ""}
          onClick={() => onSelectSubject(subject.id)}
        >
          {subject.title} <span>{subject.task_count}</span>
        </button>
      ))}
    </div>
  );
}
