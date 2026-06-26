"use client";

import { motion } from "framer-motion";

const stats = [
  { value: "500+", label: "Premium Tools" },
  { value: "20+", label: "Categories" },
  { value: "10K+", label: "Users" },
  { value: "99.9%", label: "Uptime" },
];

export default function Stats() {
  return (
    <section className="py-24 bg-[#050505] border-t border-[rgba(255,255,255,0.04)]">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-[rgba(255,255,255,0.06)] rounded-2xl overflow-hidden border border-[rgba(255,255,255,0.04)]">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.1 * i }}
              className="bg-[#0D0D0D] p-8 md:p-10 text-center"
            >
              <div className="text-3xl md:text-5xl font-light text-white tracking-[-0.02em]">
                {stat.value}
              </div>
              <div className="text-xs md:text-sm text-[#9A9A9A] font-light tracking-[0.1em] uppercase mt-2">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
