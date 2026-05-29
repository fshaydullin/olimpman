import { LayoutDashboard } from "lucide-react";
import type { StudentDashboard, Subject, SubjectFilter as SubjectFilterValue, Task, Teacher } from "../../types";
import { PanelHeading } from "../common/PanelHeading";
import { SubjectFilter } from "./SubjectFilter";
import { SubjectProgress } from "./SubjectProgress";
import { TeacherSelector } from "./TeacherSelector";

type StudentSidePanelProps = {
  dashboard: StudentDashboard;
  teachers: Teacher[];
  subjects: Subject[];
  allTasks: Task[];
  selectedSubjectId: SubjectFilterValue;
  onSelectSubject: (id: SubjectFilterValue) => void;
  onAttachTeacher: (id: number) => Promise<void>;
};

export function StudentSidePanel({
  dashboard,
  teachers,
  subjects,
  allTasks,
  selectedSubjectId,
  onSelectSubject,
  onAttachTeacher,
}: StudentSidePanelProps) {
  return (
    <aside className="side-panel">
      <PanelHeading title="Профиль" icon={<LayoutDashboard size={18} />} />
      <TeacherSelector
        activeTeacher={dashboard.teacher}
        teachers={teachers}
        onAttachTeacher={onAttachTeacher}
      />
      <SubjectFilter
        subjects={subjects}
        allTasks={allTasks}
        selectedSubjectId={selectedSubjectId}
        onSelectSubject={onSelectSubject}
      />
      <SubjectProgress stats={dashboard.subjectStats} />
    </aside>
  );
}
