"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight } from "lucide-react";
import styles from "./landing-intro.module.css";

const duration = 6000;

const upper = "CINE".split("");
const lower = "SPHERE".split("");

export function LandingIntro() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => { setHost(document.body); }, []);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const holder = reelRef.current;
    if (!dialog || !holder || !dialog.showModal) return;
    if (!dialog.open) dialog.showModal();
    const started = performance.now();
    let disposed = false;
    let stopReel: (() => void) | undefined;
    function release() {
      disposed = true;
      stopReel?.();
      stopReel = undefined;
    }
    const close = () => { if (dialog.open) dialog.close(); };
    const timeout = window.setTimeout(close, duration);
    dialog.addEventListener("close", release);
    void import("../three/intro-reel").then(({ mountReel }) => {
      if (!disposed && dialog.open && performance.now() < started + duration - 300) {
        stopReel = mountReel(holder, started);
      }
    }).catch(() => { /* The CSS reel plays while WebGL is unavailable. */ });
    return () => {
      clearTimeout(timeout);
      dialog.removeEventListener("close", release);
      release();
    };
  }, [host]);

  const dialog = <dialog ref={dialogRef} className={styles.intro} aria-label="CineSphere opening animation">
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.rays}/>
      <div className={styles.glow}/>
      <div className={styles.bars}><i/><i/></div>
      <div className={styles.type}>
        <span className={styles.upper}>{upper.map((letter, i) => <i key={i} style={{"--i": i} as CSSProperties}>{letter}</i>)}</span>
        <span className={styles.lower}>{lower.map((letter, i) => <i key={i} style={{"--i": i + 4} as CSSProperties}>{letter}</i>)}</span>
      </div>
      <div className={styles.object} ref={reelRef}><div className={styles.fallback}/></div>
      <div className={styles.flash}/>
      <div className={styles.grain}/>
      <div className={styles.tagline}><em/>Step into the movie experience<em/></div>
      <div className={styles.track}><i/></div>
    </div>
    <form method="dialog" className={styles.controls}>
      <button type="submit">Skip intro <ArrowUpRight size={17}/></button>
    </form>
  </dialog>;

  return host ? createPortal(dialog, host) : null;
}
