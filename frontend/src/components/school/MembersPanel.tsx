import { Trash2 } from "lucide-react";
import type { SchoolMember } from "../../types";

type MembersPanelProps = {
  title: string;
  members: SchoolMember[];
  onRemove: (memberId: number) => Promise<void>;
};

export function MembersPanel({ title, members, onRemove }: MembersPanelProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>{title}</h2>
        <span className="count-pill">{members.length}</span>
      </div>
      <div className="list-table">
        {members.length ? members.map((member) => (
          <div className="table-row" key={member.id}>
            <div>
              <strong>{member.name}</strong>
              <span>{member.email}</span>
            </div>
            <span>{new Date(member.created_at).toLocaleDateString("ru-RU")}</span>
            <div className="row-actions">
              <button type="button" onClick={() => onRemove(member.id)}>
                <Trash2 size={15} /> Исключить
              </button>
            </div>
          </div>
        )) : <p className="empty">Список пока пуст.</p>}
      </div>
    </section>
  );
}
