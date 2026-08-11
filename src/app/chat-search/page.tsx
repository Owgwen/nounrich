"use client";

// ============================================================================
// Chat Search — Dedicated full-page search across all AI Chat conversations.
// Real-time with 300ms debounce, keyword highlighting, keyboard navigation.
// ============================================================================

import { motion } from "framer-motion";
import { ArrowLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import ChatSearch from "@/components/ChatSearch";

export default function ChatSearchPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#050505] pt-20 pb-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="max-w-[800px] mx-auto px-6 lg:px-12 pt-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-[#9A9A9A] hover:text-white transition-colors mb-8 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl border border-[rgba(255,255,255,0.1)] bg-[#0D0D0D] flex items-center justify-center">
              <Search className="w-6 h-6 text-white/70" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-light text-white tracking-tight">
                Chat Search
              </h1>
              <p className="text-[#9A9A9A] text-sm font-light mt-1">
                Search across every AI Chat conversation
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Search */}
      <ChatSearch fullPage autoFocus />
    </div>
  );
}
