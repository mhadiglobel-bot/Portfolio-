"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
const ImmersiveRoom = dynamic(() => import("./ImmersiveRoom"), {ssr:false,loading:()=> <div className={styles.roomLoading}>Preparing the room…</div>});
import { projects, type Project } from "@/lib/projects";
import ProjectLogo from "./ProjectLogo";
import styles from "./DoorExperience.module.css";

type Phase = "idle" | "opening" | "inside" | "closing";
const OPEN_MS = 1280;
const CLOSE_MS = 850;

function Gate({ project, index, active, onActivate, buttonRef }: {
  project: Project; index: number; active: boolean; onActivate: () => void;
  buttonRef: (element: HTMLButtonElement | null) => void;
}) {
  return (
    <button ref={buttonRef} type="button" className={styles.gate} data-no-cursor-glow
      style={{ "--accent": project.accent } as CSSProperties}
      data-active={active ? "true" : undefined}
      aria-label={"Enter " + project.name + " project"}
      aria-pressed={active} onClick={onActivate}>
      <span className={styles.arch}>
        <span className={styles.archGlow} />
        <span className={styles.portalInside} aria-hidden="true"><span className={styles.portalDot}>✦</span></span>
        <span className={styles.doorLeaf}>
          <span className={styles.doorNumber}>{String(index + 1).padStart(2, "0")}</span>
          <span className={styles.logoBox}><ProjectLogo project={project} /></span>
          <strong className={styles.gateTitle}>{project.name}</strong>
          <span className={styles.gateType}>{project.category}</span>
          <span className={styles.linework} aria-hidden="true" />
          <span className={styles.handle} aria-hidden="true"><i /></span>
          <span className={styles.enter}>ENTER PROJECT <b>↗</b></span>
        </span>
      </span>
      <span className={styles.underGate}>{project.tagline} <span aria-hidden="true">↗</span></span>
    </button>
  );
}

export default function Work() {
  const sectionRef = useRef<HTMLElement>(null);
  const gateRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedRef = useRef<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [shift, setShift] = useState({ x: 0, y: 0 });
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);
    update(); query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);
  useEffect(() => {
    if (selected === null) return;
    const html = document.documentElement;
    const oldOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    window.dispatchEvent(new Event("portfolio:room-lock"));
    return () => { html.style.overflow = oldOverflow; window.dispatchEvent(new Event("portfolio:room-unlock")); };
  }, [selected]);

  const openDoor = useCallback((index: number) => {
    if (selectedRef.current !== null) return;
    const gate = gateRefs.current[index];
    const section = sectionRef.current;
    if (!gate || !section) return;
    const rect = gate.getBoundingClientRect();
    const box = section.getBoundingClientRect();
    const zoom = 2.55;
    setShift({
      x: (box.left + box.width / 2 - (rect.left + rect.width / 2)) * zoom,
      y: (box.top + box.height / 2 - (rect.top + rect.height / 2)) * zoom,
    });
    selectedRef.current = index;
    setSelected(index);
    setPhase("opening");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setPhase("inside");
    }, reduceMotion ? 25 : OPEN_MS);
  }, [reduceMotion]);

  const closeDoor = useCallback((where: "gallery" | "about" = "gallery") => {
    if (selectedRef.current === null || phase === "closing") return;
    setPhase("closing");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const index = selectedRef.current;
      selectedRef.current = null;
      setSelected(null);
      setPhase("idle");
        if (where === "about") { window.setTimeout(() => { const target=document.getElementById("about"); if (matchMedia("(prefers-reduced-motion: reduce)").matches) target?.scrollIntoView({behavior:"instant"}); else window.dispatchEvent(new Event("portfolio:go-about")); }, 80); }
      else if (index !== null) requestAnimationFrame(() => gateRefs.current[index]?.focus({ preventScroll: true }));
    }, reduceMotion ? 25 : CLOSE_MS);
  }, [reduceMotion, phase]);

  useEffect(() => {
    if (selected === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeDoor(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, closeDoor]);

  const project = selected === null ? null : projects[selected];
  return (
    <section id="work" ref={sectionRef} className={styles.work} data-phase={phase}
      style={{ "--focus-x": shift.x + "px", "--focus-y": shift.y + "px", "--focus-x-mid": shift.x*.68 + "px", "--focus-y-mid": shift.y*.68 + "px" } as CSSProperties}
      aria-label="Selected work. Enter a project through one of five doors.">
      <div className={styles.gallery} data-phase={phase}>
        <header className={styles.galleryHeader}>
          <span className={styles.overline}><i/> MUHAMMAD HADI / SELECTED WORK <i/></span>
          <h2>Five gates. <em>Five worlds.</em></h2>
          <p>Magic happens behind the doors. Pick a project and see what is inside.</p>
        </header>
        <div className={styles.gates} aria-label="Choose a project" inert={phase !== "idle"}>
          {projects.map((item, index) => (
            <Gate key={item.index} project={item} index={index}
              active={selected === index && phase !== "closing"}
              buttonRef={element => { gateRefs.current[index] = element; }}
              onActivate={() => openDoor(index)} />
          ))}
        </div>
        <div className={styles.galleryFoot}> <span>✧ CHOOSE A DOOR TO ENTER</span> <span className={styles.separator}>✦</span> <span>SCROLL TO CONTINUE ↓</span> </div>
      </div>
      {project && createPortal(
        <div className={styles.immersiveLayer} data-phase={phase} role="dialog" aria-modal="true" aria-label={project.name + " interactive 3D room"} data-no-cursor-glow data-lenis-prevent>
          <ImmersiveRoom key={project.index} project={project} active={phase === "inside"} onLeave={closeDoor}/>
        </div>, document.body)}
      {phase === "opening" && <div className={styles.transitionLabel} aria-hidden="true">ENTERING THE WORLD <span>✦</span></div>}
    </section>
  );
}
