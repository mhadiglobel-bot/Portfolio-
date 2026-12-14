"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { projects } from "@/lib/projects";
import ProjectLogo from "./ProjectLogo";
import RollingText from "./RollingText";
import styles from "./PortfolioTour.module.css";

const stops = [
  {
    label: "Work", title: "Four products, four problems to solve", href: "#work",
    description: "Step into each project to see the interface, the decisions behind it and how the finished product works.",
  },
  {
    label: "Skills", title: "From interface to infrastructure", href: "#expertise",
    description: "See how I take a design through development, connect it to data and keep the deployed site running.",
  },
  {
    label: "Build", title: "See what the code draws", href: "#approach",
    description: "Watch short pieces of code turn into ribbons, particle fields and other animated studies.",
  },
  {
    label: "Process", title: "Move from a brief to a release", href: "#process",
    description: "See the steps I use to turn an early idea into a tested website or application.",
  },
  {
    label: "About", title: "Meet Muhammad Hadi", href: "#about",
    description: "I design and develop websites, storefronts and web apps. My work spans the first prototype, the data behind it and the release.",
  },
] as const;

const skillPreview = ["UI/UX Design", "Full-Stack Development", "Database Management", "Hosting & Maintenance"];

export default function PortfolioTour() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const [selectedProject, setSelectedProject] = useState(0);
  const stop = stops[active];
  const projectPreview = projects[selectedProject];

  function open() {
    setActive(0);
    setSelectedProject(0);
    dialog.current?.showModal();
  }

  function goTo(index: number) {
    setActive(Math.max(0, Math.min(stops.length - 1, index)));
  }

  return (
    <>
      <button type="button" className="btn btn-primary" aria-haspopup="dialog" onClick={open}>
        <svg aria-hidden="true" viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="2.5" y="3.5" width="15" height="11" rx="2" /><path d="M10 14.5v3m-3 0h6m-4.5-11 3.5 2.5-3.5 2.5z" />
        </svg>
        Portfolio tour
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="portfolio-tour-title" data-lenis-prevent
        onKeyDown={event => {
          if ((event.target instanceof HTMLElement && event.target.closest("[data-project-picker]")) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            goTo(active + (event.key === "ArrowRight" ? 1 : -1));
          }
        }}>
        <header className={styles.header}>
          <h2 id="portfolio-tour-title">Portfolio tour</h2>
          <button type="button" autoFocus className={styles.close} aria-label="Close portfolio tour" onClick={() => dialog.current?.close()}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="m5 5 10 10M15 5 5 15" /></svg>
          </button>
        </header>
        <nav className={styles.stops} aria-label="Tour stops">
          {stops.map((item, index) => (
            <button type="button" key={item.label} aria-current={index === active ? "step" : undefined}
              onClick={() => goTo(index)}>{item.label}</button>
          ))}
        </nav>
        <article className={styles.scene} key={stop.href}>
          <div className={styles.copy}>
            <div aria-live="polite">
              <h3><RollingText>{stop.title}</RollingText></h3>
              <p>{stop.description}</p>
            </div>
            <a className={styles.visit} href={stop.href} onClick={() => dialog.current?.close()}>
              Go to {stop.label === "Build" ? "Inside the Build" : stop.label} <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className={styles.preview}>
            {stop.label === "Work" && (
              <div className={styles.work}>
                <figure className={styles.workShot} key={projectPreview.wordmark}>
                  <Image src={projectPreview.image} alt={projectPreview.name + " interface"} fill
                    sizes="(max-width: 640px) 82vw, 420px" />
                  <figcaption>{projectPreview.name}</figcaption>
                </figure>
                <div className={styles.projectPicker} data-project-picker aria-label="Choose a project preview" role="group">
                  {projects.map((project, index) => (
                    <button key={project.wordmark} type="button" aria-label={project.name}
                      aria-pressed={selectedProject === index} onClick={() => setSelectedProject(index)}>
                      <ProjectLogo project={project} />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {stop.label === "Skills" && (
              <ul className={styles.skills}>
                {skillPreview.map(skill => <li key={skill}><span aria-hidden="true" />{skill}</li>)}
              </ul>
            )}
            {stop.label === "Build" && (
              <svg className={styles.ribbons} viewBox="0 0 320 200" aria-hidden="true" fill="none">
                {Array.from({ length: 15 }, (_, row) => (
                  <path key={row} pathLength="1" d={`M8 ${48 + row * 6} C110 ${38 + row * 9} 182 ${187 - row * 9} 312 ${154 - row * 7}`} />
                ))}
              </svg>
            )}
            {stop.label === "Process" && (
              <ol className={styles.skills}>
                {["Design the flow", "Build and connect", "Test and ship"].map(step => (
                  <li key={step}><span aria-hidden="true" />{step}</li>
                ))}
              </ol>
            )}
            {stop.label === "About" && (
              <Image className={styles.portrait} src="/hadi-cutout.webp" alt="Muhammad Hadi" width={320} height={320} />
            )}
          </div>
        </article>
        <div className={styles.controls}>
          <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0}>← Previous</button>
          <span>{active + 1} of {stops.length}</span>
          {active < stops.length - 1 ? (
            <button type="button" onClick={() => goTo(active + 1)}>Next →</button>
          ) : <button type="button" onClick={() => goTo(0)}>Restart ↺</button>}
        </div>
      </dialog>
    </>
  );
}
