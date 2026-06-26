"use client";

import { motion } from "framer-motion";

export default function Showcase() {
  return (
    <section className="relative py-32 md:py-44 bg-[#050505] overflow-hidden">
      {/* Divider line */}
      <div className="absolute top-0 left-12 right-12 h-px bg-[rgba(255,255,255,0.04)]" />

      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row items-center gap-16 md:gap-24">
          {/* Floating cube */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex-shrink-0 w-48 h-48 md:w-64 md:h-64 relative"
          >
            <motion.div
              animate={{ rotateX: [0, 360], rotateZ: [0, 0] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-full h-full"
              style={{ perspective: "800px", transformStyle: "preserve-3d" }}
            >
              {/* Cube faces */}
              {[0, 90, 180, 270].map((angle, i) => (
                <div
                  key={i}
                  className="absolute inset-0 border border-[rgba(255,255,255,0.1)]"
                  style={{
                    transform: `rotateY(${angle}deg) translateZ(${i % 2 === 0 ? 64 : -64}px)`,
                    background: i % 2 === 0
                      ? "rgba(255,255,255,0.015)"
                      : "rgba(255,255,255,0.008)",
                  }}
                />
              ))}
              {/* Inner glow */}
              <div
                className="absolute inset-0"
                style={{
                  background: "radial-gradient(circle at center, rgba(255,255,255,0.03) 0%, transparent 70%)",
                }}
              />
            </motion.div>
          </motion.div>

          {/* Text */}
          <div className="flex-1">
            <motion.h2
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              className="text-4xl md:text-5xl lg:text-6xl font-light leading-[1.1] tracking-[-0.02em] text-white"
            >
              Powerful tools.<br />
              <span className="text-[#9A9A9A]">Smarter people.</span>
            </motion.h2>

            <motion.p
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
              className="text-[#9A9A9A] text-sm md:text-base font-light leading-relaxed mt-6 max-w-md"
            >
              Technology amplifies human potential. We build tools that
              disappear into your workflow, leaving only the results.
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}
