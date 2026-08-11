"use client";

import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";

export default function Hero() {
  const router = useRouter();

  const scrollToFeatured = () => {
    const element = document.getElementById("featured");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#050505]">
      {/* Subtle vignette overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.6) 100%)"
      }} />

      {/* Ambient glow behind logo */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] opacity-[0.03] pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, #FFFFFF 0%, transparent 70%)",
        }}
      />

      {/* Main heading */}
      <motion.h1
        initial={{ scale: 1.15, opacity: 0, filter: "blur(8px)" }}
        animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        className="text-white font-light leading-[0.9] tracking-[-0.03em] select-none text-center"
        style={{
          fontSize: "clamp(4rem, 18vw, 14rem)",
          background: "linear-gradient(135deg, #FFFFFF 30%, rgba(255,255,255,0.5) 50%, #FFFFFF 70%)",
          backgroundSize: "200% 200%",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          animation: "metallicShimmer 8s ease-in-out infinite",
          textShadow: "0 0 80px rgba(255,255,255,0.03)",
        }}
      >
        NOUNRICH
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.6 }}
        className="text-[#9A9A9A] font-light tracking-[0.2em] uppercase text-xs md:text-sm mt-6"
      >
        A universe of premium tools.
      </motion.p>

      {/* Explore button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        onClick={() => router.push("/tools")}
        className="mt-8 px-8 py-3 text-xs tracking-[0.2em] uppercase border border-[rgba(255,255,255,0.15)] text-white hover:bg-white hover:text-[#050505] transition-all duration-300"
      >
        Explore Tools
      </motion.button>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.5 }}
        className="absolute bottom-10 flex flex-col items-center gap-2 cursor-pointer"
        onClick={scrollToFeatured}
      >
        <span className="text-[#9A9A9A] text-[10px] tracking-[0.2em] uppercase">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="w-4 h-4 text-[#9A9A9A]" />
        </motion.div>
      </motion.div>
    </section>
  );
}