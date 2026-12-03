"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { projects, type Project } from "@/lib/projects";
import { projectStories } from "@/lib/project-stories";
import ProjectLogo from "./ProjectLogo";
import { LocalTime } from "./PortfolioTime";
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

function Gate({ project, open, onToggle, onEnter, register }: {
  project: Project;
  open: boolean;
  onToggle: () => void;
  onEnter: () => void;
  register: (element: HTMLButtonElement | null) => void;
}) {
  const portalId = "gate-" + project.index;
  return (
    <div className={styles.gate} data-no-cursor-glow data-open={open ? "" : undefined}
      style={{ "--accent": project.accent } as CSSProperties}>
      <div className={styles.arch}>
        <div id={portalId} className={styles.portalInside} inert={!open} aria-hidden={!open}>
          {open ? <img className={styles.portalPreview} src={project.image} alt="" /> : null}
          <span className={styles.portalName}>{project.name}</span>
          <span className={styles.portalType}>{project.tagline}</span>
          <button className={styles.enterProject} type="button" onClick={onEnter}>Enter project <span aria-hidden="true">↗</span></button>
        </div>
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
          aria-label={(open ? "Close " : "Open ") + project.name + " door"}
          aria-controls={portalId} aria-describedby={portalId + "-description"} aria-expanded={open} onClick={onToggle}>
          {open ? <span aria-hidden="true">×</span> : null}
        </button>
      </div>
      <div className={styles.hoverSummary} data-gate-summary>
        <ProjectSummary project={project} id={portalId + "-description"} />
      </div>
    </div>
  );
}

function YearMotion() {
  const root = useRef<HTMLElement>(null);
  const [year, setYear] = useState(2020);
  const latest=2027;
  useEffect(() => {
    const node=root.current;
    if(!node)return;
    const update=()=>{
      const rect=node.getBoundingClientRect();
      const progress=Math.max(0,Math.min(1,(innerHeight*.85-rect.top)/(innerHeight*.43)));
      setYear(2020+Math.floor(progress*(latest-2020)+.00001));
    };
    update();
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("resize",update);
    return ()=>{window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
  },[latest]);
  const displayed=Math.min(year,latest);
  return <section ref={root} className={styles.years} aria-label="Selected work through the years">
    <div className="container-x"><h2>Through the years</h2><div className={styles.yearRoll} aria-hidden="true">
      {String(displayed).split("").map((digit,index)=><span key={index}><b key={digit}>{digit}</b></span>)}
    </div><LocalTime /></div>
  </section>;
}

export default function Work() {
  const sectionRef = useRef<HTMLElement>(null);
  const gateRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const roomRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedRef = useRef<number | null>(null);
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
      requestAnimationFrame(() => backRef.current?.focus({ preventScroll: true }));
    }, reduceMotion ? 25 : OPEN_MS);
  }, [reduceMotion]);

  const returnToGallery = useCallback(() => {
    if (selectedRef.current === null || phase !== "inside") return;
    setPhase("closing");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const index = selectedRef.current;
      selectedRef.current = null;
      setSelected(null);
      setPhase("idle");
      if (index !== null) requestAnimationFrame(() => gateRefs.current[index]?.focus({ preventScroll: true }));
    }, reduceMotion ? 25 : CLOSE_MS);
  }, [reduceMotion, phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (selected !== null) returnToGallery();
      else setOpenIndex(null);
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
            <Gate key={item.index} project={item} open={openIndex === index}
              register={element => { gateRefs.current[index] = element; }}
              onToggle={() => setOpenIndex(current => current === index ? null : index)}
              onEnter={() => enterRoom(index)} />
          ))}
        </div>
        {openIndex !== null && <div className={styles.touchSummary}>
          <ProjectSummary project={projects[openIndex]} />
        </div>}
        <p className={styles.galleryFoot}>Open a door to explore a project.</p>
      </div>
      {project && createPortal(
        <div ref={roomRef} className={styles.projectLayer} data-phase={phase} data-lenis-prevent onKeyDown={trapRoomFocus}
          role="dialog" aria-modal={phase === "inside"} aria-label={project.name + " project details"}
          inert={phase !== "inside"} data-no-cursor-glow>
          <ProjectDeck project={project} scroller={roomRef} onBack={returnToGallery} backRef={backRef} inside={phase === "inside"}/>
        </div>, document.body
      )}

    </section><YearMotion/></>
  );
}
