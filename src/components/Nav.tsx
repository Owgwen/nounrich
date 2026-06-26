"use client";

import { motion } from "framer-motion";
import { useEffect, useState, useRef } from "react";

const links = ["Explore", "Categories", "Tools", "AI", "About"];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScroll = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 80);
      setHidden(y > lastScroll.current && y > 200);
      lastScroll.current = y;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
        scrolled
          ? "bg-[#050505]/80 backdrop-blur-xl border-b border-[rgba(255,255,255,0.06)]"
          : ""
      } ${hidden ? "-translate-y-full" : "translate-y-0"}`}
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
        <span className="text-white font-light tracking-[0.15em] text-sm uppercase">
          NOUNRICH
        </span>

        <div className="hidden md:flex items-center gap-10">
          {links.map((link) => (
            <a
              key={link}
              href="#"
              className="text-sm text-[#9A9A9A] hover:text-white transition-colors duration-300 tracking-wider uppercase"
            >
              {link}
            </a>
          ))}
        </div>

        <button className="px-5 py-2 text-xs tracking-[0.15em] uppercase border border-[rgba(255,255,255,0.15)] text-white hover:bg-white hover:text-[#050505] transition-all duration-300">
          Get Started
        </button>
      </div>
    </motion.nav>
  );
}
