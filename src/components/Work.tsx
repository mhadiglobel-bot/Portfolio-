"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import { createPortal } from "react-dom";
import { projects, type Project } from "@/lib/projects";
import ProjectLogo from "./ProjectLogo";
import styles from "./DoorExperience.module.css";

type Phase = "idle" | "opening" | "inside" | "closing";
const OPEN_MS = 1650;
const CLOSE_MS = 1750;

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
          <span className={styles.doorEdge} aria-hidden="true"/>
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

const workflows: Record<string,string[]> = {
  Audixo: ["Record or import a track", "Trim audio or separate vocals and instruments", "Apply effects and export the result"],
  "Rank Ur Business": ["Search for a business", "Narrow results with filters", "Open a listing to review its details"],
  "Alden Rovell": ["Browse jewellery, footwear and lifestyle collections", "Review product details", "Continue shopping from the storefront"],
  "Mirfaq International": ["Choose a transport service", "Review options for the journey", "Submit a transport or package enquiry"],
  "Genzio AI": ["Organize inboxes and leads", "Set up an outreach sequence", "Manage follow-ups from one workflow"],
};

function ProjectView({ project, onBack, backRef }: {
  project: Project; onBack: () => void; backRef: Ref<HTMLButtonElement>;
}) {
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cards = content.current?.querySelectorAll("[data-project-card]");
    if (!cards || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.setAttribute("data-arrived", "");
        observer.unobserve(entry.target);
      }
    }, {threshold: .18});
    cards.forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, []);
  return <div ref={content} className={styles.detailWrap} style={{"--accent":project.accent} as CSSProperties}>
    <div className={styles.detailTopbar}>
      <button ref={backRef} type="button" onClick={onBack} className={styles.backButton}>← Back to five gates</button>
    </div>
    <div className={styles.detailHeading}><h2>{project.name}<em>.</em></h2><p>{project.tagline}</p></div>
    <article className={styles.showcase} data-project-card>
      <div className={styles.showcaseLeft}>
        <div className={styles.brandIcon}><ProjectLogo project={project}/></div>
        <h3>{project.tagline}</h3><p>{project.description}</p>
        <a className={styles.visit} href={project.href} target="_blank" rel="noopener noreferrer">Explore live project ↗</a>
      </div>
      <div className={styles.showcaseRight}>
        <div className={styles.browserFrame}>
          <div className={styles.browserTop}>{new URL(project.href).hostname}</div>
          <div className={styles.browserBody}><img src={project.image} alt={project.name+" website"} loading="eager"/></div>
        </div>
      </div>
    </article>
    <article className={styles.roomCard} data-project-card>
      <div><h3>What you can do</h3><p>{project.name} brings these parts of the workflow together.</p></div>
      <ol className={styles.flow}>{(workflows[project.name] ?? project.tags).map(step=><li key={step}>{step}</li>)}</ol>
    </article>
    <article className={styles.roomCard} data-project-card>
      <div><h3>Explore the project</h3><p>Open {project.name} to try the live experience.</p></div>
      <a className={styles.visit} href={project.href} target="_blank" rel="noreferrer">Visit {project.name} ↗</a>
    </article>
    <div className={styles.detailFooter}><button type="button" onClick={onBack}>Return to gallery ↑</button></div>
  </div>;
}

function YearMotion() {
  const root = useRef<HTMLElement>(null);
  const [year, setYear] = useState(2025);
  const latest=2027;
  useEffect(() => {
    const node=root.current;
    if(!node)return;
    const update=()=>{
      const rect=node.getBoundingClientRect();
      const progress=Math.max(0,Math.min(1,(innerHeight*.85-rect.top)/(innerHeight*.43)));
      setYear(2025+Math.floor(progress*2+.00001));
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
    </div></div>
  </section>;
}

export default function Work() {
  const sectionRef = useRef<HTMLElement>(null);
  const gateRefs = useRef<Array<HTMLButtonElement | null>>([]);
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

  const openDoor = useCallback((index: number) => {
    if (selectedRef.current !== null) return;
    const gate = gateRefs.current[index];
    const section = sectionRef.current;
    if (!gate || !section) return;
    const rect = gate.querySelector("."+styles.arch)?.getBoundingClientRect() ?? gate.getBoundingClientRect();
    const box = section.querySelector("."+styles.gallery)?.getBoundingClientRect() ?? section.getBoundingClientRect();
    const zoom = Math.max(3.4, box.width / rect.width * 1.12);
    setShift({
      zoom,
      x: (box.left + box.width / 2 - (rect.left + rect.width / 2)) * zoom,
      y: (box.top + box.height / 2 - (rect.top + rect.height / 2)) * zoom,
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

  const closeDoor = useCallback(() => {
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
    if (selected === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeDoor(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, closeDoor]);

  const project = selected === null ? null : projects[selected];
  return (
    <><section id="work" ref={sectionRef} className={styles.work} data-phase={phase}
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
          <ProjectView project={project} onBack={closeDoor} backRef={backRef}/>
        </div>, document.body
      )}

    </section><YearMotion/></>
  );
}
