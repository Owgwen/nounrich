"use client";

// ============================================================================
// Highlight — Wraps matched keywords in <mark> elements for visual emphasis.
// Optimised: avoids re-render loops with stable key derivation.
// ============================================================================

import { useMemo, type ReactNode } from "react";

interface HighlightProps {
  text: string;
  query: string;
  className?: string;
}

/**
 * Splits `text` into segments around every occurrence of each term in `query`.
 * Terms are matched case-insensitively but the original casing is preserved
 * in the output.
 *
 * Example:
 *   <Highlight text="This is a search result" query="search re" />
 *   → "This is a " <mark>search</mark> " " <mark>re</mark> "sult"
 */
export default function Highlight({ text, query, className = "" }: HighlightProps) {
  const parts = useMemo<ReactNode[]>(() => {
    if (!query.trim()) return [text];

    const terms = query
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .sort((a, b) => b.length - a.length); // longer first to avoid nesting

    if (terms.length === 0) return [text];

    // Build a combined regex: case-insensitive match for any term
    const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const pattern = new RegExp(`(${escaped.join("|")})`, "gi");

    const nodes: ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let key = 0;

    while ((match = pattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(text.slice(lastIndex, match.index));
      }
      nodes.push(
        <mark
          key={key++}
          className={`bg-[rgba(255,255,255,0.1)] text-white rounded-sm px-0.5 ${className}`}
        >
          {match[0]}
        </mark>,
      );
      lastIndex = pattern.lastIndex;
    }

    if (lastIndex < text.length) {
      nodes.push(text.slice(lastIndex));
    }

    return nodes.length > 0 ? nodes : [text];
  }, [text, query, className]);

  return <>{parts}</>;
}
