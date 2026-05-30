import { Check, X } from "lucide-react";
import type { SchoolJoinRequest } from "../../types";

type JoinRequestsPanelProps = {
  title: string;
  requests: SchoolJoinRequest[];
  onApprove: (requestId: number) => Promise<void>;
  onReject: (requestId: number) => Promise<void>;
};

export function JoinRequestsPanel({ title, requests, onApprove, onReject }: JoinRequestsPanelProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>{title}</h2>
        <span className="count-pill">{requests.length}</span>
      </div>
      <div className="list-table">
        {requests.length ? requests.map((request) => (
          <div className="table-row request-row" key={request.id}>
            <div>
              <strong>{request.user_name}</strong>
              <span>{request.user_email}</span>
            </div>
            <span>{new Date(request.created_at).toLocaleDateString("ru-RU")}</span>
            <div className="row-actions">
              <button type="button" onClick={() => onApprove(request.id)}>
                <Check size={15} /> Принять
              </button>
              <button type="button" onClick={() => onReject(request.id)}>
                <X size={15} /> Отклонить
              </button>
            </div>
          </div>
        )) : <p className="empty">Новых заявок нет.</p>}
      </div>
    </section>
  );
}
