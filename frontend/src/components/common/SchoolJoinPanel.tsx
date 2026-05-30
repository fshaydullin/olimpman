import { Building2, Send } from "lucide-react";
import type { FormEvent } from "react";
import { PanelHeading } from "./PanelHeading";

type SchoolJoinPanelProps = {
  code: string;
  onCodeChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
  compact?: boolean;
};

export function SchoolJoinPanel({ code, onCodeChange, onSubmit, compact = false }: SchoolJoinPanelProps) {
  return (
    <section className={compact ? "join-box" : "panel"}>
      <PanelHeading title="Выбрать образовательное учреждение" icon={<Building2 size={18} />} />
      <form className="stack-form" onSubmit={onSubmit}>
        <label>
          Уникальный код учреждения
          <input
            value={code}
            onChange={(event) => onCodeChange(event.target.value.toUpperCase())}
            placeholder="Например, A1B2C3D4"
            required
          />
        </label>
        <button className="primary-button" type="submit">
          Отправить заявку
          <Send size={17} />
        </button>
      </form>
    </section>
  );
}
