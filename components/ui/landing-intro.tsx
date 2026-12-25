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
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => { setHost(document.body); }, []);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.showModal) return;
    if (!dialog.open) dialog.showModal();
    const close = () => { if (dialog.open) dialog.close(); };
    const timeout = window.setTimeout(close, duration);
    return () => { clearTimeout(timeout); };
  }, [host]);

  const dialog = <dialog ref={dialogRef} className={styles.intro} aria-label="CineSphere opening animation">
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.world}>
        <img className={styles.auditorium} src="/intro/auditorium.png" alt="" width={612} height={407} fetchPriority="high"/>
        <div className={styles.screenFrame}>
          <span className={styles.screenBg}/>
          <img className={styles.projected} src="/intro/popcorn.png" alt="" width={446} height={480} fetchPriority="high"/>
        </div>
      </div>
      <div className={styles.vignette}/>
      <div className={styles.veil}/>
      <div className={styles.beam}/>
      <div className={styles.hero}>
        <div className={styles.art}>
          <img src="/intro/popcorn-cut.webp" alt="" width={446} height={480}/>
          <span className={styles.bits}>{[0, 1, 2, 3, 4, 5].map(n => <i key={n} style={{"--n": n} as CSSProperties}/>)}</span>
        </div>
        <div className={styles.type}>
          <span className={styles.upper}>{upper.map((letter, i) => <i key={i} style={{"--i": i} as CSSProperties}>{letter}</i>)}</span>
          <span className={styles.lower}>{lower.map((letter, i) => <i key={i} style={{"--i": i + 4} as CSSProperties}>{letter}</i>)}</span>
        </div>
      </div>
      <div className={styles.flash}/>
      <div className={styles.grain}/>
      <div className={styles.bars}><i/><i/></div>
      <div className={styles.tagline}><em/>Step into the movie experience<em/></div>
      <div className={styles.track}><i/></div>
    </div>
    <form method="dialog" className={styles.controls}>
      <button type="submit">Skip intro <ArrowUpRight size={17}/></button>
    </form>
  </dialog>;

  return host ? createPortal(dialog, host) : null;
}
