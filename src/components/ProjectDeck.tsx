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

  const chapterContent = [
    <><div><p>{project.category}</p><h2>{project.name}</h2><p>{project.description}</p></div>
      <img src={project.image} alt={project.name + " website preview"} /></>,
    <><h2>Why {project.name} exists</h2><p>{story?.purpose ?? project.description}</p></>,
    <><h2>{project.tagline}</h2><p>{story?.build ?? project.description}</p></>,
    <><h2>How it works</h2><ol>{(story?.workflow ?? project.tags).map(step => <li key={step}>{step}</li>)}</ol></>,
    <><h2>What it makes easier</h2><div><p>{story?.value ?? project.description}</p>
      <a className={styles.visit} href={project.href} target="_blank" rel="noreferrer">Open {project.name} ↗</a></div></>,
  ];

  return <div ref={chapters} className={styles.track} style={{"--accent":project.accent} as CSSProperties}>
    <div className={styles.stage}>
      <header className={styles.bar}>
        <span>{project.wordmark} <span aria-hidden="true">/</span> {project.name}</span>
        <button ref={backRef} type="button" onClick={onBack}><span aria-hidden="true">← </span>Back to gallery</button>
      </header>
      <div className={styles.stack} aria-label={project.name + " project chapters"}>
        {chapterContent.map((content,index) => <article key={chapterTitles[index]} className={styles.card}
          inert={active !== index} data-current={active === index ? "" : undefined}
          style={{"--index":index} as CSSProperties}>
          <div className={styles.chapterLabel}>
            <span className={styles.mark}><ProjectLogo project={project}/></span>
            <span>{chapterTitles[index]}</span>
          </div>
          <div className={styles.content}>{content}</div>
        </article>)}
      </div>
      <nav className={styles.chapters} aria-label="Project chapters">
        {chapterTitles.map((title,index) => <button type="button" key={title}
          aria-current={index === active ? "step" : undefined} onClick={() => showChapter(index)}>{title}</button>)}
      </nav>
    </div>
  </div>;
}
