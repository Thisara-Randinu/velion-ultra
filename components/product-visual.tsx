"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import type { Finish } from "@/lib/product-data";

const finishSlugs: Record<Finish, string> = {
  "Titanium Black": "titanium-black",
  "Lunar Silver": "lunar-silver",
  "Mystic Violet": "mystic-violet",
};

export default function ProductVisual({
  finish,
  priority = false,
  className = "",
}: {
  finish: Finish;
  view?: "front" | "back" | "rear" | "three-quarter" | "three-quarter-rear" | "left" | "right";
  priority?: boolean;
  className?: string;
}) {
  const src = `/images/velion-ultra/${finishSlugs[finish]}/three-quarter.svg`;
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={finish}
        className={`product-visual ${className}`}
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.01 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      >
        <Image src={src} alt={`Velion Ultra in ${finish}`} width={720} height={1400} priority={priority} sizes="(max-width: 900px) 86vw, 50vw" />
      </motion.div>
    </AnimatePresence>
  );
}
