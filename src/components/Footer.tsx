"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import RollingText from "./RollingText";
import styles from "./Footer.module.css";

const command = 'showProfile("Muhammad Hadi")';
const typeTime = 1120;

export default function Footer() {
  const footer = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<"idle" | "typing" | "aiming" | "shown">("idle");
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    const element = footer.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      setPhase(current => current === "idle" ? (reduced ? "shown" : "typing") : current);
    }, { threshold: .24 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase === "idle" || phase === "shown") return;
    const timer = window.setTimeout(() => setPhase(phase === "typing" ? "aiming" : "shown"), phase === "typing" ? typeTime + 80 : 520);
    return () => clearTimeout(timer);
  }, [phase, replay]);

  function run() {
    if (phase !== "shown") {
      setPhase("shown");
    } else if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReplay(value => value + 1);
      setPhase("typing");
    }
  }

  return (
    <footer ref={footer} className={styles.footer} data-phase={phase}>
      <div className={`container-x ${styles.inner}`}>
        <div className={styles.term}>
          <div className={styles.editor}>
            <span className={styles.file}><i aria-hidden="true"/> profile.ts</span>
            <div className={styles.prompt}>
              <span aria-hidden="true">❯</span>
              <code key={replay} style={{ "--chars": command.length, "--type": typeTime + "ms" } as CSSProperties}>{command}</code>
              <i className={styles.caret} aria-hidden="true"/>
            </div>
            <div className={styles.action}>
              <button type="button" onClick={run} aria-label={phase === "shown" ? "Replay profile command" : "Run profile command"}>
                <span aria-hidden="true">{phase === "shown" ? "↻" : "▷"}</span> {phase === "shown" ? "Replay" : "Run"}
              </button>
              <span className={styles.pointer} aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M4 2v18l4.7-4.4 3.3 6.4 3.4-1.8-3.5-6.1H19z" fill="#ffa0e1" stroke="#fff1fa" strokeWidth="1.15" strokeLinejoin="round"/></svg>
              </span>
            </div>
          </div>
          <div className={styles.profile}>
            <div>
              <div className={styles.label}>Full-stack developer &amp; UI/UX designer</div>
              <h2><RollingText>Muhammad Hadi</RollingText></h2>
            </div>
            <img src="/hadi-cutout.webp" alt="Muhammad Hadi" width="1199" height="1312" loading="lazy"/>
          </div>
        </div>
      </div>
    </footer>
  );
}
