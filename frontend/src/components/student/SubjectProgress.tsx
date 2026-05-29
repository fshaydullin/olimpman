import type { StudentDashboard } from "../../types";
import { formatScore } from "../../lib/format";

type SubjectProgressProps = {
  stats: StudentDashboard["subjectStats"];
};

export function SubjectProgress({ stats }: SubjectProgressProps) {
  return (
    <div className="progress-list">
      {stats.map((subject) => (
        <div key={subject.id}>
          <div>
            <strong>{subject.title}</strong>
            <span>{formatScore(subject.average_score)}</span>
          </div>
          <progress max="100" value={subject.average_score ?? 0} />
        </div>
      ))}
    </div>
  );
}
