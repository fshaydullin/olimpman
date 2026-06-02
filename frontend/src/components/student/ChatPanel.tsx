import { Send, Sparkles } from "lucide-react";
import type { AsyncFormHandler, ChatMessage } from "../../types";
import { PanelHeading } from "../common/PanelHeading";
import { ChatMessageItem } from "./ChatMessageItem";

type ChatPanelProps = {
  messages: ChatMessage[];
  input: string;
  disabled?: boolean;
  onInputChange: (value: string) => void;
  onSendMessage: AsyncFormHandler;
};

export function ChatPanel({ messages, input, disabled = false, onInputChange, onSendMessage }: ChatPanelProps) {
  return (
    <aside className="chat-panel">
      <PanelHeading title="ИИ-помощник" icon={<Sparkles size={18} />} />
      <div className="chat-messages">
        {messages.map((message) => (
          <ChatMessageItem key={message.id} message={message} />
        ))}
      </div>
      <form className="chat-form" onSubmit={onSendMessage}>
        <input
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          disabled={disabled}
        />
        <button type="submit" title="Отправить" disabled={disabled}>
          <Send size={17} />
        </button>
      </form>
    </aside>
  );
}
