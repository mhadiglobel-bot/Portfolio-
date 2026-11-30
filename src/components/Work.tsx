"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { projects } from "@/lib/projects";
import styles from "./FiveGates.module.css";

const ProjectRoom = dynamic(() => import("./ProjectRoom"), {
  ssr: false,
  loading: () => <div className={styles.loading}>Preparing your gallery...</div>,
});

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export default function Work() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReducedMotion(media.matches);
    change();
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    if (selected === null) return;
    let raf = 0;
    let previous = -1;
    const update = () => {
      raf = 0;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const value = clamp(-rect.top / travel);
      if (Math.abs(value - previous) > 0.001) {
        previous = value;
        setProgress(value);
      }
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [selected]);

  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && selected !== null) exitRoom();
    };
    window.addEventListener("keydown", keyDown);
    return () => window.removeEventListener("keydown", keyDown);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const project = selected === null ? null : projects[selected];
  const roomProgress = clamp((progress - 0.11) / 0.70);
  const roomOpacity = clamp((progress - 0.10) / 0.28);
  const roomReady = progress > 0.68;

  function openDoor(index: number) {
    setProgress(0);
    setSelected(index);
  }

  function exitRoom() {
    const section = sectionRef.current;
    if (section) {
      window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top, behavior: "auto" });
    }
    setSelected(null);
    setProgress(0);
  }

  return (
    <section
      id="work"
      ref={sectionRef}
      className={[styles.section, selected !== null ? styles.sectionActive : ""].join(" ")}
      aria-label="Explore selected projects"
      style={{ "--entry": progress, "--room-opacity": roomOpacity } as CSSProperties}
    >
      <div className={styles.viewport}>
        <div className={styles.ambient} aria-hidden="true" />
        <div className={styles.gridLines} aria-hidden="true" />

        <div className={styles.heading} data-entered={roomReady ? "true" : undefined}>
          <span className={styles.eyebrow}>MUHAMMAD HADI / SELECTED WORK</span>
          <h2>Five gates. <em>Five worlds.</em></h2>
          <p>Choose a door to enter the experience. Or keep scrolling to explore the rest.</p>
        </div>

        <div className={styles.gateRow} aria-label="Choose a project" aria-hidden={roomReady} inert={roomReady}>
          {projects.map((item, index) => (
            <button
              type="button"
              key={item.href}
              className={styles.gate}
              style={{ "--gate-accent": item.accent } as CSSProperties}
              data-open={selected === index ? "true" : undefined}
              onClick={() => openDoor(index)}
              aria-label={"Open " + item.name + " project gate"}
              aria-pressed={selected === index}
            >
              <span className={styles.gateArch} aria-hidden="true">
                <span className={styles.gateInside} />
                <span className={styles.gateSlab}>
                  <span className={styles.gateNumber}>{item.index}</span>
                  <span className={styles.gateMark}>{item.wordmark}</span>
                  <span className={styles.gateTitle}>{item.name}</span>
                  <span className={styles.gateHandle}><span /></span>
                  <span className={styles.gateTag}>{item.category}</span>
                </span>
              </span>
              <span className={styles.gateUnder}>ENTER PROJECT <span aria-hidden="true">↗</span></span>
            </button>
          ))}
        </div>

        {project && (
          <div className={[styles.roomSlot, roomReady ? styles.roomInteractive : ""].join(" ")}>
            <ProjectRoom
              project={project}
              progress={reducedMotion ? Math.min(roomProgress, 1) : roomProgress}
              interactive={roomReady}
            />
          </div>
        )}

        {selected !== null && (
          <div className={styles.roomTopbar}>
            <button className={styles.exitButton} onClick={exitRoom} type="button">← Exit room</button>
            <span className={styles.roomCount}>{project?.name} &nbsp; / &nbsp; {projects[selected].index} OF 05</span>
          </div>
        )}

        <div className={styles.scrollNote} data-entered={selected !== null ? "true" : undefined}>
          {selected === null ? (
            <span>CLICK A DOOR TO ENTER <span className={styles.dot}>✦</span> SCROLL TO CONTINUE ↓</span>
          ) : roomReady ? (
            <span>DRAG TO LOOK AROUND <span className={styles.dot}>✦</span> EXIT TO RETURN</span>
          ) : (
            <span>DOOR UNLOCKED <span className={styles.dot}>✦</span> SCROLL TO WALK INSIDE ↓</span>
          )}
        </div>
      </div>
    </section>
  );
}
