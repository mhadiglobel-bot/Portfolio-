"use client";

import RollingText from "./RollingText";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { projects, type Project } from "@/lib/projects";
import { projectStories } from "@/lib/project-stories";
import ProjectLogo from "./ProjectLogo";
import LocalClock from "./LocalClock";
import ProjectDeck from "./ProjectDeck";
import styles from "./DoorExperience.module.css";

type Phase = "idle" | "opening" | "inside" | "closing";
const OPEN_MS = 830;
const CLOSE_MS = 800;

function PreviewText({ text, delay = 0 }: { text: string; delay?: number }) {
  let offset = delay;
  return (
    <span className={styles.previewText} aria-hidden="true">
      {text.split(" ").map((word, index) => (
        <span key={index}>
          {index > 0 && " "}
          <span className={styles.previewWord}>
            {Array.from(word, (character, letter) => (
              <span className={styles.previewGlyph} key={letter}
                style={{ "--type-delay": offset++ * 6 + "ms" } as CSSProperties}>{character}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

function ProjectSummary({ project }: { project: Project }) {
  const highlights = projectStories[project.wordmark]?.workflow ?? project.tags;
  let delay = project.name.length + project.description.length + 12;
  return (
    <div className={styles.summary} aria-hidden="true">
      <h3><PreviewText text={project.name} /></h3>
      <p><PreviewText text={project.description} delay={project.name.length + 5} /></p>
      <ul>{highlights.map(highlight => {
        const start = delay;
        delay += highlight.length + 6;
        return (
          <li key={highlight} style={{ "--type-delay": start * 6 + "ms" } as CSSProperties}>
            <PreviewText text={highlight} delay={start} />
          </li>
        );
      })}</ul>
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
      <span id={portalId + "-description"} className="sr-only">{project.description}</span>
      <div className={styles.hoverSummary} data-gate-summary>
        <ProjectSummary project={project} />
      </div>
    </div>
  );
}

export default function Work() {
  const sectionRef = useRef<HTMLElement>(null);
  const gateRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const backRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedRef = useRef<number | null>(null);
  const returnFocus = useRef<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [shift, setShift] = useState({ galleryX: 0, galleryY: 0, screenX: 0, screenY: 0 });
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
    const screenX = rect.left + rect.width / 2;
    const screenY = rect.top + rect.height / 2;
    setShift({ galleryX: screenX - box.left, galleryY: screenY - box.top, screenX, screenY });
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
      style={{ "--focus-x": shift.galleryX + "px", "--focus-y": shift.galleryY + "px" } as CSSProperties}
      aria-labelledby="selected-work-title">

      <div className={styles.gallery} data-phase={phase} onPointerMove={moveGalleryLight}>
        <header className={styles.galleryHeader}>
          <h2 id="selected-work-title"><RollingText>Selected</RollingText> <em><RollingText>work.</RollingText></em></h2>
        </header>
        <div className={styles.gates} aria-label="Choose a project" inert={phase !== "idle"}>
          {projects.map((item, index) => (
            <Gate key={item.index} project={item} open={selected === index && phase !== "closing"}
              register={element => { gateRefs.current[index] = element; }}
              onEnter={() => enterRoom(index)} />
          ))}
        </div>
      </div>
      {project && createPortal(
        <div className={styles.projectLayer} data-phase={phase} data-lenis-prevent onKeyDown={trapRoomFocus}
          style={{ "--portal-x": shift.screenX + "px", "--portal-y": shift.screenY + "px" } as CSSProperties}
          role="dialog" aria-modal={phase === "inside"} aria-label={project.name + " project details"}>
          <ProjectDeck project={project} onBack={returnToGallery} backRef={backRef} inside={phase === "inside"}/>
        </div>, document.body
      )}

    </section><LocalClock /></>
  );
}
