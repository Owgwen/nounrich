"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Sparkles, Shirt, ShoppingBag, Utensils, Compass, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";

interface CategoryPageProps {
  name: string;
  description: string;
  icon: string;
}

const ICON_MAP: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  shirt: Shirt,
  shoppingBag: ShoppingBag,
  utensils: Utensils,
  compass: Compass,
  zap: Zap,
};

export default function CategoryPage({ name, description, icon }: CategoryPageProps) {
  const router = useRouter();
  const Icon = ICON_MAP[icon] || Sparkles;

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
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-center py-20"
        >
          <div className="w-20 h-20 mx-auto mb-8 rounded-2xl border border-[rgba(255,255,255,0.1)] bg-[#0D0D0D] flex items-center justify-center">
            <Icon className="w-10 h-10 text-white/70" />
          </div>

          <h1 className="text-4xl md:text-5xl font-light text-white mb-4">
            {name}
          </h1>
          <p className="text-[#9A9A9A] text-lg font-light max-w-md mx-auto mb-8">
            {description}
          </p>

          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[rgba(255,255,255,0.08)] bg-[#0D0D0D] text-[#9A9A9A] text-sm">
            <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
            Coming Soon
          </div>
        </motion.div>
      </div>
    </div>
  );
}
