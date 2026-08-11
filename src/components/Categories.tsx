"use client";

import { motion } from "framer-motion";
import {
  Sparkles,
  Shirt,
  Trophy,
  ShoppingBag,
  Wrench,
  Compass,
} from "lucide-react";
import { useRouter } from "next/navigation";

const categories = [
  { name: "AI", icon: Sparkles, desc: "Intelligence, automated", href: "/category/ai" },
  { name: "Fashion", icon: Shirt, desc: "Style, redefined", href: "/category/fashion" },
  { name: "Sports", icon: Trophy, desc: "Performance, tracked", href: "/category/sports" },
  { name: "Marketplace", icon: ShoppingBag, desc: "Trade, simplified", href: "/category/marketplace" },
  { name: "Utilities", icon: Wrench, desc: "Essentials, polished", href: "/category/utilities" },
  { name: "Discovery", icon: Compass, desc: "Find, anything", href: "/category/discovery" },
];

export default function Categories() {
  const router = useRouter();

  return (
    <section id="categories" className="py-28 md:py-36 bg-[#050505]">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16"
        >
          <span className="text-[10px] md:text-xs tracking-[0.25em] uppercase text-[#9A9A9A]">
            Categories
          </span>
          <h2 className="text-3xl md:text-4xl font-light tracking-[-0.02em] text-white mt-3">
            Explore the spectrum
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
          {categories.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.name}
                custom={i}
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.7,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.08 * i,
                }}
                whileHover={{ scale: 1.02 }}
                onClick={() => router.push(cat.href)}
                className="group relative rounded-2xl border border-[rgba(255,255,255,0.06)] bg-[#0D0D0D] p-6 md:p-8 cursor-pointer transition-all duration-500 hover:border-[rgba(255,255,255,0.15)] hover:shadow-[0_0_40px_rgba(255,255,255,0.02)]"
              >
                <div className="w-10 h-10 rounded-xl border border-[rgba(255,255,255,0.08)] flex items-center justify-center mb-5 group-hover:border-[rgba(255,255,255,0.2)] transition-all duration-300">
                  <Icon className="w-5 h-5 text-white/70 group-hover:text-white transition-colors duration-300" />
                </div>
                <h3 className="text-white text-lg md:text-xl font-light tracking-wide">
                  {cat.name}
                </h3>
                <p className="text-[#9A9A9A] text-sm font-light mt-1.5">
                  {cat.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}