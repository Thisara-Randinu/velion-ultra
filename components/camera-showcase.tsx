"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import styles from "./camera-showcase.module.css";

const lenses = [
  { name: "Main", zoom: "1×", resolution: "200 MP", image: "/images/camera/main.svg", description: "Capture everyday scenes with high resolution and optical stabilization." },
  { name: "Ultra Wide", zoom: "0.5×", resolution: "50 MP", image: "/images/camera/ultrawide.svg", description: "Fit sweeping landscapes and architecture into a wider frame." },
  { name: "Telephoto", zoom: "5×", resolution: "50 MP", image: "/images/camera/telephoto.svg", description: "Bring distant subjects closer with 5× optical zoom." },
] as const;

export default function CameraShowcase({ camera, setCamera }: { camera: string; setCamera: (name: string) => void }) {
  const reduced = useReducedMotion();
  const lens = lenses.find(item => item.name === camera) ?? lenses[0];
  return (
    <section id="exhibition-camera" className={`exhibition-chapter ${styles.section}`}>
      <div className={styles.layout}>
        <motion.div className={styles.copy} initial={reduced ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .6 }}>
          <p className={styles.label}>02 / 05 · Camera system</p>
          <h2>Every detail, captured.</h2>
          <p className={styles.intro}>Three cameras. A different perspective for every moment.</p>
          <div className={styles.options} role="group" aria-label="Camera lens">
            {lenses.map(item => <button type="button" key={item.name} aria-pressed={camera === item.name} onClick={() => setCamera(item.name)}>
              <span>{item.name}</span><strong>{item.zoom}</strong>
            </button>)}
          </div>
          <div className={styles.detail} aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={lens.name} initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .2 }}>
                <strong>{lens.resolution} · {lens.name}</strong>
                <p>{lens.description}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
        <div className={styles.visual}>
          <div className={styles.photo}>
            <AnimatePresence initial={false}>
              <motion.div key={lens.name} className={styles.image} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .45 }}>
                <Image src={lens.image} alt={lens.name + " framing illustration"} fill unoptimized sizes="(max-width: 900px) 90vw, 52vw" style={{ objectFit: "cover" }} />
              </motion.div>
            </AnimatePresence>
            <span className={styles.badge}>{lens.zoom} · Framing preview</span>
          </div>
          <p className={styles.caption}>Velion Ultra camera system <span>8K video · 4K at 120 fps</span></p>
        </div>
      </div>
    </section>
  );
}
