"use client";

// ============================================================================
// ChatSearch — Global chat search with 300ms debounce, pagination, and
// keyboard navigation. Clicking a result navigates to the target conversation
// and scrolls to the matched message.
// ============================================================================

import { useState, useCallback, useRef, useEffect } from "react";
import { Search, X, MessageSquare, User, ChevronDown, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Highlight from "./Highlight";
import {
  searchMessages,
  type SearchResult,
  type SearchResponse,
} from "@/lib/chat-store";

const DEBOUNCE_MS = 300;
const PAGE_SIZE = 20;

interface ChatSearchProps {
  /** When true, this is the full-page dedicated search (wider, larger). */
  fullPage?: boolean;
  /** Optional class name overrides */
  className?: string;
  /** Auto-focus the input on mount */
  autoFocus?: boolean;
}

export default function ChatSearch({
  fullPage = false,
  className = "",
  autoFocus = false,
}: ChatSearchProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // ── Search logic ───────────────────────────────────────────────────────

  const doSearch = useCallback(
    (q: string, off: number, append: boolean) => {
      if (!q.trim()) {
        setResults([]);
        setTotal(0);
        setHasMore(false);
        setSearched(false);
        return;
      }

      setLoading(true);
      // Yield to React's render cycle so the loader appears immediately
      requestAnimationFrame(() => {
        const res: SearchResponse = searchMessages({
          query: q,
          offset: off,
          limit: PAGE_SIZE,
        });

        setResults((prev) => (append ? [...prev, ...res.results] : res.results));
        setTotal(res.total);
        setHasMore(res.hasMore);
        setOffset(off + res.results.length);
        setSearched(true);
        setLoading(false);
      });
    },
    [],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setQuery(val);

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        doSearch(val, 0, false);
      }, DEBOUNCE_MS);
    },
    [doSearch],
  );

  const handleClear = useCallback(() => {
    setQuery("");
    setResults([]);
    setTotal(0);
    setHasMore(false);
    setSearched(false);
    setFocusedIndex(-1);
    inputRef.current?.focus();
  }, []);

  const loadMore = useCallback(() => {
    if (!hasMore || loading) return;
    doSearch(query, offset, true);
  }, [hasMore, loading, query, offset, doSearch]);

  // ── Navigation ─────────────────────────────────────────────────────────

  const navigateToResult = useCallback(
    (result: SearchResult) => {
      // Navigate to the conversation, passing the message ID as a hash
      router.push(`/tool/ai-chat?conv=${result.conversationId}#msg-${result.messageId}`);
    },
    [router],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!results.length) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setFocusedIndex((prev) => Math.min(prev + 1, results.length - 1));
          break;
        case "ArrowUp":
          e.preventDefault();
          setFocusedIndex((prev) => Math.max(prev - 1, 0));
          break;
        case "Enter":
          e.preventDefault();
          if (focusedIndex >= 0 && focusedIndex < results.length) {
            navigateToResult(results[focusedIndex]);
          }
          break;
        case "Escape":
          inputRef.current?.blur();
          break;
      }
    },
    [results, focusedIndex, navigateToResult],
  );

  // Scroll focused item into view
  useEffect(() => {
    if (focusedIndex >= 0 && listRef.current) {
      const items = listRef.current.querySelectorAll<HTMLElement>("[data-result-index]");
      items[focusedIndex]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [focusedIndex]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // ── Auto focus ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  // ── Render ─────────────────────────────────────────────────────────────

  const wrapperClass = fullPage
    ? "max-w-[800px] mx-auto px-6 lg:px-12 pt-8"
    : "w-full " + className;

  return (
    <div className={wrapperClass}>
      {/* Search Input */}
      <div className="relative">
        <Search
          className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${
            loading ? "text-[#9A9A9A]" : "text-[#4a4a4a]"
          }`}
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Search across all conversations…"
          className={`w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.08)] rounded-xl pl-12 pr-10
            text-white placeholder:text-[#4a4a4a] focus:outline-none focus:border-[rgba(255,255,255,0.2)]
            transition-colors ${
              fullPage
                ? "h-14 text-lg"
                : "h-10 text-sm"
            }`}
          aria-label="Search conversations"
        />
        {loading && (
          <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9A9A9A] animate-spin" />
        )}
        {!loading && query && (
          <button
            onClick={handleClear}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4a4a4a] hover:text-white transition-colors"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Results */}
      <AnimatePresence mode="wait">
        {searched && query.trim() && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mt-4"
          >
            {/* Summary */}
            <p className="text-xs text-[#4a4a4a] mb-4">
              {total === 0
                ? "No results found"
                : `${total} result${total !== 1 ? "s" : ""} found`}
            </p>

            {/* Results list */}
            {results.length > 0 && (
              <div ref={listRef} className="space-y-2" role="listbox" aria-label="Search results">
                {results.map((result, i) => (
                  <motion.button
                    key={`${result.conversationId}-${result.messageId}`}
                    data-result-index={i}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.15, delay: i * 0.02 }}
                    onClick={() => navigateToResult(result)}
                    onMouseEnter={() => setFocusedIndex(i)}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-150 ${
                      focusedIndex === i
                        ? "bg-[rgba(255,255,255,0.04)] border-[rgba(255,255,255,0.15)]"
                        : "bg-[#0D0D0D] border-[rgba(255,255,255,0.06)] hover:bg-[rgba(255,255,255,0.02)] hover:border-[rgba(255,255,255,0.1)]"
                    }`}
                    role="option"
                    aria-selected={focusedIndex === i}
                  >
                    <div className="flex items-start gap-3">
                      {/* Role icon */}
                      <div
                        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                          result.role === "assistant"
                            ? "bg-[rgba(255,255,255,0.06)]"
                            : "bg-[rgba(255,255,255,0.03)]"
                        }`}
                      >
                        {result.role === "assistant" ? (
                          <MessageSquare className="w-4 h-4 text-[#9A9A9A]" />
                        ) : (
                          <User className="w-4 h-4 text-[#9A9A9A]" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* Title + timestamp */}
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm text-white font-medium truncate">
                            {result.conversationTitle}
                          </span>
                          <span className="text-[10px] text-[#4a4a4a] whitespace-nowrap flex-shrink-0">
                            {formatTimestamp(result.matchedAt)}
                          </span>
                        </div>

                        {/* Role label */}
                        <span className="text-[10px] uppercase tracking-wider text-[#4a4a4a] mb-1 block">
                          {result.role === "assistant" ? "Assistant" : "You"}
                        </span>

                        {/* Context excerpt with highlights */}
                        <p className="text-xs text-[#9A9A9A] leading-relaxed line-clamp-2">
                          <Highlight text={result.matchContext} query={query} />
                        </p>
                      </div>
                    </div>
                  </motion.button>
                ))}

                {/* Load more */}
                {hasMore && (
                  <div className="text-center pt-2">
                    <button
                      onClick={loadMore}
                      disabled={loading}
                      className="inline-flex items-center gap-2 text-xs text-[#9A9A9A] hover:text-white transition-colors px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.06)] disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Loading…
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3 h-3" />
                          Load more ({total - offset} remaining)
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {searched && query.trim() && total === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <Search className="w-12 h-12 text-[rgba(255,255,255,0.06)] mb-4" />
          <p className="text-sm text-[#4a4a4a]">No conversations match your search.</p>
        </motion.div>
      )}
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────

function formatTimestamp(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const dayMs = 86_400_000;

  if (diff < dayMs && date.getDate() === now.getDate()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  if (diff < 7 * dayMs) {
    return date.toLocaleDateString([], { weekday: "short" });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}
