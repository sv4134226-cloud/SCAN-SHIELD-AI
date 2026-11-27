import { Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { QUICK_QUESTIONS } from "../../data/workspaceData";
import { api } from "../../lib/api";
import type { ChatMessage } from "../../types";

interface AiAssistantProps {
  aiEnabled: boolean;
}

export function AiAssistant({ aiEnabled }: AiAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "bot",
      text: "Hello! Ask me about suspicious links, OTP requests, UPI payments or reporting fraud.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [modeLabel, setModeLabel] = useState(
    aiEnabled
      ? "Live AI assistant active on server."
      : "Built-in defensive guidance active."
  );
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setModeLabel(
      aiEnabled
        ? "Live AI assistant active on server."
        : "Built-in defensive guidance active."
    );
  }, [aiEnabled]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  async function sendQuestion(questionText?: string) {
    const q = (questionText ?? input).trim();
    if (!q || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: q,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!questionText) {
      setInput("");
    }
    setIsSending(true);

    try {
      const data = await api.askAssistant(q);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: "bot",
          text: data.reply,
        },
      ]);
      setModeLabel(
        data.mode === "live-ai"
          ? "Live AI assistant active on server."
          : "Built-in defensive guidance active."
      );
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "bot",
          text:
            err instanceof Error
              ? err.message
              : "Unable to get a response right now.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="space-y-1.5">
        <div className="text-xs font-semibold tracking-wider text-[#55d9ec]">
          Security Copilot
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#edf5ff]">
          AI Assistant
        </h1>
        <p className="text-sm text-[#9bb0cc] max-w-2xl leading-relaxed">
          Ask about phishing, suspicious calls, payment safety and what to do after a scam.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-5 items-start">
        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">Ask ScamShield</h2>

          <div
            ref={scrollRef}
            className="mt-4 h-[320px] overflow-y-auto rounded-lg bg-[#081121] border border-[#223654] p-4 space-y-3"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "ml-auto bg-[#0f5b87] text-white"
                    : "bg-[#182a45] text-[#e3eefc]"
                }`}
              >
                {msg.text}
              </div>
            ))}
            {isSending && (
              <div className="max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm bg-[#182a45] text-[#9bb0cc]">
                Thinking…
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void sendQuestion();
                }
              }}
              placeholder="Type your security question..."
              aria-label="Security question"
              className="flex-1 rounded-lg bg-[#081121] border border-[#2b4363] px-3.5 py-2.5 text-sm text-[#edf5ff] placeholder:text-[#657e9e] focus:outline-none focus:border-[#55d9ec]"
            />
            <button
              type="button"
              onClick={() => void sendQuestion()}
              disabled={isSending || !input.trim()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#55d9ec] hover:bg-[#6be3f4] disabled:opacity-60 text-[#061326] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send message</span>
            </button>
          </div>
        </div>

        <div className="bg-[#101d32] border border-[#223654] rounded-xl p-5 md:p-6">
          <h2 className="text-lg font-bold text-[#edf5ff]">Quick questions</h2>
          <div className="mt-4 flex flex-col gap-2.5">
            {QUICK_QUESTIONS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => void sendQuestion(item.prompt)}
                disabled={isSending}
                className="text-left px-3.5 py-2.5 rounded-lg bg-[#182942] hover:bg-[#213758] border border-[#2b4363] text-xs font-semibold text-[#dce9fa] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55d9ec]"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-5 px-4 py-3 rounded-lg bg-[#162740] border border-[#294264] text-xs text-[#b8cce6] leading-relaxed">
            {modeLabel}
          </div>
        </div>
      </div>
    </section>
  );
}
