"use client";

import { useEffect, useRef } from "react";
import RollingText from "./RollingText";
import styles from "./About.module.css";

const layers = ["Full-stack development", "UI / UX design", "Data & search", "Muhammad Hadi"];

export default function About() {
  const section = useRef<HTMLElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = section.current;
    const counter = count.current;
    if (!element || !counter) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function finish() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      if (element) element.dataset.aboutMotion = "ready";
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || element.dataset.aboutMotion !== "pending") return;
      if (motion.matches) {
        finish();
        return;
      }
      observer.disconnect();
      element.dataset.aboutMotion = "intro";
      const start = performance.now();

      function draw(now: number) {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / 1520);
        if (counter) counter.textContent = String(Math.round((1 - (1 - progress) ** 2) * 100)).padStart(3, "0");
        if (elapsed < 1600) frame = requestAnimationFrame(draw);
        else finish();
      }
      frame = requestAnimationFrame(draw);
    }, { threshold: .13 });

    const skip = () => { if (motion.matches) finish(); };
    motion.addEventListener("change", skip);
    if (motion.matches) finish();
    else observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", skip);
    };
  }, []);

  return (
    <section ref={section} id="about" data-about-motion="pending" className={`portrait-scene ${styles.section}`} aria-labelledby="portrait-heading">
      <div className="portrait-light" aria-hidden="true">
        <img src="/hadi-cutout.webp" alt="" width="1199" height="1312" loading="lazy"/>
      </div>
      <div className="container-x portrait-copy">
        <p className="folio-label">About Muhammad Hadi</p>
        <h2 id="portrait-heading"><RollingText>From idea to</RollingText><br/><em><RollingText>working product.</RollingText></em></h2>
        <p>I’m Muhammad Hadi, a full-stack developer and UI/UX designer. I turn a rough brief into clear user flows, responsive interfaces and the APIs and data models that support them.</p>
        <p>I like making the complicated parts feel simple. That means writing code that’s easy to maintain, testing the details on real screens, and making sure people can find and use what I build.</p>
        <a className="folio-link" href="https://github.com/mhadiglobel-bot">Find me on GitHub <span aria-hidden="true">↗</span></a>
      </div>
      <div className={styles.arrival} aria-hidden="true">
        <div className={styles.trays}>{layers.map(label => <span key={label}>{label}</span>)}</div>
        <div className={styles.readout}><span ref={count}>000</span><small>/ 100</small></div>
      </div>
    </section>
  );
}
