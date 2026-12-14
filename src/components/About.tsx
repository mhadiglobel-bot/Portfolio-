"use client";

import { useEffect, useRef } from "react";
import RollingText from "./RollingText";
import styles from "./About.module.css";

export default function About() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = section.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pending = element.querySelectorAll<HTMLElement>("[data-about-reveal]");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const item = entry.target as HTMLElement;
        item.dataset.aboutReveal = "shown";
        observer.unobserve(item);
      }
    }, { threshold: .13 });
    pending.forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} id="about" className={`portrait-scene ${styles.section}`} aria-labelledby="portrait-heading">
      <div className="portrait-light" data-about-reveal="pending" aria-hidden="true">
        <img src="/hadi-cutout.webp" alt="" width="1199" height="1312" loading="lazy"/>
      </div>
      <div className="container-x portrait-copy" data-about-reveal="pending">
        <p className="folio-label">About Muhammad Hadi</p>
        <h2 id="portrait-heading"><RollingText>From idea to</RollingText><br/><em><RollingText>working product.</RollingText></em></h2>
        <p>I’m Muhammad Hadi, a full-stack developer and UI/UX designer. I turn a rough brief into clear user flows, responsive interfaces and the APIs and data models that support them.</p>
        <p>I like making the complicated parts feel simple. That means writing code that’s easy to maintain, testing the details on real screens, and making sure people can find and use what I build.</p>
        <a className="folio-link" href="https://github.com/mhadiglobel-bot">Find me on GitHub <span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}
