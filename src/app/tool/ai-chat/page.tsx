"use client";

// ============================================================================
// NOUNRICH AI Chat — Full conversational interface with history, CRUD,
// search, and Prompt Library integration. Press Ctrl+Shift+P to open
// the prompt library and insert prompts with variable support.
// ============================================================================

import { useState, useCallback, useEffect, useRef, Suspense, startTransition } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Plus,
  Trash2,
  MessageSquare,
  Menu,
  X,
  Search,
  User,
  Sparkles,
  Bookmark,
} from "lucide-react";
import Link from "next/link";
import {
  getConversations,
  getConversation,
  createConversation,
  deleteConversation,
  addMessage,
  type Conversation,
  // type Message,
} from "@/lib/chat-store";
import PromptLibrary from "@/components/PromptLibrary";

// ── Mock AI response (client-side only, no API calls) ────────────────────

const MOCK_RESPONSES: Record<string, string> = {
  hello:
    "Hello! I'm Nounrich AI. How can I help you today?",
  default:
    "That's an interesting question. As Nounrich AI, I can help you explore tools, optimize prompts, and find resources. Could you tell me more about what you're looking for?",
};

function generateResponse(userMessage: string): string {
  const lower = userMessage.toLowerCase();
  for (const [key, response] of Object.entries(MOCK_RESPONSES)) {
    if (lower.includes(key)) return response;
  }
  return MOCK_RESPONSES.default;
}

// ── Main Component ───────────────────────────────────────────────────────

export default function AIChatPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050505] pt-20 flex items-center justify-center"><p className="text-sm text-[#4a4a4a]">Loading...</p></div>}>
      <ConversationView />
    </Suspense>
  );
}

function ConversationView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const activeMsgRef = useRef<HTMLDivElement>(null);

  const [conversations, setConversations] = useState<Conversation[]>(() => getConversations());
  const [activeId, setActiveId] = useState<string | null>(() => {
    const convFromUrl = searchParams.get("conv");
    if (convFromUrl) return convFromUrl;
    const convs = getConversations();
    if (convs.length > 0) return convs[0].id;
    const fresh = createConversation();
    return fresh.id;
  });
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [promptLibraryOpen, setPromptLibraryOpen] = useState(false);
  const [scrollToMsgId, setScrollToMsgId] = useState<string | null>(null);

  // ── Load conversations ────────────────────────────────────────────────

  const refreshList = useCallback(() => {
    const convs = getConversations();
    setConversations(convs);
  }, []);

  // Handle #msg-xxx from search navigation
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#msg-")) {
      const msgId = hash.replace("#msg-", "");
      startTransition(() => {
        setScrollToMsgId(msgId);
      });
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  // Scroll to target message after load
  useEffect(() => {
    if (scrollToMsgId && activeMsgRef.current) {
      activeMsgRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      activeMsgRef.current.classList.add("ring-1", "ring-[rgba(255,255,255,0.2)]");
      setTimeout(() => {
        activeMsgRef.current?.classList.remove("ring-1", "ring-[rgba(255,255,255,0.2)]");
      }, 2000);
      setScrollToMsgId(null);
    }
  }, [scrollToMsgId, conversations]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (!scrollToMsgId) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeId, conversations, scrollToMsgId]);

  // ── Keyboard shortcut: Cmd+Shift+P ──────────────────────────────────

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "p") {
        e.preventDefault();
        setPromptLibraryOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // ── Actions ───────────────────────────────────────────────────────────

  const activeConv = activeId ? getConversation(activeId) : null;

  const handleNewChat = useCallback(() => {
    const fresh = createConversation();
    setActiveId(fresh.id);
    refreshList();
    setSidebarOpen(false);
    inputRef.current?.focus();
  }, [refreshList]);

  const handleSelectConv = useCallback(
    (id: string) => {
      setActiveId(id);
      setSidebarOpen(false);
      router.replace(`/tool/ai-chat?conv=${id}`, { scroll: false });
    },
    [router],
  );

  const handleDeleteConv = useCallback(
    (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      deleteConversation(id);
      refreshList();
      if (activeId === id) {
        const remaining = getConversations();
        if (remaining.length > 0) {
          setActiveId(remaining[0].id);
        } else {
          const fresh = createConversation();
          setActiveId(fresh.id);
          refreshList();
        }
      }
    },
    [activeId, refreshList],
  );

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || !activeId || isSending) return;

    setIsSending(true);
    setInput("");

    addMessage(activeId, "user", text);
    refreshList();
    setActiveId(activeId);

    setTimeout(() => {
      const response = generateResponse(text);
      addMessage(activeId, "assistant", response);
      refreshList();
      setActiveId(activeId);
      setIsSending(false);
    }, 400 + Math.random() * 600);
  }, [input, activeId, isSending, refreshList]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  // ── Prompt Library integration ───────────────────────────────────────

  const handleInsertPrompt = useCallback(
    (content: string) => {
      setInput(content);
      setPromptLibraryOpen(false);
      // Focus and position cursor at end
      requestAnimationFrame(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          const len = content.length;
          inputRef.current.setSelectionRange(len, len);
          // Trigger auto-resize
          inputRef.current.style.height = "auto";
          inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 160) + "px";
        }
      });
    },
    [],
  );

  // ── Render ────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#050505] pt-20 pb-0 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 lg:px-12 py-3 border-b border-[rgba(255,255,255,0.06)]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[#9A9A9A] hover:text-white hover:bg-[rgba(255,255,255,0.06)] transition-all"
            aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <h1 className="text-sm font-light text-white tracking-wide">AI Chat</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setPromptLibraryOpen(!promptLibraryOpen)}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs transition-all rounded-lg ${
              promptLibraryOpen
                ? "text-white bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.15)]"
                : "text-[#9A9A9A] hover:text-white border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.2)]"
            }`}
            title="Prompt Library (Ctrl+Shift+P)"
          >
            <Bookmark className="w-3.5 h-3.5" />
            Prompts
          </button>
          <Link
            href="/chat-search"
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-[#9A9A9A] hover:text-white border border-[rgba(255,255,255,0.08)] rounded-lg hover:border-[rgba(255,255,255,0.2)] transition-all"
          >
            <Search className="w-3.5 h-3.5" />
            Search
          </Link>
          <button
            onClick={handleNewChat}
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-white bg-white/10 rounded-lg hover:bg-white/20 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            New Chat
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Conversations sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="border-r border-[rgba(255,255,255,0.06)] overflow-hidden flex-shrink-0"
            >
              <div className="w-[280px] h-full overflow-y-auto p-3 space-y-1">
                {conversations.length === 0 && (
                  <p className="text-xs text-[#4a4a4a] text-center py-8">
                    No conversations yet
                  </p>
                )}
                {conversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => handleSelectConv(conv.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-2 group transition-all ${
                      activeId === conv.id
                        ? "bg-[rgba(255,255,255,0.06)] text-white"
                        : "text-[#9A9A9A] hover:bg-[rgba(255,255,255,0.03)] hover:text-white"
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 flex-shrink-0 opacity-50" />
                    <span className="text-xs truncate flex-1">{conv.title}</span>
                    <button
                      onClick={(e) => handleDeleteConv(e, conv.id)}
                      className="opacity-0 group-hover:opacity-100 text-[#4a4a4a] hover:text-red-400 transition-all flex-shrink-0"
                      aria-label="Delete conversation"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </button>
                ))}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Prompt Library drawer */}
        <AnimatePresence>
          {promptLibraryOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="border-r border-[rgba(255,255,255,0.06)] overflow-hidden flex-shrink-0"
            >
              <div className="w-[360px] h-full overflow-hidden flex flex-col">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(255,255,255,0.06)]">
                  <div className="flex items-center gap-2">
                    <Bookmark className="w-4 h-4 text-[#9A9A9A]" />
                    <span className="text-xs text-white font-light">Prompt Library</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Link
                      href="/prompts"
                      className="text-[10px] text-[#4a4a4a] hover:text-white transition-colors px-2 py-1 rounded"
                    >
                      Open Full
                    </Link>
                    <button
                      onClick={() => setPromptLibraryOpen(false)}
                      className="w-6 h-6 flex items-center justify-center rounded text-[#4a4a4a] hover:text-white hover:bg-[rgba(255,255,255,0.06)] transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-hidden">
                  <PromptLibrary
                    onInsert={handleInsertPrompt}
                    compact
                    searchPlaceholder="Search prompts…"
                  />
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main chat area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 lg:px-12 py-6">
            {!activeConv ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <MessageSquare className="w-12 h-12 text-[rgba(255,255,255,0.06)] mx-auto mb-4" />
                  <p className="text-sm text-[#4a4a4a]">Select or create a conversation</p>
                </div>
              </div>
            ) : activeConv.messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Sparkles className="w-12 h-12 text-[rgba(255,255,255,0.06)] mx-auto mb-4" />
                  <p className="text-sm text-[#4a4a4a]">Start a conversation</p>
                  <p className="text-xs text-[#4a4a4a] mt-1">
                    Type a message below or insert a prompt (Ctrl+Shift+P)
                  </p>
                </div>
              </div>
            ) : (
              <div className="max-w-[800px] mx-auto space-y-6">
                {activeConv.messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    ref={msg.id === scrollToMsgId ? activeMsgRef : undefined}
                    data-message-id={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex gap-3 ${
                      msg.role === "assistant" ? "" : "flex-row-reverse"
                    }`}
                  >
                    <div
                      className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${
                        msg.role === "assistant"
                          ? "bg-[rgba(255,255,255,0.06)]"
                          : "bg-[rgba(255,255,255,0.03)]"
                      }`}
                    >
                      {msg.role === "assistant" ? (
                        <MessageSquare className="w-3.5 h-3.5 text-[#9A9A9A]" />
                      ) : (
                        <User className="w-3.5 h-3.5 text-[#9A9A9A]" />
                      )}
                    </div>
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-3 ${
                        msg.role === "assistant"
                          ? "bg-[#0D0D0D] border border-[rgba(255,255,255,0.06)]"
                          : "bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.08)]"
                      }`}
                    >
                      <p className="text-sm text-white leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </p>
                      <p className="text-[10px] text-[#4a4a4a] mt-1.5">
                        {msg.role === "assistant" ? "Assistant" : "You"} &middot;{" "}
                        {formatTime(msg.createdAt)}
                      </p>
                    </div>
                  </motion.div>
                ))}
                {isSending && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3"
                  >
                    <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[rgba(255,255,255,0.06)] flex items-center justify-center">
                      <MessageSquare className="w-3.5 h-3.5 text-[#9A9A9A]" />
                    </div>
                    <div className="bg-[#0D0D0D] border border-[rgba(255,255,255,0.06)] rounded-2xl px-4 py-3">
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-[#4a4a4a] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                        <span className="w-1.5 h-1.5 bg-[#4a4a4a] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                        <span className="w-1.5 h-1.5 bg-[#4a4a4a] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-[rgba(255,255,255,0.06)] px-6 lg:px-12 py-4">
            <div className="max-w-[800px] mx-auto">
              <div className="relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={activeId ? "Type a message… (Ctrl+Shift+P for prompts)" : "Create a conversation to start chatting"}
                  disabled={!activeId || isSending}
                  rows={1}
                  className="w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.08)] rounded-xl pl-4 pr-12 py-3 text-sm text-white placeholder:text-[#4a4a4a] focus:outline-none focus:border-[rgba(255,255,255,0.2)] transition-colors resize-none disabled:opacity-50"
                  style={{ minHeight: 44 }}
                  onInput={(e) => {
                    const el = e.currentTarget;
                    el.style.height = "auto";
                    el.style.height = Math.min(el.scrollHeight, 160) + "px";
                  }}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || !activeId || isSending}
                  className="absolute right-2 bottom-2 w-8 h-8 flex items-center justify-center rounded-lg bg-white text-[#050505] hover:bg-[rgba(255,255,255,0.9)] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[10px] text-[#4a4a4a] mt-2 text-center">
                Enter to send &middot; Shift+Enter new line &middot; Ctrl+Shift+P prompts
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
