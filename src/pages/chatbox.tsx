import { useState, useRef, type FormEvent, type ChangeEvent, useEffect } from "react";
import { Paperclip, Send } from "lucide-react";
import axios from "axios";
import ChatBubble from "../components/ChatBubble";
import logo from "./../assets/raff logo.jpg";

export interface ChatMessage {
  role: "user" | "bot";
  text: string;
  actions?: "upload-photo" | null;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "bot", text: "Hi! How can I help you today?" },
  ]);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [isBotResponding, setIsBotResponding] = useState(false);
  const [input, setInput] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const chatRef = useRef<HTMLDivElement | null>(null);

  const handleUpload = () => fileInputRef.current?.click();
  const handleTakePhoto = () => photoInputRef.current?.click();

  const handleScroll = () => {
    if (!chatRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = chatRef.current;

    // User is at the bottom (or very close)
    const isBottom = scrollTop + clientHeight >= scrollHeight - 10;

    setAutoScroll(isBottom);
    setShowScrollDown(!isBottom);
  };

  useEffect(() => {
    if (autoScroll && chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]); // or whatever state stores the chat bubbles


  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1048576) {
      alert("File size must be less than 1MB");
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsBotResponding(true);
    if (!input.trim() && !selectedFile) return;
    
    let combinedMessage = "";
    if (selectedFile && input.trim()) {
      combinedMessage = `${selectedFile.name} is uploaded, ${input.trim()}`;
    } else if (selectedFile) {
      combinedMessage = `${selectedFile.name} is uploaded`;
    } else {
      combinedMessage = input.trim();
    }

    // Show user message
    const userMsg: ChatMessage = { role: "user", text: combinedMessage };
    setMessages((prev) => [...prev, userMsg]);

    // Add temporary bot "loading" message
    const loadingBotMsg: ChatMessage = { role: "bot", text: "..." };
    setMessages((prev) => [...prev, loadingBotMsg]);

    try {
      const formData = new FormData();
      formData.append("message", input.trim());
      if (selectedFile) formData.append("file", selectedFile);
      
      // Reset fields
      setInput("");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      const res = await axios.post("http://localhost:8080/api/chat", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Replace loading bot message with actual response
      setMessages((prev) => {
        const updated = [...prev];
        updated.pop(); // remove the "..." message
        return [...updated, { role: "bot", text: res.data.data.response || "No response." }];
      });
    } catch (err) {
      console.error(err);
      setMessages((prev) => {
        const updated = [...prev];
        updated.pop(); // remove "..."
        return [
          ...updated,
          { role: "bot", text: "Error: failed to connect to server." },
        ];
      });
    } finally {
      setIsBotResponding(false);
    }

    // Scroll down
    setTimeout(() => {
      chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" });
    }, 0);
  };

  const handleAttachClick = () => fileInputRef.current?.click();

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => setInput(e.target.value);

  return (
    <div
      className={`flex flex-col p-4 min-h-screen bg-white text-gray-900 dark:bg-gray-900 dark:text-white transition-colors overflow-hidden`}
    >
      <div className="flex-1 flex justify-center">
        <div className="w-full max-w-4/5 px-4 pb-4 flex flex-col h-full overflow-hidden">
          <div
  ref={chatRef}
  onScroll={handleScroll}
  className="border rounded-2xl p-4 shadow border-gray-300 bg-gray-100 dark:border-gray-600 dark:bg-gray-700 overflow-y-auto h-[75vh] [@media(min-height:700px)]:h-[87vh] [@media(min-height:700px)]:text-xl"
>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <input
              type="file"
              ref={photoInputRef}
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleFileChange}
            />

            {messages.map((msg, idx) => (
              <ChatBubble
                key={idx}
                role={msg.role}
                message={msg}
                onUpload={handleUpload}
                onTakePhoto={handleTakePhoto}
              >
                {msg.text}
              </ChatBubble>
            ))}
          </div>

{showScrollDown && (
  <button
    onClick={() => {
      if (chatRef.current) {
        chatRef.current.scrollTo({
          top: chatRef.current.scrollHeight,
          behavior: "smooth",
        });
      }
    }}
    className="absolute bottom-25 left-1/2 -translate-x-1/2 bg-gray-300 dark:bg-gray-600 text-black dark:text-white px-3 py-1 rounded-full shadow z-10"
  >
    ↓
  </button>
)}

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2">
            {/* Show filename above attach button */}
            {selectedFile && (
              <div className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                Selected file: <span className="font-semibold">{selectedFile.name}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAttachClick}
                className={`p-2 rounded-full border border-gray-400 hover:bg-gray-100 bg-blue-100 dark:border-gray-200 dark:hover:bg-gray-800 dark:bg-gray-600`}
                aria-label="Attach file"
              >
                <Paperclip className={`h-5 w-5`} />
              </button>

              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                placeholder="Type your message..."
                className={`flex-1 px-4 py-2 rounded-full border w-1/2 bg-gray-100 border-gray-300 text-gray-900 placeholder-gray-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white dark:placeholder-gray-400`}
              />

              <button
                type="submit"
                disabled={isBotResponding}
                className={`p-2 rounded-full text-white bg-blue-500 hover:bg-blue-600 dark:bg-blue-800 dark:hover:bg-blue-500`}
                aria-label="Send message"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
