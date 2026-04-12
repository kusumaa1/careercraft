import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Send,
  Bot,
  User,
  Lightbulb,
  BookOpen,
  Code2,
  FileText,
  GraduationCap,
  RotateCcw,
  Briefcase,
  Zap,
  ChevronDown,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useUserData } from "../context/UserDataContext";
import usePageTitle from "../hooks/usePageTitle";

import { API_BASE } from "../config";

function Assistant() {
  const navigate = useNavigate();
  const { quizData } = useUserData();
  usePageTitle("AI Assistant");
  const messagesEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const textareaRef = useRef(null);

  const career = quizData?.career || "Frontend Developer";
  const level = quizData?.level || "Intermediate";

  const starterPrompts = [
    {
      icon: BookOpen,
      label: "Learning Path",
      text: "What should I learn next for my career path?",
    },
    {
      icon: Code2,
      label: "Build Projects",
      text: "What projects should I build to stand out?",
    },
    {
      icon: FileText,
      label: "Resume Tips",
      text: "How should my resume look to pass ATS screening?",
    },
    {
      icon: GraduationCap,
      label: "Interview Prep",
      text: "How do I prepare for technical interviews?",
    },
  ];

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [assistantError, setAssistantError] = useState("");
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem("careercraft_chat");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("careercraft_chat", JSON.stringify(messages));
    } catch { /* quota exceeded — silently ignore */ }
  }, [messages]);

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem("careercraft_chat");
  };

  const isEmptyChat = messages.length === 0 && !sending;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 100);
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    // Auto-resize textarea
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 160) + "px";
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setAssistantError("");
  };

  const handleSend = async (presetMessage) => {
    const messageText = (presetMessage || input).trim();
    if (!messageText || sending) return;

    const userMessage = {
      role: "user",
      content: messageText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setAssistantError("");
    setSending(true);

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      const token = localStorage.getItem("userToken");
      const res = await fetch(`${API_BASE}/assistant`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          message: messageText,
          career,
          level,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.reply) {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: data.reply, timestamp: new Date() },
          ]);
          setAssistantError(data.message || "Something went wrong.");
          return;
        }
        throw new Error(data.message || "Failed to get assistant response");
      }

      const assistantMessage = {
        role: "assistant",
        content:
          data.reply ||
          "I couldn't generate a useful response right now. Please try again.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Assistant request error:", error);
      setAssistantError(
        "Unable to reach the assistant right now. Please try again shortly."
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm having trouble connecting right now. Please try again in a moment.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-white">
      {/* Background effects */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(45,212,191,0.06),transparent_50%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.04),transparent_50%)]" />
      <div className="pointer-events-none absolute inset-0 dark:bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:64px_64px] opacity-40" />

      {/* Main chat area */}
      <div className="relative flex flex-1 flex-col overflow-hidden">
        {/* Subtle top actions row */}
        <div className="relative z-10 flex items-center justify-between px-5 py-3 md:px-8">
          <button
            onClick={() => navigate(-1)}
            className="flex h-9 items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-3 text-xs text-slate-600 dark:text-slate-400 transition hover:bg-slate-100 dark:bg-white/[0.08] hover:text-slate-900 dark:text-white"
          >
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-full border border-white/[0.06] bg-slate-50 dark:bg-white/[0.02] px-3 py-1.5 md:flex">
              <Briefcase size={12} className="text-slate-500" />
              <span className="text-[11px] text-slate-600 dark:text-slate-400">{career}</span>
              <span className="text-[11px] text-slate-600">·</span>
              <span className="text-[11px] text-teal-400">{level}</span>
            </div>

            {messages.length > 0 && (
              <button
                onClick={handleClearChat}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.04] px-3 text-xs text-slate-600 dark:text-slate-400 transition hover:bg-slate-100 dark:bg-white/[0.08] hover:text-slate-900 dark:text-white"
              >
                <RotateCcw size={13} />
                <span className="hidden md:inline">New chat</span>
              </button>
            )}
          </div>
        </div>

        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto"
          style={{ scrollBehavior: "smooth" }}
        >
          {isEmptyChat ? (
            /* Empty state — landing view */
            <div className="flex min-h-full flex-col items-center justify-center px-6 py-16">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="mb-8 flex flex-col items-center"
              >
                <div className="relative mb-6">
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-teal-400/10 to-cyan-400/10 backdrop-blur-xl">
                    <Bot size={36} className="text-teal-600 dark:text-teal-300" />
                  </div>
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-teal-400 to-cyan-400"
                  >
                    <Zap size={14} className="text-[#020617]" />
                  </motion.div>
                </div>

                <h2 className="text-center text-2xl font-semibold tracking-tight md:text-3xl">
                  How can I help your career today?
                </h2>
                <p className="mt-3 max-w-md text-center text-sm leading-6 text-slate-600 dark:text-slate-400">
                  I'm your AI career assistant. Ask me about learning paths,
                  projects, resumes, interviews, or anything related to your{" "}
                  <span className="text-teal-600 dark:text-teal-300">{career}</span> journey.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {starterPrompts.map((prompt, i) => (
                  <motion.button
                    key={prompt.text}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.08 }}
                    whileHover={{ y: -2, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSend(prompt.text)}
                    className="group flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-slate-50 dark:bg-white/[0.02] p-4 text-left transition-all hover:border-white/[0.12] hover:bg-white dark:bg-white/[0.04]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-white/[0.04] text-teal-600 dark:text-teal-300/70 transition-colors group-hover:bg-teal-400/10 group-hover:text-teal-600 dark:hover:text-teal-300">
                      <prompt.icon size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-600 dark:text-slate-400">
                        {prompt.label}
                      </p>
                      <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:text-white">
                        {prompt.text}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            </div>
          ) : (
            /* Message thread */
            <div className="mx-auto max-w-3xl px-4 py-6 md:px-6">
              <AnimatePresence mode="popLayout">
                {messages.map((message, index) => (
                  <ChatBubble
                    key={`${message.role}-${index}-${message.timestamp}`}
                    role={message.role}
                    content={message.content}
                    isLatest={index === messages.length - 1}
                  />
                ))}
              </AnimatePresence>

              {sending && <TypingIndicator />}

              <div ref={messagesEndRef} className="h-4" />
            </div>
          )}
        </div>

        {/* Scroll-to-bottom button */}
        <AnimatePresence>
          {showScrollBtn && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={scrollToBottom}
              className="absolute bottom-32 left-1/2 z-20 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0f172a] text-slate-600 dark:text-slate-400 shadow-xl transition hover:bg-[#1e293b] hover:text-slate-900 dark:text-white"
            >
              <ChevronDown size={18} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Error banner */}
        <AnimatePresence>
          {assistantError && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mx-auto w-full max-w-3xl px-4 md:px-6"
            >
              <div className="mb-3 flex items-center gap-2 rounded-xl border border-red-500/15 bg-red-500/[0.06] px-4 py-2.5 text-xs text-red-600 dark:text-red-300/80">
                <div className="h-1.5 w-1.5 rounded-full bg-red-400" />
                {assistantError}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input area */}
        <div className="relative z-10 border-t border-slate-200 dark:border-white/[0.06] bg-white/80 dark:bg-[#020617]/80 backdrop-blur-xl">
          <div className="mx-auto max-w-3xl px-4 py-4 md:px-6">
            <div className="flex items-end gap-3 rounded-2xl border border-slate-300 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] px-4 py-3 transition-colors focus-within:border-teal-500 dark:focus-within:border-white/[0.15] focus-within:bg-white dark:focus-within:bg-white/[0.04]">
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your career..."
                className="w-full resize-none bg-transparent text-sm leading-6 text-slate-900 dark:text-white outline-none placeholder:text-slate-500"
                style={{ maxHeight: "160px" }}
              />

              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || sending}
                className="group flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 text-[#020617] transition-all hover:shadow-lg hover:shadow-teal-400/20 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:shadow-none"
              >
                <Send
                  size={15}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </button>
            </div>

            <p className="mt-2 text-center text-[11px] text-slate-500 dark:text-slate-600">
              AI responses are generated and may not always be accurate.
              Verify important career decisions independently.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Chat Bubble ─── */
function ChatBubble({ role, content, isLatest }) {
  const isAssistant = role === "assistant";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`mb-6 flex gap-3 ${isAssistant ? "" : "flex-row-reverse"}`}
    >
      {/* Avatar */}
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
          isAssistant
            ? "bg-gradient-to-br from-teal-400/15 to-cyan-400/15 text-teal-600 dark:text-teal-300"
            : "bg-gradient-to-br from-indigo-400/15 to-purple-400/15 text-indigo-300"
        }`}
      >
        {isAssistant ? <Bot size={16} /> : <User size={16} />}
      </div>

      {/* Content */}
      <div className={`max-w-[85%] min-w-0 ${isAssistant ? "" : "text-right"}`}>
        <p
          className={`mb-1 text-[11px] font-medium uppercase tracking-[0.15em] ${
            isAssistant ? "text-teal-400/60" : "text-indigo-400/60"
          }`}
        >
          {isAssistant ? "CareerCraft AI" : "You"}
        </p>

        <div
          className={`rounded-2xl px-4 py-3 text-[13.5px] leading-7 ${
            isAssistant
              ? "rounded-tl-md border border-white/[0.06] bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400"
              : "rounded-tr-md bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-slate-900 dark:text-white"
          }`}
        >
          <FormattedContent content={content} />
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Formatted Content (basic markdown-like rendering) ─── */
function FormattedContent({ content }) {
  // Split into paragraphs
  const paragraphs = content.split("\n\n").filter(Boolean);

  if (paragraphs.length <= 1) {
    return <p className="whitespace-pre-wrap">{formatInline(content)}</p>;
  }

  return (
    <div className="space-y-3">
      {paragraphs.map((para, i) => {
        // Numbered list
        if (/^\d+[\.\)]\s/.test(para)) {
          const items = para
            .split(/\n/)
            .filter((l) => l.trim());
          return (
            <div key={i} className="space-y-2">
              {items.map((item, j) => (
                <div key={j} className="flex gap-2">
                  <span className="shrink-0 text-teal-400/50">
                    {item.match(/^\d+[\.\)]/)?.[0] || "·"}
                  </span>
                  <span>{formatInline(item.replace(/^\d+[\.\)]\s*/, ""))}</span>
                </div>
              ))}
            </div>
          );
        }

        // Bullet list
        if (/^[-*•]\s/.test(para)) {
          const items = para
            .split(/\n/)
            .filter((l) => l.trim());
          return (
            <div key={i} className="space-y-1.5">
              {items.map((item, j) => (
                <div key={j} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-teal-400/40" />
                  <span>{formatInline(item.replace(/^[-*•]\s*/, ""))}</span>
                </div>
              ))}
            </div>
          );
        }

        // Heading-like lines
        if (/^#+\s/.test(para)) {
          return (
            <p key={i} className="font-medium text-slate-900 dark:text-white">
              {formatInline(para.replace(/^#+\s*/, ""))}
            </p>
          );
        }

        return (
          <p key={i} className="whitespace-pre-wrap">
            {formatInline(para)}
          </p>
        );
      })}
    </div>
  );
}

function formatInline(text) {
  // Bold markers **text**
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <span key={i} className="font-medium text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </span>
      );
    }
    return part;
  });
}

/* ─── Typing Indicator ─── */
function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 flex gap-3"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400/15 to-cyan-400/15 text-teal-600 dark:text-teal-300">
        <Bot size={16} />
      </div>
      <div>
        <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.15em] text-teal-400/60">
          CareerCraft AI
        </p>
        <div className="inline-flex items-center gap-1 rounded-2xl rounded-tl-md border border-white/[0.06] bg-slate-50 dark:bg-white/[0.03] px-5 py-4">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{ y: [0, -6, 0] }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.15,
                ease: "easeInOut",
              }}
              className="h-2 w-2 rounded-full bg-teal-400/40"
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default Assistant;
