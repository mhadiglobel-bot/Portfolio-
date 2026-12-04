"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { projects, type Project } from "@/lib/projects";
import { projectStories } from "@/lib/project-stories";
import ProjectLogo from "./ProjectLogo";
import LocalClock from "./LocalClock";
import ProjectDeck from "./ProjectDeck";
import styles from "./DoorExperience.module.css";

type Phase = "idle" | "opening" | "inside" | "closing";
const OPEN_MS = 1320;
const CLOSE_MS = 1320;

function ProjectSummary({ project, id }: { project: Project; id?: string }) {
  const highlights = projectStories[project.wordmark]?.workflow ?? project.tags;
  return (
    <div className={styles.summary} style={{ "--accent": project.accent } as CSSProperties}>
      <h3>{project.name}</h3>
      <p id={id}>{project.description}</p>
      <ul>{highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>
    </div>
  );
}

function Gate({ project, open, onEnter, register }: {
  project: Project;
  open: boolean;
  onEnter: () => void;
  register: (element: HTMLButtonElement | null) => void;
}) {
  const portalId = "gate-" + project.index;
  return (
    <div className={styles.gate} data-open={open ? "" : undefined}
      style={{ "--accent": project.accent } as CSSProperties}>
      <div className={styles.arch}>
        <div className={styles.portalInside} aria-hidden="true" />
        <div className={styles.doorLeaf} aria-hidden="true">
          <span className={styles.reeding} />
          <span className={styles.plate}>
            <span className={styles.logoBox}><ProjectLogo project={project} /></span>
            <span className={styles.gateTitle}>{project.name}</span>
          </span>
          <span className={styles.handle} />
          <span className={styles.footrail} />
        </div>
        <button ref={register} className={styles.doorSwitch} type="button"
          aria-label={"Enter " + project.name} aria-haspopup="dialog" aria-describedby={portalId + "-description"} onClick={onEnter}>
          <span className={styles.enterHint} aria-hidden="true">Click to enter</span>
        </button>
      </div>
      <div className={styles.hoverSummary} data-gate-summary>
        <ProjectSummary project={project} id={portalId + "-description"} />
      </div>
    </div>
  );
}

export default function Work() {
  const sectionRef = useRef<HTMLElement>(null);
  const gateRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const roomRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedRef = useRef<number | null>(null);
  const returnFocus = useRef<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [shift, setShift] = useState({ x: 0, y: 0, zoom: 3.4 });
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

  useEffect(() => {
    if (phase === "inside") backRef.current?.focus({ preventScroll: true });
    if (phase === "idle" && returnFocus.current !== null) {
      gateRefs.current[returnFocus.current]?.focus({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [phase]);

  const enterRoom = useCallback((index: number) => {
    if (selectedRef.current !== null) return;
    const gate = gateRefs.current[index];
    const section = sectionRef.current;
    if (!gate || !section) return;
    const rect = gate.querySelector("."+styles.arch)?.getBoundingClientRect() ?? gate.getBoundingClientRect();
    const box = section.querySelector("."+styles.gallery)?.getBoundingClientRect() ?? section.getBoundingClientRect();
    const zoom = Math.max(innerWidth / rect.width, innerHeight / rect.height) * 1.08;
    const originX = box.left + box.width / 2;
    const originY = box.top + box.height / 2;
    setShift({
      zoom,
      x: innerWidth / 2 - originX + (originX - rect.left - rect.width / 2) * zoom,
      y: innerHeight / 2 - originY + (originY - rect.top - rect.height / 2) * zoom,
    });
    selectedRef.current = index;
    setSelected(index);
    setPhase("opening");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setPhase("inside");
    }, reduceMotion ? 25 : OPEN_MS);
  }, [reduceMotion]);

  const returnToGallery = useCallback(() => {
    if (selectedRef.current === null || phase !== "inside") return;
    setPhase("closing");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      returnFocus.current = selectedRef.current;
      selectedRef.current = null;
      setSelected(null);
      setPhase("idle");
    }, reduceMotion ? 25 : CLOSE_MS);
  }, [reduceMotion, phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (selected !== null) returnToGallery();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, returnToGallery]);

  function trapRoomFocus(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href]'
    )).filter(control => !control.closest('[inert]'));
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  function moveGalleryLight(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || reduceMotion) return;
    const gallery = event.currentTarget;
    const bounds = gallery.getBoundingClientRect();
    gallery.style.setProperty("--light-x", (event.clientX - bounds.left) + "px");
    gallery.style.setProperty("--light-y", (event.clientY - bounds.top) + "px");
  }

  const project = selected === null ? null : projects[selected];
  return (
    <><section id="work" ref={sectionRef} className={styles.work} data-phase={phase}
      style={{ "--focus-scale": shift.zoom, "--focus-x": shift.x + "px", "--focus-y": shift.y + "px" } as CSSProperties}
      aria-label="Selected work. Enter a project through one of five doors.">
      
      <div className={styles.gallery} data-phase={phase} onPointerMove={moveGalleryLight}>
        <header className={styles.galleryHeader}>
          <h2>Five gates. <em>Five worlds.</em></h2>
        </header>
        <div className={styles.gates} aria-label="Choose a project" inert={phase !== "idle"}>
          {projects.map((item, index) => (
            <Gate key={item.index} project={item} open={selected === index}
              register={element => { gateRefs.current[index] = element; }}
              onEnter={() => enterRoom(index)} />
          ))}
        </div>
      </div>
      {project && createPortal(
        <div ref={roomRef} className={styles.projectLayer} data-phase={phase} data-lenis-prevent onKeyDown={trapRoomFocus}
          role="dialog" aria-modal={phase === "inside"} aria-label={project.name + " project details"}
          inert={phase !== "inside"}>
          <ProjectDeck project={project} scroller={roomRef} onBack={returnToGallery} backRef={backRef} inside={phase === "inside"}/>
        </div>, document.body
      )}

    </section><LocalClock /></>
  );
}
