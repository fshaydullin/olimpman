import type {
  AsyncFormHandler,
  Profile,
  Subject,
  SubjectFormState,
  Task,
  TaskGroup,
  TaskGroupFormState,
  TaskFormState,
  TeacherDashboard,
  UserJoinRequest,
} from "../../types";
import { CommunicationCenter } from "../communications/CommunicationCenter";
import { SchoolJoinPanel } from "../common/SchoolJoinPanel";
import { ProfilePanel } from "../profile/ProfilePanel";
import { StudentsPanel } from "./StudentsPanel";
import { SubjectForm } from "./SubjectForm";
import { TaskBank } from "./TaskBank";
import { TaskForm } from "./TaskForm";
import { TaskGroupForm } from "./TaskGroupForm";
import { TeacherOverview } from "./TeacherOverview";
import { WeakTasksPanel } from "./WeakTasksPanel";

type TeacherWorkspaceProps = {
  dashboard: TeacherDashboard;
  profile: Profile | null;
  userJoinRequests: UserJoinRequest[];
  subjects: Subject[];
  groups: TaskGroup[];
  tasks: Task[];
  subjectForm: SubjectFormState;
  groupForm: TaskGroupFormState;
  taskForm: TaskFormState;
  onSubjectFormChange: (value: SubjectFormState) => void;
  onGroupFormChange: (value: TaskGroupFormState) => void;
  onTaskFormChange: (value: TaskFormState) => void;
  onCreateSubject: AsyncFormHandler;
  onCreateGroup: AsyncFormHandler;
  onCreateTask: AsyncFormHandler;
  onResetSubjectForm: () => void;
  onResetGroupForm: () => void;
  onResetTaskForm: () => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subjectId: number) => Promise<void>;
  onEditGroup: (group: TaskGroup) => void;
  onDeleteGroup: (groupId: number) => Promise<void>;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: number) => Promise<void>;
  schoolCode: string;
  onSchoolCodeChange: (value: string) => void;
  onSchoolJoinSubmit: AsyncFormHandler;
  onSaveProfile: (profile: Partial<Profile>) => Promise<void>;
};

export function TeacherWorkspace({
  dashboard,
  profile,
  userJoinRequests,
  subjects,
  groups,
  tasks,
  subjectForm,
  groupForm,
  taskForm,
  onSubjectFormChange,
  onGroupFormChange,
  onTaskFormChange,
  onCreateSubject,
  onCreateGroup,
  onCreateTask,
  onResetSubjectForm,
  onResetGroupForm,
  onResetTaskForm,
  onEditSubject,
  onDeleteSubject,
  onEditGroup,
  onDeleteGroup,
  onEditTask,
  onDeleteTask,
  schoolCode,
  onSchoolCodeChange,
  onSchoolJoinSubmit,
  onSaveProfile,
}: TeacherWorkspaceProps) {
  return (
    <div className="workspace teacher-grid">
      <TeacherOverview dashboard={dashboard} />
      <ProfilePanel profile={profile} role="teacher" onSave={onSaveProfile} />
      <SchoolJoinPanel
        code={schoolCode}
        onCodeChange={onSchoolCodeChange}
        onSubmit={onSchoolJoinSubmit}
      />
      <CommunicationCenter mode="user" userRequests={userJoinRequests} />
      <SubjectForm value={subjectForm} onChange={onSubjectFormChange} onSubmit={onCreateSubject} onReset={onResetSubjectForm} />
      <TaskGroupForm subjects={subjects} value={groupForm} onChange={onGroupFormChange} onSubmit={onCreateGroup} onReset={onResetGroupForm} />
      <TaskForm subjects={subjects} groups={groups} value={taskForm} onChange={onTaskFormChange} onSubmit={onCreateTask} onReset={onResetTaskForm} />
      <StudentsPanel students={dashboard.students} />
      <WeakTasksPanel tasks={dashboard.weakTasks} />
      <TaskBank
        subjects={subjects}
        groups={groups}
        tasks={tasks}
        onEditSubject={onEditSubject}
        onDeleteSubject={onDeleteSubject}
        onEditGroup={onEditGroup}
        onDeleteGroup={onDeleteGroup}
        onEditTask={onEditTask}
        onDeleteTask={onDeleteTask}
      />
    </div>
  );
}
