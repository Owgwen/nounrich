"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Grid3X3 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ToolsPage() {
  const router = useRouter();

  const tools = [
    {
      title: "Prompt Optimizer",
      description: "Transform your prompts into highly effective instructions.",
      href: "/tools/prompt-optimizer",
      status: "live",
    },
    {
      title: "AI Chat",
      description: "Conversational intelligence, beautifully simple.",
      href: "/tool/ai-chat",
      status: "live",
    },
    {
      title: "Prompt Library",
      description: "Save, organize, and reuse prompts with variable support.",
      href: "/prompts",
      status: "live",
    },
    {
      title: "Marketplace Compare",
      description: "Side-by-side pricing across every platform.",
      href: "/tool/marketplace-compare",
      status: "soon",
    },
    {
      title: "Link Generator",
      description: "Smart links, deep integrations, one click.",
      href: "/tool/link-generator",
      status: "soon",
    },
  ];

  return (
    <div className="min-h-screen bg-[#050505] pt-20 pb-12">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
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
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-12"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl border border-[rgba(255,255,255,0.1)] bg-[#0D0D0D] flex items-center justify-center">
              <Grid3X3 className="w-6 h-6 text-white/70" />
            </div>
            <h1 className="text-4xl md:text-5xl font-light text-white">
              All Tools
            </h1>
          </div>
          <p className="text-[#9A9A9A] text-lg font-light max-w-2xl">
            A curated collection of premium tools for the modern creator.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {tools.map((tool, i) => (
            <motion.div
              key={tool.title}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 * i }}
              onClick={() => tool.status === "live" && router.push(tool.href)}
              className={`rounded-2xl border p-6 md:p-8 cursor-pointer transition-all duration-300 ${
                tool.status === "live"
                  ? "border-[rgba(255,255,255,0.08)] bg-[#0D0D0D] hover:border-[rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.02)]"
                  : "border-[rgba(255,255,255,0.04)] bg-[#0a0a0a] opacity-60"
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl font-light text-white">{tool.title}</h3>
                {tool.status === "live" ? (
                  <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-xs tracking-wide">
                    Live
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-400 text-xs tracking-wide">
                    Soon
                  </span>
                )}
              </div>
              <p className="text-[#9A9A9A] text-sm font-light">{tool.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}