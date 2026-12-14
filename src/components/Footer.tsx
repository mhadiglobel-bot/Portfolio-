"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import styles from "./Footer.module.css";

const name = ["Muhammad", "Hadi"];

export default function Footer() {
  const footer = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = footer.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.dataset.reveal = "ready";
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .25) return;
      element.dataset.reveal = "visible";
      observer.disconnect();
    }, { threshold: .25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <footer ref={footer} id="finale" className={styles.footer}>
      <div className="container-x">
        <div className={styles.signature}>
          <div className={styles.signatureTrack} aria-hidden="true"><span /></div>
          <p className={styles.name}>
            <span className="sr-only">Muhammad Hadi</span>
            {name.map((word, index) => (
              <span className={styles.word} aria-hidden="true" key={word}>
                {Array.from(word, (letter, offset) => (
                  <span key={offset} style={{ "--letter": offset + (index === 0 ? 0 : name[0].length + 1) } as CSSProperties}>{letter}</span>
                ))}
              </span>
            ))}
          </p>
        </div>
        <div className={styles.inner}>
          <div className={styles.identity}>
            <Image src="/mh-emblem-vector.svg" unoptimized alt="" width={48} height={48} />
            <span>Full-stack developer &amp; UI/UX designer</span>
          </div>
          <nav aria-label="Footer" className={styles.links}>
            <a href="#work">Work</a>
            <a href="https://github.com/mhadiglobel-bot">GitHub <span aria-hidden="true">↗</span></a>
            <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
