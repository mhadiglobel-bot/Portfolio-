"use client";

import { useEffect, useRef, useState, type CSSProperties, type Ref, type RefObject } from "react";
import type { Project } from "@/lib/projects";
import { projectStories } from "@/lib/project-stories";
import ProjectLogo from "./ProjectLogo";
import styles from "./ProjectDeck.module.css";

const chapterTitles = ["Overview", "Purpose", "What I built", "Workflow", "Value"];

export default function ProjectDeck({ project, scroller, backRef, onBack }: {
  project: Project;
  scroller: RefObject<HTMLDivElement | null>;
  backRef: Ref<HTMLButtonElement>;
  onBack: () => void;
}) {
  const chapters = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const story = projectStories[project.wordmark];

  useEffect(() => {
    const room = scroller.current;
    const track = chapters.current;
    if (!room || !track) return;
    let frame = 0;
    const update = () => {
      const distance = Math.max(1, track.offsetHeight - room.clientHeight);
      const position = Math.max(0, Math.min(1, room.scrollTop / distance)) * (chapterTitles.length - 1);
      track.style.setProperty("--position", String(position));
      setActive(Math.round(position));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    room.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      room.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [scroller]);

  function showChapter(index: number) {
    const room = scroller.current;
    const track = chapters.current;
    if (!room || !track) return;
    room.scrollTo({
      top: index / (chapterTitles.length - 1) * (track.offsetHeight - room.clientHeight),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  const workflow = story?.workflow ?? project.tags;
  const chapterContent = [
    { title: project.name, copy: project.description, visual:
      <div className={styles.monitor}>
        <figure className={styles.preview}>
          <figcaption>{new URL(project.href).hostname}</figcaption>
          <img src={project.image} alt={project.name + " website preview"}/>
        </figure>
        <span className={styles.monitorFoot} aria-hidden="true" />
      </div>,
    },
    { title: "Why it exists", copy: story?.purpose ?? project.description, visual:
      <div className={styles.statement}><ProjectLogo project={project}/><strong>{project.tagline}</strong></div>,
    },
    { title: "What I built", copy: story?.build ?? project.description, visual:
      <ul className={styles.deliverables}>{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>,
    },
    { title: "How it works", copy: null, visual:
      <ol className={styles.workflow}>{workflow.map(step => <li key={step}>{step}</li>)}</ol>,
    },
    { title: "What it makes easier", copy: story?.value ?? project.description, visual:
      <a className={styles.visit} href={project.href} target="_blank" rel="noreferrer">Open {project.name} <span aria-hidden="true">↗</span></a>,
    },
  ];

  return (
    <div ref={chapters} className={styles.track} style={{"--accent":project.accent} as CSSProperties}>
      <div className={styles.stage}>
        <header className={styles.bar}>
          <span>{project.name}</span>
          <button ref={backRef} type="button" onClick={onBack}><span aria-hidden="true">← </span>Back to gallery</button>
        </header>
        <div className={styles.stack} aria-label={project.name + " project chapters"}>
          <div className={styles.backing} aria-hidden="true"><i/><i/><i/></div>
          {chapterContent.map(({title,copy,visual},index) => (
            <article key={chapterTitles[index]} className={styles.card}
              inert={active !== index} data-current={active === index ? "" : undefined}
              style={{"--index":index} as CSSProperties}>
              <div className={styles.copy}>
                <span className={styles.category}>{index === 0 ? project.category : chapterTitles[index]}</span>
                <h2>{title}</h2>
                {copy ? <p>{copy}</p> : null}
              </div>
              <div className={styles.visual}>{visual}</div>
            </article>
          ))}
        </div>
        <nav className={styles.progress} aria-label="Project slides">
          <span aria-hidden="true">{String(active + 1).padStart(2,"0")} / {String(chapterTitles.length).padStart(2,"0")}</span>
          <div className={styles.rail}>
            {chapterTitles.map((title,index) => (
              <button type="button" key={title} aria-label={title} title={title}
                aria-current={index === active ? "step" : undefined} onClick={() => showChapter(index)}>
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
          <span className={styles.hint}>{active === chapterTitles.length - 1 ? "End of project" : "Scroll to continue ↓"}</span>
        </nav>
      </div>
    </div>
  );
}
