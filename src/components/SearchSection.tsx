"use client";

import { motion } from "framer-motion";
import { Search, ArrowRight } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const placeholders = [
  "Search tools…",
  "Ask AI…",
  "Find alternatives…",
  "Compare anything…",
  "Generate ideas…",
];

export default function SearchSection() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const current = placeholders[index];
    let timeout: ReturnType<typeof setTimeout>;

    if (!inputValue && !deleting && text.length < current.length) {
      timeout = setTimeout(() => setText(current.slice(0, text.length + 1)), 60);
    } else if (!inputValue && !deleting && text.length === current.length) {
      timeout = setTimeout(() => setDeleting(true), 2000);
    } else if (!inputValue && deleting && text.length > 0) {
      timeout = setTimeout(() => setText(current.slice(0, text.length - 1)), 30);
    } else if (!inputValue && deleting && text.length === 0) {
      timeout = setTimeout(() => {
        setDeleting(false);
        setIndex((i) => (i + 1) % placeholders.length);
      }, 60);
    }

    return () => clearTimeout(timeout);
  }, [text, deleting, index, inputValue]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      router.push(`/search?q=${encodeURIComponent(inputValue)}`);
    }
  };

  const revealVariants = {
    hidden: { y: 60, opacity: 0 },
    visible: (i: number) => ({
      y: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.15 * i },
    }),
  };

  return (
    <section className="py-28 md:py-40 bg-[#050505] border-t border-[rgba(255,255,255,0.04)]">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <div className="grid md:grid-cols-5 gap-12 md:gap-20 items-end mb-16">
          <motion.h2
            custom={0}
            variants={revealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="md:col-span-3 text-4xl md:text-5xl lg:text-6xl font-light leading-[1.1] tracking-[-0.02em] text-white"
          >
            Everything you need,<br />
            in one intelligent place.
          </motion.h2>

          <motion.p
            custom={1}
            variants={revealVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="md:col-span-2 text-[#9A9A9A] text-sm md:text-base leading-relaxed font-light"
          >
            A curated ecosystem of premium tools designed for the modern
            creator. From AI-powered discovery to utility essentials —
            everything lives here.
          </motion.p>
        </div>

        {/* AI Search Bar */}
        <motion.div
          custom={2}
          variants={revealVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="group relative w-full max-w-3xl"
        >
          <form onSubmit={handleSubmit} className="flex items-center gap-3 px-5 py-4 md:px-6 md:py-5 rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[#0D0D0D] transition-all duration-500 group-focus-within:border-[rgba(255,255,255,0.2)] group-focus-within:shadow-[0_0_30px_rgba(255,255,255,0.03)]">
            <Search className="w-5 h-5 text-[#9A9A9A] flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onFocus={() => setText("")}
              onBlur={() => !inputValue && setText(placeholders[index])}
              placeholder=""
              className="flex-1 bg-transparent text-sm md:text-base text-white placeholder-transparent focus:outline-none font-light tracking-wide"
            />
            {!inputValue && (
              <span className="absolute left-14 md:left-16 top-1/2 -translate-y-1/2 text-sm md:text-base text-[#9A9A9A] font-light tracking-wide pointer-events-none">
                {text}
                <span className="animate-pulse ml-0.5 text-white/60">|</span>
              </span>
            )}
            <button
              type="submit"
              className="w-10 h-10 rounded-full border border-[rgba(255,255,255,0.1)] flex items-center justify-center hover:bg-white hover:text-[#050505] transition-all duration-300 flex-shrink-0"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}