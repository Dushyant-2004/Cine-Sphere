"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown } from "lucide-react";
import styles from "./hero-scrub.module.css";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

type Props = {
  image: string;
  stills?: string[];
  skipTo: string;
  skipLabel: string;
  children: ReactNode;
};

export function HeroScrub({image, stills, skipTo, skipLabel, children}: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 480px)", () => {
      const timeline = gsap.timeline({
        defaults: {ease: "none"},
        scrollTrigger: {
          trigger: root, start: "top top", end: () => "+=" + root.clientHeight,
          pin: true, scrub: .35, invalidateOnRefresh: true, refreshPriority: 1
        }
      });
      const crop = window.innerWidth < 720 ? "inset(9% 6% round 12px)" : "inset(13% 16% round 14px)";
      timeline.fromTo(frame.current, {clipPath: crop}, {clipPath:"inset(0% 0% round 0px)",duration:.38}, 0)
        .to(frame.current,{clipPath:crop,duration:.38},.62)
        .fromTo(first.current,{scale:1.02},{scale:1.19,xPercent:-2,duration:1},0)
        .fromTo(progress.current,{scaleX:0},{scaleX:1,duration:1},0);
      root.querySelectorAll<HTMLElement>("[data-still]").forEach((shot, index) => {
        timeline.fromTo(shot, {opacity:0, scale:1.08}, {opacity:1, scale:1, duration:.26}, .15 + index * .34);
      });
    });
    return () => media.revert();
  }, [image, stills]);

  return <div ref={stage} className={styles.stage}>
    <div ref={frame} className={styles.frame} aria-hidden="true">
      <div ref={first} className={styles.shot} style={{backgroundImage:`url("${image}")`}}/>
      {stills?.map(src => <div key={src} data-still className={styles.second} style={{backgroundImage:`url("${src}")`}}/>)}
    </div>
    <div className={styles.shade}/>
    <div className={styles.copy}>{children}</div>
    <a href={skipTo} className={styles.skip}><ArrowDown size={14}/>{skipLabel}</a>
    <span ref={progress} className={styles.progress} aria-hidden="true"/>
  </div>;
}
