import { UsersRound } from "lucide-react";
import type { TeacherDashboard } from "../../types";
import { formatScore } from "../../lib/format";
import { PanelHeading } from "../common/PanelHeading";

type StudentsPanelProps = {
  students: TeacherDashboard["students"];
};

export function StudentsPanel({ students }: StudentsPanelProps) {
  return (
    <section className="panel">
      <PanelHeading title="Ученики" icon={<UsersRound size={18} />} />
      <div className="list-table">
        {students.length ? students.map((student) => (
          <div className="table-row" key={student.id}>
            <div>
              <strong>{student.name}</strong>
              <span>{student.email}</span>
            </div>
            <span>{student.attempts} попыток</span>
            <strong>{formatScore(student.average_score)}</strong>
          </div>
        )) : <p className="empty">Ученики появятся здесь после прикрепления к вам.</p>}
      </div>
    </section>
  );
}
