import { useMemo, useState } from "react";
import { Check, MessageCircle, X } from "lucide-react";
import type { SchoolJoinRequest, UserJoinRequest } from "../../types";

type CommunicationCenterProps = {
  mode: "school" | "user";
  schoolRequests?: SchoolJoinRequest[];
  userRequests?: UserJoinRequest[];
  onApproveRequest?: (requestId: number) => Promise<void>;
  onRejectRequest?: (requestId: number) => Promise<void>;
};

type Tab = "requests" | "chats";

export function CommunicationCenter({
  mode,
  schoolRequests = [],
  userRequests = [],
  onApproveRequest,
  onRejectRequest,
}: CommunicationCenterProps) {
  const [tab, setTab] = useState<Tab>("requests");
  const requests = mode === "school" ? schoolRequests : userRequests;
  const [selectedId, setSelectedId] = useState<number | null>(requests[0]?.id ?? null);
  const selectedRequest = useMemo(
    () => requests.find((request) => request.id === selectedId) ?? requests[0] ?? null,
    [requests, selectedId],
  );

  return (
    <section className="panel comm-panel full-span">
      <div className="comm-tabs">
        <button type="button" className={tab === "requests" ? "active" : ""} onClick={() => setTab("requests")}>
          Заявки
        </button>
        <button type="button" className={tab === "chats" ? "active" : ""} onClick={() => setTab("chats")}>
          Чаты
        </button>
      </div>

      <div className="comm-layout">
        <aside className="comm-list">
          {tab === "requests" ? (
            requests.length ? requests.map((request) => (
              <button
                type="button"
                key={request.id}
                className={selectedRequest?.id === request.id ? "comm-list-item active" : "comm-list-item"}
                onClick={() => setSelectedId(request.id)}
              >
                <Avatar
                  src={"user_avatar_url" in request ? request.user_avatar_url : request.school_avatar_url}
                  fallback={"user_name" in request ? request.user_name : request.school_name}
                />
                <span>
                  <strong>{"user_name" in request ? request.user_name : request.school_name}</strong>
                  <small>{statusLabel(request.status)}</small>
                </span>
              </button>
            )) : <p className="empty">Заявок пока нет.</p>
          ) : (
            <div className="comm-list-item active">
              <Avatar fallback="С" />
              <span>
                <strong>Системный чат</strong>
                <small>Макет будущих сообщений</small>
              </span>
            </div>
          )}
        </aside>

        <div className="comm-detail">
          {tab === "requests" ? (
            selectedRequest ? (
              "user_name" in selectedRequest ? (
                <SchoolRequestDetail
                  request={selectedRequest}
                  onApprove={onApproveRequest}
                  onReject={onRejectRequest}
                />
              ) : (
                <UserRequestDetail request={selectedRequest} />
              )
            ) : (
              <div className="empty big">Выберите заявку слева.</div>
            )
          ) : (
            <div className="chat-placeholder">
              <MessageCircle size={28} />
              <h2>Чаты появятся здесь</h2>
              <p>Интерфейс уже разделён как в мессенджере: слева диалоги, по центру выбранный чат.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function SchoolRequestDetail({
  request,
  onApprove,
  onReject,
}: {
  request: SchoolJoinRequest;
  onApprove?: (requestId: number) => Promise<void>;
  onReject?: (requestId: number) => Promise<void>;
}) {
  return (
    <article className="request-detail">
      <Avatar src={request.user_avatar_url} fallback={request.user_name} large />
      <h2>{request.user_name}</h2>
      <p>{request.user_role === "teacher" ? "Учитель" : "Ученик"} · {request.user_email}</p>
      <dl>
        <div><dt>Дата рождения</dt><dd>{request.user_birth_date || "Не указана"}</dd></div>
        <div><dt>Телефон</dt><dd>{request.user_phone || "Не указан"}</dd></div>
        <div><dt>О себе</dt><dd>{request.user_bio || "Профиль пока не заполнен"}</dd></div>
        <div><dt>Дата заявки</dt><dd>{new Date(request.created_at).toLocaleDateString("ru-RU")}</dd></div>
      </dl>
      <div className="row-actions">
        <button type="button" onClick={() => onApprove?.(request.id)}>
          <Check size={15} /> Принять
        </button>
        <button type="button" onClick={() => onReject?.(request.id)}>
          <X size={15} /> Отклонить
        </button>
      </div>
    </article>
  );
}

function UserRequestDetail({ request }: { request: UserJoinRequest }) {
  return (
    <article className="request-detail">
      <Avatar src={request.school_avatar_url} fallback={request.school_name} large />
      <h2>{request.school_name}</h2>
      <p>{request.school_email} · код {request.school_code}</p>
      <dl>
        <div><dt>Статус</dt><dd>{statusLabel(request.status)}</dd></div>
        <div><dt>Дата заявки</dt><dd>{new Date(request.created_at).toLocaleDateString("ru-RU")}</dd></div>
      </dl>
    </article>
  );
}

function Avatar({ src, fallback, large = false }: { src?: string; fallback: string; large?: boolean }) {
  return (
    <span className={large ? "comm-avatar large" : "comm-avatar"}>
      {src ? <img src={src} alt="" /> : fallback.slice(0, 1)}
    </span>
  );
}

function statusLabel(status: string) {
  if (status === "approved") {
    return "Принята";
  }
  if (status === "rejected") {
    return "Отклонена";
  }
  return "На рассмотрении";
}
