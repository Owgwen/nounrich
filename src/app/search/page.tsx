"use client";

import { motion } from "framer-motion";
import { Search, ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [filter, setFilter] = useState(query);

  const tools = [
    { name: "Prompt Optimizer", href: "/tools/prompt-optimizer", category: "AI" },
    { name: "AI Chat", href: "/tool/ai-chat", category: "AI" },
    { name: "Fashion Discovery", href: "/category/fashion", category: "Fashion" },
    { name: "Marketplace Compare", href: "/tool/marketplace-compare", category: "Marketplace" },
    { name: "Link Generator", href: "/tool/link-generator", category: "Utilities" },
  ];

  const filtered = tools.filter((t) =>
    t.name.toLowerCase().includes(filter.toLowerCase()) ||
    t.category.toLowerCase().includes(filter.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filter.trim()) {
      router.push(`/search?q=${encodeURIComponent(filter)}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] pt-20 pb-12">
      <div className="max-w-[800px] mx-auto px-6 lg:px-12">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.back()}
          className="flex items-center gap-2 text-[#9A9A9A] hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm tracking-wide">Back</span>
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-light text-white mb-6">
            Search Results
          </h1>

          <form onSubmit={handleSubmit} className="relative mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9A9A9A]" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search tools..."
              className="w-full pl-12 pr-4 py-4 bg-[#0D0D0D] border border-[rgba(255,255,255,0.08)] rounded-xl text-white placeholder:text-[#4a4a4a] focus:outline-none focus:border-[rgba(255,255,255,0.2)] transition-colors"
              autoFocus
            />
          </form>

          {query && (
            <p className="text-[#9A9A9A] text-sm mb-6">
              Showing results for &quot;<span className="text-white">{query}</span>&quot;
            </p>
          )}
        </motion.div>

        <div className="space-y-3">
          {filtered.length > 0 ? (
            filtered.map((tool, i) => (
              <motion.a
                key={tool.name}
                href={tool.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="block p-4 rounded-lg border border-[rgba(255,255,255,0.06)] bg-[#0D0D0D] hover:border-[rgba(255,255,255,0.15)] transition-colors group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-light">{tool.name}</h3>
                    <p className="text-[#9A9A9A] text-sm">{tool.category}</p>
                  </div>
                  <ArrowLeft className="w-4 h-4 text-[#9A9A9A] rotate-180 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.a>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <p className="text-[#9A9A9A]">No tools found matching your search.</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}