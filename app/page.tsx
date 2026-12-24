"use client";

import CameraShowcase from "@/components/camera-showcase";
import ProductVisual from "@/components/product-visual";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, ChevronRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { finishData, specifications, type Finish } from "@/lib/product-data";

const navItems = [
  ["Overview", "hero"],
  ["Design", "exhibition-design"],
  ["Camera", "exhibition-camera"],
  ["Display", "exhibition-display"],
  ["Performance", "exhibition-performance"],
  ["Battery", "exhibition-battery"],
  ["Velion OS", "software"],
  ["Specifications", "specifications"],
] as const;

const softwareData = {
  "Velion Intelligence": {
    description: "Capture more detail, manage everyday tasks, and personalize your experience with intelligent tools built into Velion OS.",
    features: ["Intelligent photo enhancement", "Scene-aware camera processing", "Adaptive battery optimization"],
  },
  Personalization: {
    description: "Make every screen your own with flexible wallpapers, adaptive colors, and customizable layouts.",
    features: ["Custom lock screens", "Adaptive color themes", "Home screen customization"],
  },
  Multitasking: {
    description: "Move naturally between apps and keep important tasks within reach.",
    features: ["Split-screen multitasking", "Smooth app switching", "Adaptive performance management"],
  },
  Privacy: {
    description: "Keep personal information protected with secure device access and clear privacy controls.",
    features: ["Ultrasonic fingerprint recognition", "App permission management", "Privacy dashboard"],
  },
  "Battery Management": {
    description: "Understand your usage and manage power with tools designed to make battery life more predictable.",
    features: ["Battery usage insights", "Adaptive power management", "Charging controls"],
  },
} as const;

function FinishSelector({ finish, setFinish, name = "Finish" }: { finish: Finish; setFinish: (finish: Finish) => void; name?: string }) {
  return (
    <div className="finish-selector" role="radiogroup" aria-label={name}>
      {(Object.keys(finishData) as Finish[]).map((item) => (
        <button key={item} type="button" role="radio" aria-checked={finish === item} aria-label={`Select ${item}`} className={`swatch ${finish === item ? "selected" : ""}`} style={{ "--swatch": finishData[item].swatch } as React.CSSProperties} onClick={() => setFinish(item)} />
      ))}
    </div>
  );
}

export default function Home() {
  const [finish, setFinish] = useState<Finish>("Titanium Black");
  const [storage, setStorage] = useState("512 GB");
  const [camera, setCamera] = useState("Main");
  const [batteryMode, setBatteryMode] = useState<"Endurance" | "Wired" | "Wireless">("Endurance");
  const [designDetail, setDesignDetail] = useState<"Titanium frame" | "Matte glass" | "Camera bar">("Titanium frame");
  const [softwareFeature, setSoftwareFeature] = useState<keyof typeof softwareData>("Velion Intelligence");
  const [openSpec, setOpenSpec] = useState<string | null>("Display");
  const [menuOpen, setMenuOpen] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [showChapterUi, setShowChapterUi] = useState(false);
  const [activeSection, setActiveSection] = useState("Overview");
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [heroReady, setHeroReady] = useState(false);
  const storyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: storyRef, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.35 });
  const x = useTransform(smoothProgress, [0, 1], [0, -travel]);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), reduceMotion ? 300 : 1400);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  useEffect(() => {
    const story = storyRef.current;
    const track = trackRef.current;
    if (!story || !track) return;
    const update = () => setTravel(Math.max(0, track.scrollWidth - window.innerWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(track);
    window.addEventListener("resize", update);
    return () => { observer.disconnect(); window.removeEventListener("resize", update); };
  }, []);

  useEffect(() => {
    const update = () => {
      const story = storyRef.current;
      setHeaderScrolled(window.scrollY > 24);
      if (!story) return;
      const storyRect = story.getBoundingClientRect();
      if (window.innerWidth <= 900) {
        setShowChapterUi(false);
        const targets = [...navItems, ["Configurator", "configurator"] as const];
        const marker = 60 + Math.min(100, window.innerHeight * 0.15);
        let current = "Overview";
        for (const [label, id] of targets) {
          const element = document.getElementById(id);
          if (element && element.getBoundingClientRect().top <= marker) current = label;
        }
        setActiveSection(current);
        return;
      }
      const inExhibition = storyRect.top <= 68 && storyRect.bottom >= 68;
      setShowChapterUi(inExhibition);

      if (inExhibition) {
        const range = story.offsetHeight - window.innerHeight;
        const progress = range <= 0 ? 0 : Math.min(1, Math.max(0, -storyRect.top / range));
        const index = Math.min(4, Math.max(0, Math.round(progress * 4)));
        const names = ["Design", "Camera", "Display", "Performance", "Battery"];
        setActiveSection(names[index]);
        setActiveChapter(index);
        return;
      }

      const verticalTargets = [
        ["Hero", "hero"],
        ["Introduction", "introduction"],
        ["Velion OS", "software"],
        ["Configurator", "configurator"],
        ["Specifications", "specifications"],
      ] as const;
      let closest = "Overview";
      let closestDistance = Number.POSITIVE_INFINITY;
      const headerLine = 68 + window.innerHeight * 0.2;
      for (const [label, id] of verticalTargets) {
        const element = document.getElementById(id);
        if (!element) continue;
        const rect = element.getBoundingClientRect();
        if (rect.top <= headerLine && rect.bottom >= 68) {
          closest = label === "Introduction" || label === "Hero" ? "Overview" : label;
          closestDistance = 0;
          break;
        }
        const distance = Math.abs(rect.top - headerLine);
        if (distance < closestDistance) {
          closestDistance = distance;
          closest = label === "Introduction" || label === "Hero" ? "Overview" : label;
        }
      }
      setActiveSection(closest);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setActiveChapter(window.innerWidth <= 900 ? 0 : Math.min(4, Math.max(0, Math.round(value * 4))));
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setMenuOpen(false); setSpecsOpen(false); setOrderOpen(false); return; }
      if (window.innerWidth <= 900) return;
      if (event.key === "ArrowRight") goToChapter(Math.min(4, activeChapter + 1));
      if (event.key === "ArrowLeft") goToChapter(Math.max(0, activeChapter - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function goToChapter(index: number) {
    setMenuOpen(false);
    if (window.innerWidth <= 900) {
      const targets = ["exhibition-design", "exhibition-camera", "exhibition-display", "exhibition-performance", "exhibition-battery"];
      document.getElementById(targets[index] || "hero")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      return;
    }
    if (!storyRef.current) return;
    const rect = storyRef.current.getBoundingClientRect();
    const start = window.scrollY + rect.top;
    const range = storyRef.current.offsetHeight - window.innerHeight;
    window.scrollTo({ top: start + range * (index / 4), behavior: reduceMotion ? "auto" : "smooth" });
  }

  const goToId = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };

  const designDetails = {
    "Titanium frame": {
      description: "Precision-machined edges and a refined metallic finish.",
      src: "/images/velion-ultra/details/frame-closeup.svg",
    },
    "Matte glass": {
      description: "A smooth, understated rear surface.",
      src: finish === "Titanium Black"
        ? "/images/velion-ultra/titanium-black/rear.svg"
        : finish === "Lunar Silver"
          ? "/images/velion-ultra/lunar-silver/rear.svg"
          : "/images/velion-ultra/mystic-violet/rear.svg",
    },
    "Camera bar": {
      description: "A distinctive horizontal housing integrating three cameras.",
      src: "/images/camera/camera-editorial.svg",
    },
  };

  return (
    <main>
      <AnimatePresence onExitComplete={() => setHeroReady(true)}>
        {loading && (
          <motion.div className="loading-screen" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0.15 : 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <motion.div className="loading-mark" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .5, ease: [0.22, 1, 0.36, 1] }}>
              <span>VELION</span>
              <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: reduceMotion ? .2 : 1.05, ease: [0.22, 1, 0.36, 1] }} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <nav className={headerScrolled ? "nav scrolled" : "nav"} aria-label="Primary navigation">
        <button className="wordmark" onClick={() => goToId("hero")} aria-label="Back to overview">VELION</button>
        <div className="nav-links">
          {navItems.map(([label], index) => (
            <button key={label} className={activeSection === label ? "active" : ""} onClick={() => label === "Overview" ? goToId("hero") : label === "Battery" ? goToChapter(4) : label === "Velion OS" ? goToId("software") : label === "Specifications" ? goToId("specifications") : goToChapter(index - 1)}>
              {label}
              {activeSection === label && <motion.span className="nav-active-underline" layoutId="navActiveUnderline" transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} />}
            </button>
          ))}
        </div>
        <button className={activeSection === "Configurator" ? "nav-configure active" : "nav-configure"} onClick={() => goToId("configurator")}>Configure <ChevronRight size={14} /></button>
        <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu /></button>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div className="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="menu-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></button>
            {navItems.map(([label], index) => (
              <motion.button key={label} className={activeSection === label ? "active" : ""} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .04 }} onClick={() => label === "Overview" ? goToId("hero") : label === "Battery" ? goToId("exhibition-battery") : label === "Velion OS" ? goToId("software") : label === "Specifications" ? goToId("specifications") : goToChapter(index - 1)}>{label}</motion.button>
            ))}
            <motion.button initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} onClick={() => goToId("configurator")}>Configure</motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <section id="hero" className="hero" aria-busy={!heroReady}>
        <motion.div className="hero-light" initial={{ opacity: 0 }} animate={heroReady ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 1.2 }} />
        <motion.div className="hero-copy" initial={{ opacity: 0, y: 18 }} animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }} transition={{ duration: .9, delay: .25 }}>
          <p className="eyebrow">Introducing Velion Ultra</p>
          <h1>Precision, redefined.</h1>
          <p>A flagship experience shaped by exceptional imaging, sculpted titanium, and intelligent performance.</p>
        </motion.div>
        <motion.div className="hero-word" aria-hidden="true" initial={{ opacity: 0 }} animate={heroReady ? { opacity: .66 } : { opacity: 0 }} transition={{ duration: 1.2, delay: .3 }}>VELION ULTRA</motion.div>
        <motion.div
          className="hero-phone"
          drag
          dragConstraints={{ left: -18, right: 18, top: -10, bottom: 10 }}
          dragElastic={0.12}
          dragTransition={{ bounceStiffness: 180, bounceDamping: 18 }}
          whileDrag={{ scale: 1.015, cursor: "grabbing" }}
          initial={{ opacity: 0, y: 70, rotate: -6 }}
          animate={heroReady ? { opacity: 1, y: 0, rotate: 0 } : { opacity: 0, y: 70, rotate: -6 }}
          transition={{ duration: 1.25, delay: .15, ease: [0.22, 1, 0.36, 1] }}
        >
          <ProductVisual finish={finish} view="three-quarter" priority />
        </motion.div>
        <motion.div className="hero-actions" initial={{ opacity: 0, y: 12 }} animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }} transition={{ duration: .7, delay: .8 }}>
          <button className="button primary" onClick={() => goToId("configurator")}>Explore Ultra</button>
          <button className="button secondary" onClick={() => goToId("specifications")}>View specifications</button>
          <FinishSelector finish={finish} setFinish={setFinish} />
        </motion.div>
        <button className="scroll-invite" onClick={() => goToId("introduction")}><span>Scroll</span><i /></button>
      </section>

      <section id="introduction" className="introduction">
        <motion.p className="chapter-label" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ amount: .4 }}>The Velion philosophy</motion.p>
        <motion.h2 initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: .35 }} transition={{ duration: .8, ease: [0.22, 1, 0.36, 1] }}>Engineered to stand apart.</motion.h2>
        <motion.div className="intro-detail" initial={{ opacity: 0, scale: .94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ amount: .25 }}><ProductVisual finish={finish} view="three-quarter" /></motion.div>
        <motion.div className="intro-copy" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: .4 }}>
          <p>Velion Ultra brings together precision-crafted materials, advanced imaging, and flagship performance in one refined form.</p>
          <span>Explore the details</span>
        </motion.div>
      </section>

      <div id="exhibition" className="exhibition" ref={storyRef}>
        <div className="exhibition-sticky">
          <motion.div className="exhibition-track" ref={trackRef} style={{ x }}>
            <section id="exhibition-design" className="exhibition-chapter design-chapter light-chapter">
              <motion.div className="design-copy" initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ amount: .3 }} transition={{ duration: .75, ease: [0.22,1,0.36,1] }}>
                <p className="chapter-label">01 / INDUSTRIAL DESIGN</p>
                <h2>Designed with intention.</h2>
                <p className="design-description">Velion Ultra brings together a sculpted titanium frame, refined matte glass, and a distinctive camera bar in a design that feels as good as it looks.</p>
                <div className="design-details" role="tablist" aria-label="Industrial design details">
                  {(["Titanium frame", "Matte glass", "Camera bar"] as const).map((detail) => (
                    <button key={detail} role="tab" aria-selected={designDetail === detail} className={designDetail === detail ? "active" : ""} onClick={() => setDesignDetail(detail)}>
                      <span>{detail}</span>
                      <AnimatePresence mode="wait">
                        {designDetail === detail && <motion.i layoutId="designDetailLine" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} exit={{ scaleX: 0 }} />}
                      </AnimatePresence>
                    </button>
                  ))}
                </div>
                <AnimatePresence mode="wait">
                  <motion.p key={designDetail} className="design-detail-description" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .35 }}>
                    {designDetails[designDetail].description}
                  </motion.p>
                </AnimatePresence>
              </motion.div>
              <motion.div className="design-visual" initial={{ opacity: 0, x: 30, scale: .96 }} whileInView={{ opacity: 1, x: 0, scale: 1 }} viewport={{ amount: .25 }} transition={{ duration: .9, ease: [0.22,1,0.36,1] }}>
                <div className="design-main-render"><ProductVisual finish={finish} view="three-quarter" /></div>
                <AnimatePresence mode="wait">
                  <motion.div key={designDetail} className="design-detail-annotation" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: .35, ease: [0.22,1,0.36,1] }}>
                    <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: .12, duration: .45, ease: [0.22,1,0.36,1] }} />
                    <b>{designDetail}</b>
                  </motion.div>
                </AnimatePresence>
                <div className="design-finish-control"><FinishSelector finish={finish} setFinish={setFinish} /><AnimatePresence mode="wait"><motion.p key={finish} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{finish}</motion.p></AnimatePresence></div>
              </motion.div>
            </section>

            <CameraShowcase camera={camera} setCamera={setCamera} />

            <section id="exhibition-display" className="exhibition-chapter display-chapter">
              <motion.div className="chapter-heading" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: .3 }}>
                <p className="chapter-label">03 / 05 <span>Velion Vision</span></p>
                <h2>A display that draws you in.</h2>
                <p className="chapter-description">A 6.8-inch LTPO AMOLED display delivers vivid contrast, fluid motion, and exceptional brightness.</p>
              </motion.div>
              <motion.div className="display-device" initial={{ opacity: 0, scale: .86, rotateY: -12 }} whileInView={{ opacity: 1, scale: 1, rotateY: -5 }} viewport={{ amount: .25 }} transition={{ duration: .9 }}>
                <div className="display-phone-render">
                  <Image
                    src="/images/velion-ultra/details/front-display.svg"
                    alt={`Velion Ultra front view in ${finish}`}
                    width={720}
                    height={1400}
                    sizes="(max-width: 900px) 280px, 460px"
                  />
                </div>
              </motion.div>
              <div className="display-specs">
                {[["6.8", "inch LTPO AMOLED"], ["3200 × 1440", "QHD+ resolution"], ["1–120", "Hz adaptive"], ["3,000", "nits peak"]].map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
              </div>
              <div className="display-feature">
                <div className="display-feature-spectrum"><i /><i /><i /></div>
                <strong>Adaptive color</strong>
                <span>Natural tone · Vivid detail · Deep contrast</span>
              </div>
            </section>

            <section id="exhibition-performance" className="exhibition-chapter performance-chapter">
              <motion.div className="chapter-heading" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: .3 }}>
                <p className="chapter-label">04 / 05 <span>Silicon</span></p>
                <h2>Power, without compromise.</h2>
                <p className="chapter-description">The Velion V1 Ultra combines flagship processing, efficient multitasking, and intelligent thermal management.</p>
              </motion.div>
              <motion.div className="processor-assembly processor-desktop-scene" initial={{ opacity: 0, scale: .88 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ amount: .25 }}>
                <Image src="/images/velion-ultra/details/processor.svg" alt="Velion V1 Ultra processor with metallic substrate" width={900} height={900} sizes="440px" />
              </motion.div>
              <div className="processor-mobile-scene">
                <Image src="/images/velion-ultra/details/processor-mobile.svg" alt="Velion V1 Ultra processor and circuit substrate" width={700} height={440} sizes="(max-width: 900px) 90vw, 440px" />
              </div>
              <div className="performance-specs">
                {[["Velion V1 Ultra", "Flagship processor"], ["12 GB", "Unified memory"], ["1 TB", "Maximum storage"], ["Adaptive", "Thermal and power efficiency"]].map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
              </div>
            </section>

            <section id="exhibition-battery" className="exhibition-chapter battery-chapter light-chapter">
              <motion.div className="chapter-heading" initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ amount: .3 }}>
                <p className="chapter-label">05 / 05 <span>Battery</span></p>
                <h2>Energy for every moment.</h2>
                <p className="battery-description">A 5,500 mAh battery built to keep up with your day, with intelligent power management and fast charging whenever you need it.</p>
              </motion.div>
              <motion.div className="battery-assembly battery-desktop-scene" initial={{ opacity: 0, x: 36, scale: .96 }} whileInView={{ opacity: 1, x: 0, scale: 1 }} viewport={{ amount: .25 }} transition={{ duration: .8, ease: [0.22, 1, 0.36, 1] }}>
                <Image src="/images/velion-ultra/details/battery-module.svg" alt="Velion Ultra internal battery module" width={1000} height={700} sizes="(max-width: 900px) 90vw, 46vw" />
                <motion.div className="battery-energy-path" animate={{ opacity: batteryMode === "Wired" ? 1 : batteryMode === "Wireless" ? .72 : .42 }} transition={{ duration: .35 }} />
                <div className="battery-readout" aria-live="polite">
                  <span>{batteryMode === "Endurance" ? "Battery capacity" : batteryMode + " charging"}</span>
                  <strong>{batteryMode === "Endurance" ? "5,500 mAh" : batteryMode === "Wired" ? "80 W" : "30 W"}</strong>
                </div>
              </motion.div>
              <div className="battery-mobile-scene">
                <Image src="/images/velion-ultra/details/battery-module.svg" alt="Velion Ultra internal battery module" width={1000} height={700} sizes="90vw" />
                <span className="battery-mobile-label">{batteryMode === "Endurance" ? "5,500 mAh" : batteryMode === "Wired" ? "80 W wired" : "30 W wireless"}</span>
              </div>
              <div className="battery-selector" role="tablist" aria-label="Charging mode">
                {(["Endurance", "Wired", "Wireless"] as const).map((mode) => <button key={mode} role="radio" aria-checked={batteryMode === mode} className={batteryMode === mode ? "active" : ""} onClick={() => setBatteryMode(mode)}>{mode}</button>)}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={batteryMode} className="battery-specs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .35 }}>
                  {batteryMode === "Endurance" ? <><div><strong>5,500</strong><span>mAh battery capacity</span></div><div><strong>80 W</strong><span>Wired charging</span></div><div><strong>30 W</strong><span>Wireless charging</span></div></> : batteryMode === "Wired" ? <><div><strong>80 W</strong><span>Wired charging</span></div><div><strong>USB-C</strong><span>High-speed connection</span></div><div><strong>Fast</strong><span>Convenient recharge</span></div></> : <><div><strong>30 W</strong><span>Wireless charging</span></div><div><strong>Cable-free</strong><span>Everyday convenience</span></div><div><strong>Qi2 ready</strong><span>Effortless alignment</span></div></>}
                </motion.div>
              </AnimatePresence>
            </section>
          </motion.div>
        </div>
      </div>

      <section id="software" className="software-section">
        <motion.div className="software-heading" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: .35 }}>
          <p className="chapter-label">Velion OS <span>01—05</span></p>
          <AnimatePresence mode="wait">
            <motion.div className="software-feature-copy" key={softwareFeature} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .35 }}>
              <h2>{softwareFeature === "Velion Intelligence" ? "Intelligence, integrated." : softwareFeature}</h2>
              <p className="software-description">{softwareData[softwareFeature].description}</p>
              <ul className="software-feature-list">{softwareData[softwareFeature].features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
            </motion.div>
          </AnimatePresence>
        </motion.div>
        <div className="software-controls" role="tablist" aria-label="Velion OS features">
          {(Object.keys(softwareData) as (keyof typeof softwareData)[]).map((feature, index) => (
            <button key={feature} role="tab" aria-selected={softwareFeature === feature} className={softwareFeature === feature ? "active" : ""} onClick={() => setSoftwareFeature(feature)}>
              <span>0{index + 1}</span>
              <strong>{feature}</strong>
            </button>
          ))}
        </div>
        <motion.div className="software-screens" initial={{ opacity: 0, y: 24, scale: .96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ amount: .25 }}>
          <motion.div className="phone-screen primary-screen" layout>
            <div className="phone-screen-bezel"><span /><i /></div>
            <AnimatePresence mode="wait">
              <motion.div key={softwareFeature} initial={{ opacity: 0, scale: .985, y: 6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 1.01, y: -6 }} transition={{ duration: .4, ease: [0.22, 1, 0.36, 1] }} className="software-screen-image">
                <Image
                  src={
                    softwareFeature === "Velion Intelligence" ? "/images/software/intelligence.svg"
                      : softwareFeature === "Personalization" ? "/images/software/personalization.svg"
                        : softwareFeature === "Multitasking" ? "/images/software/multitasking.svg"
                          : softwareFeature === "Privacy" ? "/images/software/privacy.svg"
                            : "/images/software/battery.svg"
                  }
                  alt={`${softwareFeature} interface preview`}
                  fill
                  sizes="(max-width: 900px) 250px, 320px"
                />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </section>

      <section id="specifications" className="specifications-section">
        <motion.div className="spec-heading" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: .35 }}>
          <p className="chapter-label">Technical specifications</p>
          <h2>Velion Ultra.</h2>
        </motion.div>
        <div className="spec-accordion">
          {[
            ["Design and dimensions", specifications.design],
            ["Display", specifications.display],
            ["Cameras", specifications.cameras],
            ["Performance", specifications.performance],
            ["Battery and charging", specifications.battery],
            ["Connectivity", specifications.connectivity],
            ["Security", specifications.security],
            ["Software", specifications.software],
          ].map(([title, rows]) => (
            <div className="spec-category" key={title as string}>
              <button onClick={() => setOpenSpec(openSpec === title ? null : title as string)} aria-expanded={openSpec === title}>
                <span>{title as string}</span><i>{openSpec === title ? "−" : "+"}</i>
              </button>
              <AnimatePresence initial={false}>{openSpec === title && <motion.div className="spec-category-content" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .35 }}>
                {(rows as string[][]).map(([key, value]) => <div key={key}><span>{key}</span><strong>{value}</strong></div>)}
              </motion.div>}</AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      <section id="configurator" className="configurator">
        <motion.div className="config-heading" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: .35 }}>
          <p className="chapter-label">Your Velion Ultra</p>
          <h2>Make it yours.</h2>
          <p className="chapter-description config-description">Choose your Velion Ultra finish and storage to create your ideal configuration.</p>
        </motion.div>
        <div className="config-layout">
          <div className="config-phone"><ProductVisual finish={finish} view="three-quarter" /></div>
          <div className="config-controls">
            <div className="control-group"><label>Finish</label><AnimatePresence mode="wait"><motion.p key={finish} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{finish}</motion.p></AnimatePresence><FinishSelector finish={finish} setFinish={setFinish} /></div>
            <div className="control-group"><label>Storage</label><div className="storage-options">{["256 GB", "512 GB", "1 TB"].map((size) => <button key={size} className={storage === size ? "active" : ""} onClick={() => setStorage(size)}>{size}</button>)}</div></div>
            <div className="config-summary" aria-live="polite"><span>Velion Ultra</span><AnimatePresence mode="wait"><motion.p key={`${finish}-${storage}`} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}>{finish} / {storage}</motion.p></AnimatePresence></div>
            <div className="config-facts" aria-label="Selected product highlights">
              <div><span>Display</span><strong>6.8-inch LTPO AMOLED</strong></div>
              <div><span>Camera</span><strong>200 MP main camera</strong></div>
              <div><span>Battery</span><strong>5,500 mAh</strong></div>
            </div>
            <button className="button secondary specs-button" onClick={() => setSpecsOpen(true)}>View full specifications</button>
            <button className="button primary demo-order-button" onClick={() => { setOrderConfirmed(false); setOrderOpen(true); }}>Place Demo Order</button>
          </div>
        </div>
      </section>

      <footer id="footer">
        <button className="footer-wordmark" onClick={() => goToId("hero")}>VELION</button>
        <div className="footer-links"><button onClick={() => goToId("hero")}>Overview</button><button onClick={() => goToChapter(0)}>Design</button><button onClick={() => goToChapter(1)}>Camera</button><button onClick={() => goToChapter(2)}>Display</button><button onClick={() => goToChapter(3)}>Performance</button><button onClick={() => goToChapter(4)}>Battery</button><button onClick={() => goToId("software")}>Velion OS</button></div>
        <button className="footer-top" onClick={() => goToId("hero")} aria-label="Back to top">Back to top ↑</button>
        <p>© 2026 Velion</p>
      </footer>

      {showChapterUi && <div className="chapter-ui" aria-label="Exhibition chapter navigation">
        <button aria-label="Previous chapter" onClick={() => goToChapter(Math.max(0, activeChapter - 1))}><ArrowLeft size={16} /></button>
        <span>0{activeChapter + 1}</span>
        <div className="chapter-progress">{[0, 1, 2, 3, 4].map((index) => <button key={index} aria-label={`Go to chapter ${index + 1}`} className={activeChapter === index ? "active" : ""} onClick={() => goToChapter(index)} />)}</div>
        <span>05</span>
        <button aria-label="Next chapter" onClick={() => goToChapter(Math.min(4, activeChapter + 1))}><ArrowRight size={16} /></button>
      </div>}

      <AnimatePresence>
        {orderOpen && (
          <motion.div className="dialog-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={() => setOrderOpen(false)}>
            <motion.div className="order-dialog" role="dialog" aria-modal="true" aria-labelledby="order-title" aria-live="polite" initial={{ opacity: 0, y: 20, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .98 }} onMouseDown={(event) => event.stopPropagation()}>
              <button className="dialog-close" onClick={() => setOrderOpen(false)} aria-label="Close demo order"><X /></button>
              {!orderConfirmed ? (
                <>
                  <p className="eyebrow dark">Demo order</p>
                  <h2 id="order-title">Velion Ultra</h2>
                  <div className="order-summary"><span>Finish</span><strong>{finish}</strong><span>Storage</span><strong>{storage}</strong></div>
                  <p className="order-note">This is a local demonstration. No payment or personal information is collected.</p>
                  <button className="button primary confirm-order" onClick={() => setOrderConfirmed(true)}>Confirm Demo Order</button>
                </>
              ) : (
                <>
                  <p className="eyebrow dark">Demo complete</p>
                  <h2 id="order-title">Demo order confirmed</h2>
                  <p className="order-confirmation">Your Velion Ultra configuration has been successfully submitted in this demonstration.</p>
                  <button className="button primary confirm-order" onClick={() => setOrderOpen(false)}>Return to configurator</button>
                  <button className="button secondary reset-order" onClick={() => { setFinish("Titanium Black"); setStorage("512 GB"); setOrderConfirmed(false); setOrderOpen(false); }}>Reset configuration</button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {specsOpen && (
          <motion.div className="dialog-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={() => setSpecsOpen(false)}>
            <motion.div className="specs-dialog" role="dialog" aria-modal="true" aria-labelledby="spec-title" initial={{ opacity: 0, y: 20, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .98 }} onMouseDown={(event) => event.stopPropagation()}>
              <button className="dialog-close" onClick={() => setSpecsOpen(false)} aria-label="Close specifications"><X /></button>
              <p className="eyebrow dark">Technical specifications</p><h2 id="spec-title">Velion Ultra</h2>
              {[["Display","6.8-inch LTPO AMOLED, 3200 × 1440, 1–120 Hz"],["Processor","Velion V1 Ultra"],["Camera","200 MP Main / 50 MP Ultra Wide / 50 MP Telephoto"],["Memory","12 GB RAM"],["Battery","5,500 mAh"],["Charging","80 W wired / 30 W wireless"],["Storage","256 GB / 512 GB / 1 TB"],["Frame","Titanium"],["Protection","IP68"]].map(([key,value]) => <div className="spec-row" key={key}><span>{key}</span><strong>{value}</strong></div>)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
