"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { art, type Movie } from "@/lib/catalog";
import { filmImages } from "@/lib/film-library";
import styles from "./scroll-morph-hero.module.css";

type Item = { id: string; title: string; src: string; href: string };

function useItems(films: Movie[]): Item[] {
  return useMemo(() => films.slice(0, 20).map(film => ({
    id: film.id, title: film.title,
    src: filmImages[film.id]?.poster ?? art(film.art),
    href: "/movies/" + film.id,
  })), [films]);
}

// Deterministic pseudo-random so SSR and hydration place the scatter identically.
function seeded(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Phase = "scatter" | "line" | "circle";

export function ScrollMorphHero({ films }: { films: Movie[] }) {
  const reduce = useReducedMotion();
  if (reduce) return <StaticHero films={films}/>;
  return <MorphHero films={films}/>;
}

function StaticHero({ films }: { films: Movie[] }) {
  const items = useItems(films);
  return <div className={styles.staticGrid}>
    {items.map(item => <Link key={item.id} href={item.href} style={{backgroundImage:`url("${item.src}")`}} aria-label={item.title}/>)}
  </div>;
}

function MorphHero({ films }: { films: Movie[] }) {
  const items = useItems(films);
  const count = items.length;
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("scatter");
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [U, setU] = useState(0);
  const [H, setH] = useState(0);
  const [F, setF] = useState(0);

  // As in the 21st.dev Scroll Morph Hero: scattered -> line -> circle -> rainbow arc.
  const scatter = useMemo(() => items.map((_, i) => ({
    x: (seeded(i + 1) - .5) * 1500,
    y: (seeded(i + 31) - .5) * 1000,
    rotation: (seeded(i + 71) - .5) * 180,
    scale: .6,
    opacity: 0,
  })), [items]);

  useEffect(() => {
    if (!stageRef.current) return;
    const stage = stageRef.current;
    const measure = () => setSize({ w: stage.clientWidth, h: stage.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (count < 2) return;
    const toLine = window.setTimeout(() => setPhase("line"), 500);
    const toCircle = window.setTimeout(() => setPhase("circle"), 2500);
    return () => { clearTimeout(toLine); clearTimeout(toCircle); };
  }, [count]);

  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start start", "end end"] });
  const raw = useTransform(scrollYProgress, [0, 1], [0, 3000]);
  const yRaw = useTransform(raw, [0, 600], [0, 1]);
  const hRaw = useTransform(raw, [600, 3000], [0, 360]);
  const ySpring = useSpring(yRaw, { stiffness: 40, damping: 20 });
  const hSpring = useSpring(hRaw, { stiffness: 40, damping: 20 });
  useMotionValueEvent(ySpring, "change", setU);
  useMotionValueEvent(hSpring, "change", setH);

  const pointer = useMotionValue(0);
  const pointerSpring = useSpring(pointer, { stiffness: 30, damping: 20 });
  useMotionValueEvent(pointerSpring, "change", setF);

  const mobile = size.w < 768;
  const cardW = mobile ? 42 : 62;
  const cardH = mobile ? 60 : 86;
  const gap = count > 1 ? Math.min(cardW + 8, (size.w * .94 - cardW) / (count - 1)) : 0;
  // Fewer posters (e.g. a filtered tab) get a tighter ring and arc so they stay well grouped.
  const fit = Math.min(1, .58 + count * .028);

  function targetFor(i: number) {
    if (phase === "scatter") return scatter[i];
    if (phase === "line") return { x: i * gap - ((count - 1) * gap) / 2, y: 0, rotation: 0, scale: 1, opacity: 1 };
    const radius = Math.min(Math.min(size.w, size.h) * .35, 350) * fit;
    const angle = (i / Math.max(count, 1)) * 360;
    const rad = angle * Math.PI / 180;
    const circle = {
      x: Math.cos(rad) * radius,
      y: Math.sin(rad) * radius,
      rotation: angle + 90,
      scale: mobile ? .9 : 1,
    };
    const z = (mobile ? Math.min(size.w * 1.05, size.h * .75) : Math.min(size.w * .62, size.h * .95)) * fit;
    // Card slots anchor at the stage centre, so offset the arc origin from the centre line.
    const P = size.h * (mobile ? .5 : .4) - size.h / 2 + z;
    const span = Math.min(mobile ? 100 : 130, Math.max(34, (count - 1) * 13));
    const start = -90 - span / 2;
    const step = count > 1 ? span / (count - 1) : 0;
    // Arc rocks to one side and returns as the user scrolls, keeping every poster on screen.
    const sweep = Math.sin(Math.min(Math.max(H / 360, 0), 1) * Math.PI);
    const dt = start + i * step - sweep * 30;
    const lt = dt * Math.PI / 180;
    const arc = {
      x: Math.cos(lt) * z + F,
      y: Math.sin(lt) * z + P,
      rotation: dt + 90,
      scale: mobile ? 1.25 : 1.55,
    };
    return {
      x: lerp(circle.x, arc.x, U), y: lerp(circle.y, arc.y, U),
      rotation: lerp(circle.rotation, arc.rotation, U), scale: lerp(circle.scale, arc.scale, U),
      opacity: 1,
    };
  }

  const introOpacity = phase === "circle" && U < .5 ? 1 - U * 2 : 0;

  return <div ref={wrapRef} className={styles.wrap}>
    <div className={styles.stage} ref={stageRef}
      onPointerMove={event => {
        const box = stageRef.current?.getBoundingClientRect();
        if (!box) return;
        pointer.set(((event.clientX - box.left) / box.width * 2 - 1) * 100);
      }}
      onPointerLeave={() => pointer.set(0)}>
      <div className={styles.intro} style={{opacity: introOpacity}}>
        <h1>Step into the movie experience.</h1>
        <p>SCROLL TO EXPLORE</p>
      </div>

      <div className={styles.cards}>
        {items.map((item, i) => {
          const target = targetFor(i);
          return <motion.div key={item.id} className={styles.cardSlot}
            style={{ width: cardW, height: cardH, marginLeft: -cardW / 2, marginTop: -cardH / 2 }}
            initial={{ x: scatter[i]?.x ?? 0, y: scatter[i]?.y ?? 0, rotate: scatter[i]?.rotation ?? 0, scale: .6, opacity: 0 }}
            animate={{ x: target.x, y: target.y, rotate: target.rotation, scale: target.scale, opacity: target.opacity }}
            transition={{ type: "spring", stiffness: 40, damping: 15 }}>
            <Link href={item.href} className={styles.flip} aria-label={item.title} tabIndex={phase === "circle" && U > .75 ? 0 : -1}>
              <span className={styles.front} style={{backgroundImage:`url("${item.src}")`}}/>
              <span className={styles.back}>
                <strong>{item.title}</strong>
                <em>View details</em>
              </span>
            </Link>
          </motion.div>;
        })}
      </div>
    </div>
  </div>;
}
