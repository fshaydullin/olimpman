import { CheckCircle2, XCircle } from "lucide-react";
import type { AttemptResult } from "../../types";

type AttemptResultBoxProps = {
  result: AttemptResult;
};

export function AttemptResultBox({ result }: AttemptResultBoxProps) {
  return (
    <div className={result.isCorrect ? "result-box good" : "result-box bad"}>
      {result.isCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
      <div>
        <strong>{result.isCorrect ? "Верно" : "Пока нет"}</strong>
        <span>{result.solution || "Попробуйте другой подход и спросите помощника о следующем шаге."}</span>
      </div>
    </div>
  );
}
