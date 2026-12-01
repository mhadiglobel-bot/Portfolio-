"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import { createPortal } from "react-dom";
import { projects, type Project } from "@/lib/projects";
import ProjectLogo from "./ProjectLogo";
import styles from "./DoorExperience.module.css";

type Phase = "idle" | "opening" | "inside" | "closing";
type DetailTab = "overview" | "screens" | "details";
const OPEN_MS = 1650;
const CLOSE_MS = 1400;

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
          <span className={styles.solidLayers} aria-hidden="true">{Array.from({length:7},(_,n)=><i key={n} style={{transform:`translateZ(${-3*(n+1)}px)`}}/>)}</span>
          <span className={styles.doorBack} aria-hidden="true"/><span className={styles.hingeTop} aria-hidden="true"/><span className={styles.hingeBottom} aria-hidden="true"/>
          <span className={styles.doorFace}>
          <span className={styles.doorNumber}>{String(index + 1).padStart(2, "0")}</span>
          <span className={styles.logoBox}><ProjectLogo project={project} /></span>
          <strong className={styles.gateTitle}>{project.name}</strong>
          <span className={styles.gateType}>{project.category}</span>
          <span className={styles.linework} aria-hidden="true" />
          <span className={styles.handle} aria-hidden="true"><i /></span>
          <span className={styles.enter}>ENTER PROJECT <b>↗</b></span>
          </span>
        </span>
      </span>
      <span className={styles.underGate}>{project.tagline} <span aria-hidden="true">↗</span></span>
    </button>
  );
}

function ProjectView({ project, tab, onTabChange, onBack, backRef }: {
  project: Project; tab: DetailTab; onTabChange: (tab: DetailTab) => void;
  onBack: () => void; backRef: Ref<HTMLButtonElement>;
}) {
  const isAudixo = project.name === "Audixo";
  const features = isAudixo
    ? ["Record directly in the browser", "Trim and refine audio", "Separate vocals and instruments", "Apply creative audio effects"]
    : project.tags;
  return (
    <div className={styles.detailWrap} style={{ "--accent": project.accent } as CSSProperties}>
      <div className={styles.detailTopbar}>
        <button ref={backRef} type="button" onClick={onBack} className={styles.backButton}>
          <span aria-hidden="true">←</span> Back to five gates
        </button>
        <span className={styles.detailBreadcrumb}>SELECTED WORK <i /> {project.index} / {String(projects.length).padStart(2, "0")}</span>
      </div>
      <div className={styles.detailHeading}>
        <span className={styles.miniLabel}>BEHIND THE DOOR <b>✦</b> {project.category.toUpperCase()}</span>
        <h2>{isAudixo ? <>The future of <em>audio.</em></> : <>{project.name}<em>.</em></>}</h2>
        <p>{project.tagline}</p>
      </div>
      <div className={styles.showcase} key={tab}>
        <div className={styles.showcaseLeft}>
          <div className={styles.brandLine}><span className={styles.brandIcon}><ProjectLogo project={project}/></span><div><strong>{project.name}</strong><small>{project.year} / SELECTED PROJECT</small></div></div>
          {tab === "overview" ? <>
            <span className={styles.contentKicker}>01 / PROJECT OVERVIEW</span>
            <h3>{isAudixo ? <>Every sound has<br /><em>a story.</em></> : <>{project.tagline}</>}</h3>
            <p>{project.description}</p>
            <div className={styles.pills}>{project.tags.map(t => <span key={t}>{t}</span>)}</div>
            <a className={styles.visit} href={project.href} target="_blank" rel="noopener noreferrer">Explore live project <span>↗</span></a>
          </> : tab === "screens" ? <>
            <span className={styles.contentKicker}>02 / SCREENS GALLERY</span>
            <h3>Inside the<br /><em>interface.</em></h3>
            <p>Here is a real screenshot of {project.name}. Explore the live project to see the complete experience.</p>
            <a className={styles.visit} href={project.href} target="_blank" rel="noopener noreferrer">Open project website <span>↗</span></a>
          </> : <>
            <span className={styles.contentKicker}>03 / FEATURES & PROCESS</span>
            <h3>Built with<br /><em>purpose.</em></h3>
            <p>{project.description}</p>
            <ul className={styles.features}>{features.map(feature => <li key={feature}><span>✦</span>{feature}</li>)}</ul>
          </>}
        </div>
        <div className={styles.showcaseRight}>
          <div className={styles.imageAura} aria-hidden="true" />
          <div className={styles.browserFrame}>
            <div className={styles.browserTop}><span className={styles.browserDots}><i/><i/><i/></span><span className={styles.browserAddress}>{new URL(project.href).hostname}</span><span className={styles.browserMenu}>↗</span></div>
            <div className={styles.browserBody} data-slide={tab}><img src={project.image} alt={project.name + " actual website preview"} loading="eager" /></div>
          </div>
          <span className={styles.previewCaption}>ACTUAL PROJECT PREVIEW <i /> {project.name.toUpperCase()}</span>
        </div>
      </div>
      <div className={styles.bottomNav} role="tablist" aria-label="Explore this project">
        {([{ id: "overview", text: "Project Overview", icon: "◈" }, { id: "screens", text: "Screens Gallery", icon: "▤" }, { id: "details", text: "Features & Process", icon: "⌘" }] as const).map(item => (
          <button key={item.id} type="button" role="tab" aria-selected={tab === item.id}
            className={styles.tab} data-current={tab === item.id ? "true" : undefined}
            onClick={() => onTabChange(item.id)}><span>{item.icon}</span>{item.text}</button>
        ))}
      </div>
      <div className={styles.yearTrack} aria-label={"Project year "+project.year}><span>SELECTED WORK / PROJECT {project.index}</span><div className={styles.yearDigits}>{project.year.split("").map((digit,i)=><span key={i}><b style={{animationDelay:`${i*90}ms`}}>{digit}</b></span>)}</div><span>{project.category}</span></div><div className={styles.detailFooter}><span>MUHAMMAD HADI / {project.year}</span><button type="button" onClick={onBack}>RETURN TO GALLERY ↑</button></div>
    </div>
  );
}

export default function Work() {
  const sectionRef = useRef<HTMLElement>(null);
  const gateRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const backRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedRef = useRef<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [tab, setTab] = useState<DetailTab>("overview");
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

  const openDoor = useCallback((index: number) => {
    if (selectedRef.current !== null) return;
    const gate = gateRefs.current[index];
    const section = sectionRef.current;
    if (!gate || !section) return;
    const rect = gate.querySelector("."+styles.arch)?.getBoundingClientRect() ?? gate.getBoundingClientRect();
    const box = section.getBoundingClientRect();
    const zoom = Math.max(3.4, box.width / rect.width * 1.12);
    setShift({
      zoom,
      x: (box.left + box.width / 2 - (rect.left + rect.width / 2)) * zoom,
      y: (box.top + box.height / 2 - (rect.top + rect.height / 2)) * zoom,
    });
    setTab("overview");
    selectedRef.current = index;
    setSelected(index);
    setPhase("opening");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setPhase("inside");
      requestAnimationFrame(() => backRef.current?.focus({ preventScroll: true }));
    }, reduceMotion ? 25 : OPEN_MS);
  }, [reduceMotion]);

  const closeDoor = useCallback(() => {
    if (selectedRef.current === null || phase === "closing") return;
    setPhase("closing");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const index = selectedRef.current;
      selectedRef.current = null;
      setSelected(null);
      setPhase("idle");
      setTab("overview");
      if (index !== null) requestAnimationFrame(() => gateRefs.current[index]?.focus({ preventScroll: true }));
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
      style={{ "--focus-scale": shift.zoom, "--focus-x": shift.x + "px", "--focus-y": shift.y + "px", "--focus-x-mid": shift.x*.68 + "px", "--focus-y-mid": shift.y*.68 + "px" } as CSSProperties}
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
              active={selected === index && phase !== "idle"}
              buttonRef={element => { gateRefs.current[index] = element; }}
              onActivate={() => openDoor(index)} />
          ))}
        </div>
        <div className={styles.galleryFoot}> <span>✧ CHOOSE A DOOR TO ENTER</span> <span className={styles.separator}>✦</span> <span>SCROLL TO CONTINUE ↓</span> </div>
      </div>
      {project && createPortal(
        <div className={styles.projectLayer} data-phase={phase} data-lenis-prevent
          role="dialog" aria-modal={phase === "inside"} aria-label={project.name + " project details"}
          inert={phase !== "inside"} data-no-cursor-glow>
          <ProjectView project={project} tab={tab} onTabChange={setTab} onBack={closeDoor} backRef={backRef}/>
        </div>, document.body
      )}

    </section>
  );
}
