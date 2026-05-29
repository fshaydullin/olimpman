import type {
  AsyncFormHandler,
  Subject,
  SubjectFormState,
  Task,
  TaskFormState,
  TeacherDashboard,
} from "../../types";
import { StudentsPanel } from "./StudentsPanel";
import { SubjectForm } from "./SubjectForm";
import { TaskBank } from "./TaskBank";
import { TaskForm } from "./TaskForm";
import { TeacherOverview } from "./TeacherOverview";
import { WeakTasksPanel } from "./WeakTasksPanel";

type TeacherWorkspaceProps = {
  dashboard: TeacherDashboard;
  subjects: Subject[];
  tasks: Task[];
  subjectForm: SubjectFormState;
  taskForm: TaskFormState;
  onSubjectFormChange: (value: SubjectFormState) => void;
  onTaskFormChange: (value: TaskFormState) => void;
  onCreateSubject: AsyncFormHandler;
  onCreateTask: AsyncFormHandler;
};

export function TeacherWorkspace({
  dashboard,
  subjects,
  tasks,
  subjectForm,
  taskForm,
  onSubjectFormChange,
  onTaskFormChange,
  onCreateSubject,
  onCreateTask,
}: TeacherWorkspaceProps) {
  return (
    <div className="workspace teacher-grid">
      <TeacherOverview dashboard={dashboard} />
      <SubjectForm value={subjectForm} onChange={onSubjectFormChange} onSubmit={onCreateSubject} />
      <TaskForm subjects={subjects} value={taskForm} onChange={onTaskFormChange} onSubmit={onCreateTask} />
      <StudentsPanel students={dashboard.students} />
      <WeakTasksPanel tasks={dashboard.weakTasks} />
      <TaskBank tasks={tasks} />
    </div>
  );
}
