"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import RollingText from "./RollingText";
import styles from "./About.module.css";

export default function About() {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = section.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.dataset.portrait = "pending";
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .2) return;
      element.dataset.portrait = "visible";
      observer.disconnect();
    }, { threshold: .2 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} id="about" className={styles.section} aria-labelledby="portrait-heading">
      <div className={`container-x ${styles.layout}`}>
        <div className={styles.copy}>
          <p className="folio-label">About Muhammad Hadi</p>
          <h2 id="portrait-heading">
            <RollingText>From idea to</RollingText> <em><RollingText>working product.</RollingText></em>
          </h2>
          <p>I’m a full-stack developer and UI/UX designer. I map how people use a product, design the interface and build the APIs and data models behind it.</p>
          <p>I’ve built a browser-based audio studio, a business directory, an online storefront and a travel booking platform. Across those projects, I focus on helping people complete the task they came for.</p>
          <a className="folio-link" href="https://github.com/mhadiglobel-bot">
            Find me on GitHub <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className={styles.portrait}>
          <div className={styles.halo} aria-hidden="true" />
          <div className={styles.image}>
            <Image src="/hadi-cutout.webp" alt="Muhammad Hadi" width={1199} height={1312}
              sizes="(max-width: 700px) 84vw, 48vw" />
          </div>
        </div>
      </div>
    </section>
  );
}
