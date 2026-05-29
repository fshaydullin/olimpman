import { ClipboardList } from "lucide-react";
import type { Attempt } from "../../types";
import { PanelHeading } from "../common/PanelHeading";

type AttemptHistoryProps = {
  attempts: Attempt[];
};

export function AttemptHistory({ attempts }: AttemptHistoryProps) {
  return (
    <section className="history-band">
      <PanelHeading title="Последние попытки" icon={<ClipboardList size={18} />} />
      <div className="attempt-grid">
        {attempts.length ? attempts.map((attempt) => (
          <article key={attempt.id} className="attempt-card">
            <span>{attempt.subject_title}</span>
            <strong>{attempt.task_title}</strong>
            <p>{attempt.is_correct ? "Ответ засчитан" : "Нужно повторить"} · {attempt.score}%</p>
          </article>
        )) : <p className="empty">История появится после первой проверки ответа.</p>}
      </div>
    </section>
  );
}
