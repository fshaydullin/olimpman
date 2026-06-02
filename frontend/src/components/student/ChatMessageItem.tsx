import { MessageCircle } from "lucide-react";
import type { ChatMessage } from "../../types";

type ChatMessageItemProps = {
  message: ChatMessage;
};

export function ChatMessageItem({ message }: ChatMessageItemProps) {
  return (
    <div className={`chat-message ${message.role}`}>
      {message.role === "assistant" && <MessageCircle size={15} />}
      {message.isPending ? (
        <span className="typing-dots" aria-label="ИИ пишет ответ">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <p>{message.text}</p>
      )}
    </div>
  );
}
