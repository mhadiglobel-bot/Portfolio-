"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createNameFall } from "@/lib/name-particles";
import TypedSource, { sourceDuration } from "./TypedSource";
import styles from "./Footer.module.css";

const name = "MUHAMMAD HADI";
const lines = [
  String.raw`C:\portfolio> type credits.mjs`,
  'import { stage } from "./motion.mjs";',
  'const credits = stage("#finale");',
  'credits.title("Muhammad Hadi");',
  'await credits.type({ delay: 124 });',
  'await credits.hold(2450);',
  'await credits.fall({ gravity: 0.8 });',
  'await credits.reset();',
  String.raw`C:\portfolio> node credits.mjs`,
];
const pace = 13;
const duration = { idle: 0, typing: sourceDuration(lines, pace) + 200, execute: 1190, loading: 780, reveal: 4160, fall: 1770 };
type Phase = keyof typeof duration;
const next: Record<Phase, Phase> = { idle: "typing", typing: "execute", execute: "loading", loading: "reveal", reveal: "fall", fall: "typing" };

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const wordmark = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const runButton = useRef<HTMLButtonElement>(null);
  const elapsed = useRef(0);
  const drawFall = useRef<ReturnType<typeof createNameFall>>(undefined);
  const [phase, setPhase] = useState<Phase>("idle");
  const [inView, setInView] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [pageActive, setPageActive] = useState(true);
  const [paused, setPaused] = useState(false);
  const running = inView && enabled && pageActive && !paused;

  useLayoutEffect(() => {
    const area = heading.current;
    const text = wordmark.current;
    if (!area || !text) return;
    const fit = () => {
      area.style.setProperty("--scale-x", String(area.clientWidth / Math.max(1, text.offsetWidth)));
      area.style.setProperty("--scale-y", String(area.clientHeight / Math.max(1, text.offsetHeight)));
    };
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(area);
    resize.observe(text);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const update = () => {
      setEnabled(motion.matches);
      if (!motion.matches) {
        elapsed.current = 0;
        setPhase("idle");
      }
    };
    const visibility = () => setPageActive(!document.hidden);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= .25), { threshold: .25 });
    update();
    visibility();
    observer.observe(section);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useLayoutEffect(() => {
    if (phase !== "fall" || !canvas.current || !wordmark.current) return;
    drawFall.current = createNameFall(canvas.current, [...wordmark.current.querySelectorAll<HTMLElement>("span")]);
    return () => { drawFall.current = undefined; };
  }, [phase]);

  useEffect(() => {
    if (!running) return;
    if (phase === "idle") {
      setPhase(next.idle);
      return;
    }

    let frame = 0;
    let previous = performance.now();
    function draw(now: number) {
      elapsed.current += Math.max(0, now - previous);
      previous = now;
      if (phase === "fall") drawFall.current?.(elapsed.current);
      if (elapsed.current < duration[phase]) frame = requestAnimationFrame(draw);
      else {
        elapsed.current = 0;
        if (phase === "execute" && runButton.current) runButton.current.click();
        else setPhase(next[phase]);
      }
    }
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [phase, running]);

  const terminal = phase === "idle" || phase === "typing" || phase === "execute";
  const profile = phase === "reveal" || phase === "fall";
  return (
    <footer ref={root} id="finale" className={styles.footer} aria-label="Muhammad Hadi, closing credits"
      data-phase={enabled ? phase : "still"} data-running={running}>
      <div className={styles.terminal} inert={!terminal || !enabled} data-visible={terminal && enabled}>
        <div className={styles.file}><i aria-hidden="true"/> Command Prompt</div>
        <div className={styles.prompt}>
          <TypedSource lines={lines} phase={phase === "idle" ? "idle" : phase === "typing" ? "typing" : "ready"} pace={pace}/>
          <div className={styles.actions}>
            <button ref={runButton} className={styles.run} type="button" disabled={phase !== "execute"}
              onClick={() => { elapsed.current = 0; setPhase("loading"); }}>
              <span aria-hidden="true">▷</span> Run
            </button>
            <svg aria-hidden="true" className={styles.pointer} viewBox="0 0 24 24"><path d="M4 2v18l4.7-4.4 3.3 6.4 3.4-1.8-3.5-6.1H19z" fill="#ffc1e8" stroke="#fff1fa" strokeWidth="1.15" strokeLinejoin="round"/></svg>
          </div>
        </div>
      </div>
      <div className={styles.loading} aria-hidden="true">
        <span>Loading profile</span><i/>
      </div>
      <div className={styles.profile} aria-hidden={enabled && !profile}>
        <h2 ref={heading} className={styles.name} aria-label="Muhammad Hadi">
          <span ref={wordmark} className={styles.wordmark} aria-hidden="true">
            {Array.from(name, (letter, index) => <span key={index} style={{ "--index": index } as CSSProperties}>{letter}</span>)}
          </span>
        </h2>
      </div>
      <canvas ref={canvas} className={styles.dust} aria-hidden="true"/>
      {enabled && <button type="button" className={styles.control} aria-label={paused ? "Resume footer animation" : "Pause footer animation"}
        onClick={() => setPaused(value => !value)}>{paused ? "▷" : "Ⅱ"}</button>}
    </footer>
  );
}
