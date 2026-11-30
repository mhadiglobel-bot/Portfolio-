"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { projects } from "@/lib/projects";
import ProjectLogo from "./ProjectLogo";
import styles from "./FiveGates.module.css";

const ProjectRoom = dynamic(() => import("./ProjectRoom"), {
  ssr: false,
  loading: () => <div className={styles.loading}>Preparing the project room...</div>,
});

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const animation = useRef(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion:reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (selected === null) {
      setProgress(0);
      return;
    }
    const update = () => {
      animation.current = 0;
      if (!root.current) return;
      const bounds = root.current.getBoundingClientRect();
      const travel = Math.max(1, bounds.height - innerHeight);
      setProgress(clamp(-bounds.top / travel));
    };
    const schedule = () => {
      if (!animation.current) animation.current = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      cancelAnimationFrame(animation.current);
      animation.current = 0;
    };
  }, [selected]);

  const exit = useCallback(() => {
    const el = root.current;
    if (el) {
      scrollTo({ top: scrollY + el.getBoundingClientRect().top, behavior: "instant" });
    }
    setProgress(0);
    setSelected(null);
  }, []);

  useEffect(() => {
    if (selected === null) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") exit();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selected, exit]);

  const project = selected === null ? null : projects[selected];
  const enter = clamp((progress - 0.08) / 0.68);
  const roomVisible = clamp((progress - 0.09) / 0.25);
  const roomReady = progress > 0.68;

  return (
    <section
      ref={root}
      id="work"
      aria-label="Selected projects, five interactive gates"
      className={[styles.section, project ? styles.expanded : ""].join(" ")}
      style={{ "--travel-progress": progress, "--room-visibility": roomVisible } as CSSProperties}
    >
      <div className={styles.viewport}>
        <div className={styles.halo} aria-hidden="true" />
        <div className={styles.ceiling} aria-hidden="true" />
        <div className={styles.gallerySides} aria-hidden="true" />
        <div className={styles.floor} aria-hidden="true" />
        <div className={styles.galleryContent} data-fading={progress > 0.14 ? "true" : undefined}>
          <div className={styles.title}>
            <span>MUHAMMAD HADI / SELECTED WORK</span>
            <h2>Five gates. <em>Five worlds.</em></h2>
            <p>Choose a door to enter the experience. Or keep scrolling to explore the rest.</p>
          </div>

          <div className={styles.gates} aria-label="Project entrances">
            {projects.map((item, index) => (
              <button
                key={item.index}
                type="button"
                aria-label={"Open the " + item.name + " gate"}
                aria-pressed={selected === index}
                data-opening={selected === index ? "true" : undefined}
                className={styles.gate}
                style={{ "--accent": item.accent } as CSSProperties}
                onClick={() => {
                  if (selected !== null && selected !== index) return;
                  setSelected(index);
                }}
              >
                <span className={styles.arch}>
                  <span className={styles.doorGlow} />
                  <span className={styles.door}>
                    <span className={styles.doorNo}>{item.index.padStart(2,"0")}</span>
                    <span className={styles.logoBadge}><ProjectLogo project={item} /></span>
                    <strong>{item.name}</strong>
                    <span className={styles.category}>{item.category}</span>
                    <span className={styles.waveDecoration} />
                    <span className={styles.handle}><span /></span>
                    <span className={styles.gateAction}>ENTER PROJECT ↗</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {project && (
          <div className={styles.roomLayer} data-active={roomReady ? "true" : undefined}>
            <ProjectRoom project={project} progress={reduce ? Math.min(enter, 1) : enter} interactive={roomReady} onExit={exit} />
          </div>
        )}

        {project && (
          <div className={styles.roomHud}>
            <button type="button" onClick={exit}>← Exit room</button>
            <span>{project.name} <i /> {project.index} OF 05</span>
          </div>
        )}
        <div className={styles.help} aria-live="polite">
          {selected === null
            ? <>✦ CLICK A DOOR TO ENTER <b>·</b> SCROLL TO CONTINUE ↓</>
            : roomReady
              ? <>✦ DRAG TO LOOK AROUND <b>·</b> CLICK THE GALLERY GATE TO RETURN</>
              : <>✦ DOOR UNLOCKED <b>·</b> SCROLL TO WALK INSIDE ↓</>}
        </div>
      </div>
    </section>
  );
}
