import ActionButtons from "./ActionButtons";
import type { ChatMessage } from "../pages/chatbox";

interface ChatBubbleProps {
  role: "user" | "bot";
  message: ChatMessage;
  onUpload: () => void;
  onTakePhoto: () => void;
  children: React.ReactNode;
}

export default function ChatBubble({
  role,
  message,
  onUpload,
  onTakePhoto,
  children,
}: ChatBubbleProps) {
  const isUser = role === "user";
  const userClass = "bg-blue-500 text-white dark:bg-blue-600 dark:text-white";
  const botClass = "bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-white";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-2`}>
      <div
        className={`${
          isUser ? userClass : botClass
        } rounded-2xl px-2 py-1 max-w-[80%] shadow`}
      >
        {children}
        {message.actions === "upload-photo" && !isUser && (
          <ActionButtons onUpload={onUpload} onTakePhoto={onTakePhoto} />
        )}
      </div>
    </div>
  );
}
