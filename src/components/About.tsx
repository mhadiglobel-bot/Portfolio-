"use client";

import { useEffect, useRef } from "react";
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
    let started = false;
    const finish = () => {
      element.removeAttribute("data-arriving");
      cancelAnimationFrame(frame);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || motion.matches || started) return;
      started = true;
      observer.disconnect();
      element.setAttribute("data-arriving", "");
      const start = performance.now();

      function draw(now: number) {
        const progress = Math.min(1, (now - start) / 1920);
        if (counter) counter.textContent = String(Math.round((1 - (1 - progress) ** 2) * 100)).padStart(3, "0");
        if (now - start < 2370) frame = requestAnimationFrame(draw);
        else finish();
      }
      frame = requestAnimationFrame(draw);
    }, { rootMargin: "0px 0px -32% 0px", threshold: .18 });

    observer.observe(element);
    const skipMotion = () => { if (motion.matches) finish(); };
    motion.addEventListener("change", skipMotion);
    element.addEventListener("focusin", finish);
    return () => {
      finish();
      observer.disconnect();
      element.removeEventListener("focusin", finish);
      motion.removeEventListener("change", skipMotion);
    };
  }, []);

  return (
    <section ref={section} id="about" className={`portrait-scene ${styles.section}`} aria-labelledby="portrait-heading">
      <div className="portrait-light" aria-hidden="true">
        <img src="/hadi-cutout.webp" alt="" width="1199" height="1312" loading="lazy"/>
      </div>
      <div className="container-x portrait-copy">
        <p className="folio-label">About Muhammad Hadi</p>
        <h2 id="portrait-heading">I design it.<br/><em>Then I build it.</em></h2>
        <p>I’m Muhammad Hadi, a full-stack developer and UI/UX designer. I take an idea from user flows and screen layouts through to the application, API and database behind it.</p>
        <p>I care about how a product feels to use, how the code is organized and how people find it. That means testing real interactions on small screens and paying attention to search visibility and performance.</p>
        <a className="folio-link" href="https://github.com/mhadiglobel-bot">Find me on GitHub <span aria-hidden="true">↗</span></a>
      </div>
      <div className={styles.arrival} aria-hidden="true">
        <div className={styles.trays}>{layers.map(label => <span key={label}>{label}</span>)}</div>
        <div className={styles.readout}><span ref={count}>000</span><small>/ 100</small></div>
      </div>
    </section>
  );
}
