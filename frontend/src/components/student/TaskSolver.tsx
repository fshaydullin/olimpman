import { ChevronRight } from "lucide-react";
import type { AsyncFormHandler, AttemptResult, Task } from "../../types";
import { AttemptResultBox } from "./AttemptResultBox";
import { TaskTabs } from "./TaskTabs";

type TaskSolverProps = {
  tasks: Task[];
  selectedTask: Task | null;
  answer: string;
  attemptResult: AttemptResult | null;
  onSelectTask: (id: number) => void;
  onAnswerChange: (value: string) => void;
  onSubmitAnswer: AsyncFormHandler;
};

export function TaskSolver({
  tasks,
  selectedTask,
  answer,
  attemptResult,
  onSelectTask,
  onAnswerChange,
  onSubmitAnswer,
}: TaskSolverProps) {
  return (
    <section className="task-zone">
      <TaskTabs tasks={tasks} selectedTask={selectedTask} onSelectTask={onSelectTask} />

      {selectedTask ? (
        <article className="task-solver">
          <div className="task-meta">
            <span>{selectedTask.subject_title}</span>
            {selectedTask.group_title ? <span>{selectedTask.group_title}</span> : null}
            <span>{selectedTask.difficulty}</span>
          </div>
          <h2>{selectedTask.title}</h2>
          <p>{selectedTask.statement}</p>
          <form className="answer-form" onSubmit={onSubmitAnswer}>
            <input
              value={answer}
              onChange={(event) => onAnswerChange(event.target.value)}
              required
            />
            <button type="submit" className="primary-button">
              Проверить
              <ChevronRight size={17} />
            </button>
          </form>
          {attemptResult && <AttemptResultBox result={attemptResult} />}
        </article>
      ) : (
        <div className="empty big">Учитель пока не загрузил задачи.</div>
      )}
    </section>
  );
}
