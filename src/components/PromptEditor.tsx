"use client";

// ============================================================================
// PromptEditor — Lightweight editor for prompt content. Features:
//  - Syntax-highlighted variable preview ({{variable}} in gold/amber)
//  - Auto-complete popup for known variable names
//  - Character count
//  - Markdown preview toggle
// ============================================================================

import { useState, useCallback, useRef, useMemo, useEffect } from "react";
import { Code, Eye, Plus } from "lucide-react";
import { tokenizeContent, extractVariables } from "@/lib/prompt-store";

const SUGGESTED_VARIABLES = [
  "name",
  "company",
  "topic",
  "language",
  "industry",
  "audience",
  "product",
  "goal",
  "tone",
  "format",
  "context",
  "constraints",
];

const MAX_CHARS = 4000;

interface PromptEditorProps {
  content: string;
  onChange: (content: string) => void;
  /** If true, always show preview (read-only mode) */
  preview?: boolean;
  /** Only show the highlighted content without edit controls */
  readOnly?: boolean;
  /** Placeholder text */
  placeholder?: string;
}

export default function PromptEditor({
  content,
  onChange,
  preview = false,
  readOnly = false,
  placeholder = "Write your prompt here…",
}: PromptEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showPreview, setShowPreview] = useState(preview);
  const [showAutoComplete, setShowAutoComplete] = useState(false);
  const [autocompleteIndex, setAutocompleteIndex] = useState(0);

  // Extract existing variables from content
  const existingVars = useMemo(() => extractVariables(content), [content]);

  // Available auto-complete suggestions (vars not yet used + suggested)
  const suggestions = useMemo(() => {
    const used = new Set(existingVars);
    const all = [...new Set([...existingVars, ...SUGGESTED_VARIABLES])];
    return all
      .filter((v) => !used.has(v))
      .map((v) => ({ name: v, label: v }));
  }, [existingVars]);

  const charCount = content.length;
  const isOverLimit = charCount > MAX_CHARS;

  // Handle text changes with auto-complete trigger
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const val = e.target.value;
      onChange(val);

      // Show auto-complete when typing "{{" and not closed
      const beforeCursor = val.slice(0, e.target.selectionStart ?? val.length);
      const lastOpen = beforeCursor.lastIndexOf("{{");
      const lastClose = beforeCursor.lastIndexOf("}}");
      if (lastOpen > lastClose && lastOpen >= 0) {
        setShowAutoComplete(true);
        setAutocompleteIndex(0);
      } else {
        setShowAutoComplete(false);
      }
    },
    [onChange],
  );

  // Insert a variable at cursor position
  const insertVariable = useCallback(
    (varName: string) => {
      if (!textareaRef.current) return;
      const pos = textareaRef.current.selectionStart;
      const before = content.slice(0, pos);
      const after = content.slice(pos);

      // Remove the incomplete "{{" if user was typing it
      const trimmed = before.endsWith("{{") ? before.slice(0, -2) : before;

      const varText = `{{${varName}}}`;
      const newContent = trimmed + varText + after;
      onChange(newContent);
      setShowAutoComplete(false);

      // Restore cursor position after the inserted variable
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          const newPos = trimmed.length + varText.length;
          textareaRef.current.setSelectionRange(newPos, newPos);
          textareaRef.current.focus();
        }
      });
    },
    [content, onChange],
  );

  // Auto-complete keyboard handler
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!showAutoComplete) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setAutocompleteIndex((i) => Math.min(i + 1, suggestions.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setAutocompleteIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" || e.key === "Tab") {
        if (suggestions[autocompleteIndex]) {
          e.preventDefault();
          insertVariable(suggestions[autocompleteIndex].name);
        }
      } else if (e.key === "Escape") {
        setShowAutoComplete(false);
      }
    },
    [showAutoComplete, suggestions, autocompleteIndex, insertVariable],
  );

  // Tokenize for syntax-highlighted preview
  const tokens = useMemo(() => tokenizeContent(content), [content]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 320) + "px";
    }
  }, [content]);

  if (readOnly) {
    return (
      <div className="text-sm text-white/80 leading-relaxed whitespace-pre-wrap">
        {tokens.map((t, i) =>
          t.type === "variable" ? (
            <code
              key={i}
              className="bg-[rgba(245,158,11,0.1)] text-amber-300 rounded px-1 font-mono text-xs"
            >
              {t.value}
            </code>
          ) : (
            <span key={i}>{t.value}</span>
          ),
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all ${
              showPreview
                ? "bg-[rgba(255,255,255,0.08)] text-white"
                : "text-[#9A9A9A] hover:text-white"
            }`}
          >
            {showPreview ? (
              <Code className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            {showPreview ? "Source" : "Preview"}
          </button>
          <span className="text-[10px] text-[#4a4a4a]">
            Markdown supported
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`text-[10px] ${
              isOverLimit ? "text-red-400" : "text-[#4a4a4a]"
            }`}
          >
            {charCount}/{MAX_CHARS}
          </span>
        </div>
      </div>

      {/* Editor / Preview */}
      <div className="relative">
        {showPreview ? (
          <div className="min-h-[120px] bg-[#0D0D0D] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">
            {tokens.map((t, i) =>
              t.type === "variable" ? (
                <code
                  key={i}
                  className="bg-[rgba(245,158,11,0.12)] text-amber-300 rounded px-1 font-mono text-xs"
                >
                  {t.value}
                </code>
              ) : (
                <span key={i}>{t.value}</span>
              ),
            )}
            {!content && (
              <span className="text-[#4a4a4a]">{placeholder}</span>
            )}
          </div>
        ) : (
          <div className="relative">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                // Check if we should show auto-complete
                if (textareaRef.current) {
                  const beforeCursor = content.slice(
                    0,
                    textareaRef.current.selectionStart,
                  );
                  const lastOpen = beforeCursor.lastIndexOf("{{");
                  const lastClose = beforeCursor.lastIndexOf("}}");
                  if (lastOpen > lastClose && lastOpen >= 0) {
                    setShowAutoComplete(true);
                  }
                }
              }}
              placeholder={placeholder}
              maxLength={MAX_CHARS + 500} // soft limit
              className={`w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#4a4a4a] focus:outline-none focus:border-[rgba(255,255,255,0.2)] transition-colors resize-none min-h-[120px] ${
                isOverLimit ? "border-red-500/30 focus:border-red-500/50" : ""
              }`}
              spellCheck={false}
            />

            {/* Auto-complete popup */}
            {showAutoComplete && suggestions.length > 0 && (
              <div className="absolute left-0 bottom-full mb-1 w-56 bg-[#1a1a1a] border border-[rgba(255,255,255,0.1)] rounded-lg shadow-2xl overflow-hidden z-50">
                <div className="px-3 py-2 text-[10px] text-[#4a4a4a] uppercase tracking-wider border-b border-[rgba(255,255,255,0.06)]">
                  Variables
                </div>
                <div className="max-h-40 overflow-y-auto py-1">
                  {suggestions.map((s, i) => (
                    <button
                      key={s.name}
                      onClick={() => insertVariable(s.name)}
                      onMouseEnter={() => setAutocompleteIndex(i)}
                      className={`w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 transition-colors ${
                        i === autocompleteIndex
                          ? "bg-[rgba(255,255,255,0.06)] text-white"
                          : "text-[#9A9A9A] hover:text-white"
                      }`}
                    >
                      <Plus className="w-3 h-3 text-amber-400/70" />
                      <code className="font-mono text-amber-300/80">
                        {`{{${s.name}}}`}
                      </code>
                    </button>
                  ))}
                </div>
                <div className="px-3 py-1.5 text-[10px] text-[#4a4a4a] border-t border-[rgba(255,255,255,0.06)]">
                  Tab or Enter to insert
                </div>
              </div>
            )}
          </div>
        )}

        {/* Variable legend */}
        {existingVars.length > 0 && !showPreview && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {existingVars.map((v) => (
              <span
                key={v}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[rgba(245,158,11,0.08)] border border-[rgba(245,158,11,0.15)] text-amber-300/80 text-[10px] font-mono"
              >
                {`{{${v}}}`}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
