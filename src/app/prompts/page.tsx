"use client";

// ============================================================================
// Prompts Page — Dedicated full-screen prompt library.
// ============================================================================

import { ArrowLeft, Bookmark } from "lucide-react";
import { useRouter } from "next/navigation";
import PromptLibrary from "@/components/PromptLibrary";

export default function PromptsPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#050505] pt-20 pb-0 flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 lg:px-12 py-3 border-b border-[rgba(255,255,255,0.06)]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-[#9A9A9A] hover:text-white hover:bg-[rgba(255,255,255,0.06)] transition-all"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#9A9A9A]" />
            <h1 className="text-sm font-light text-white tracking-wide">Prompt Library</h1>
          </div>
        </div>

        <p className="text-[10px] text-[#4a4a4a]">
          Ctrl+Shift+P to open from chat
        </p>
      </div>

      {/* Library */}
      <div className="flex-1 overflow-hidden">
        <PromptLibrary showRecent={false} />
      </div>
    </div>
  );
}
