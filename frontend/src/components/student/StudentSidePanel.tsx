import { LayoutDashboard } from "lucide-react";
import type { AsyncFormHandler, StudentDashboard, Subject, SubjectFilter as SubjectFilterValue, Task, Teacher } from "../../types";
import { PanelHeading } from "../common/PanelHeading";
import { SchoolJoinPanel } from "../common/SchoolJoinPanel";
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
  schoolCode: string;
  onSchoolCodeChange: (value: string) => void;
  onSchoolJoinSubmit: AsyncFormHandler;
};

export function StudentSidePanel({
  dashboard,
  teachers,
  subjects,
  allTasks,
  selectedSubjectId,
  onSelectSubject,
  onAttachTeacher,
  schoolCode,
  onSchoolCodeChange,
  onSchoolJoinSubmit,
}: StudentSidePanelProps) {
  return (
    <aside className="side-panel">
      <PanelHeading title="Профиль" icon={<LayoutDashboard size={18} />} />
      <div className="teacher-box">
        <span>Учреждение</span>
        <strong>{dashboard.school?.name ?? "Не выбрано"}</strong>
      </div>
      <SchoolJoinPanel
        code={schoolCode}
        onCodeChange={onSchoolCodeChange}
        onSubmit={onSchoolJoinSubmit}
        compact
      />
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
