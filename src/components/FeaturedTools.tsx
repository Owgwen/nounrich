"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Sparkles, ShoppingCart, Link2 } from "lucide-react";
import { useRouter } from "next/navigation";

const featured = [
  {
    title: "Prompt Optimizer",
    desc: "AI-powered style curation that learns your taste.",
    icon: Sparkles,
    large: true,
    href: "/tools/prompt-optimizer",
    live: true,
  },
  {
    title: "AI Chat",
    desc: "Conversational intelligence, beautifully simple.",
    icon: Sparkles,
    large: false,
    href: "/tool/ai-chat",
    live: false,
  },
  {
    title: "Marketplace Compare",
    desc: "Side-by-side pricing across every platform.",
    icon: ShoppingCart,
    large: false,
    href: "/tool/marketplace-compare",
    live: false,
  },
  {
    title: "Link Generator",
    desc: "Smart links, deep integrations, one click.",
    icon: Link2,
    large: false,
    href: "/tool/link-generator",
    live: false,
  },
];

export default function FeaturedTools() {
  const router = useRouter();

  return (
    <section id="featured" className="py-28 md:py-36 bg-[#050505] border-t border-[rgba(255,255,255,0.04)]">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16"
        >
          <span className="text-[10px] md:text-xs tracking-[0.25em] uppercase text-[#9A9A9A]">
            Featured
          </span>
          <h2 className="text-3xl md:text-4xl font-light tracking-[-0.02em] text-white mt-3">
            Prime selections
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-5">
          {/* Large card — Prompt Optimizer */}
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ scale: 1.015 }}
            onClick={() => router.push(featured[0].href)}
            className="md:col-span-2 relative rounded-2xl border border-[rgba(255,255,255,0.06)] bg-[#0D0D0D] p-8 md:p-12 overflow-hidden group cursor-pointer transition-all duration-500 hover:border-[rgba(255,255,255,0.12)] hover:shadow-[0_0_50px_rgba(255,255,255,0.02)]"
            style={{ background: "linear-gradient(135deg, #0D0D0D 0%, #0A0A0A 100%)" }}
          >
            {/* Abstract artwork */}
            <div className="absolute top-0 right-0 w-[300px] h-[300px] opacity-[0.04] pointer-events-none">
              <svg viewBox="0 0 300 300" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="50" y="50" width="200" height="200" rx="20" stroke="white" strokeWidth="0.5" />
                <circle cx="150" cy="150" r="80" stroke="white" strokeWidth="0.3" />
                <line x1="50" y1="150" x2="250" y2="150" stroke="white" strokeWidth="0.3" />
                <line x1="150" y1="50" x2="150" y2="250" stroke="white" strokeWidth="0.3" />
              </svg>
            </div>

            <div className="relative z-10">
              <div className="w-12 h-12 rounded-xl border border-[rgba(255,255,255,0.1)] flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6 text-white/80" />
              </div>
              <h3 className="text-2xl md:text-3xl font-light text-white mb-3">
                Prompt Optimizer
              </h3>
              <p className="text-[#9A9A9A] text-sm md:text-base font-light max-w-md leading-relaxed">
                Transform your prompts into highly effective instructions with our local optimization engine.
              </p>
              <button className="mt-8 flex items-center gap-2 text-xs tracking-[0.15em] uppercase text-white/60 hover:text-white transition-colors duration-300 group/btn">
                Explore <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
              </button>
            </div>
          </motion.div>

          {/* Right column — 3 smaller cards */}
          <div className="flex flex-col gap-5">
            {featured.slice(1).map((tool, i) => {
              const Icon = tool.icon;
              return (
                <motion.div
                  key={tool.title}
                  custom={i}
                  initial={{ y: 50, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 * i }}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => router.push(tool.href)}
                  className={`relative flex-1 rounded-2xl border p-6 overflow-hidden cursor-pointer transition-all duration-500 ${
                    tool.live
                      ? "border-[rgba(255,255,255,0.06)] bg-[#0D0D0D] hover:border-[rgba(255,255,255,0.12)]"
                      : "border-[rgba(255,255,255,0.04)] bg-[#0a0a0a] opacity-70"
                  }`}
                  style={{ background: "linear-gradient(135deg, #0D0D0D 0%, #0A0A0A 100%)" }}
                >
                  <div className="w-8 h-8 rounded-lg border border-[rgba(255,255,255,0.08)] flex items-center justify-center mb-4">
                    <Icon className="w-4 h-4 text-white/70" />
                  </div>
                  <h3 className="text-base md:text-lg font-light text-white mb-1">
                    {tool.title}
                  </h3>
                  <p className="text-[#9A9A9A] text-sm font-light">
                    {tool.desc}
                  </p>
                  {!tool.live && (
                    <span className="absolute top-4 right-4 px-2 py-0.5 rounded text-[9px] tracking-wide uppercase bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                      Soon
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}