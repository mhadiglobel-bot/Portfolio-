"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type Ref, type RefObject } from "react";
import type { Project } from "@/lib/projects";
import { projectStories } from "@/lib/project-stories";
import ProjectLogo from "./ProjectLogo";
import styles from "./ProjectDeck.module.css";

const chapterTitles = ["Overview", "Purpose", "What I built", "Workflow", "Value"];

function DemoMonitor({ project, visible }: { project: Project; visible: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const pauseRequested = useRef(false);
  const film = { AU: "audixo", RB: "urbusiness", AR: "alden", MI: "mirfaq", GZ: "genzio" }[project.wordmark];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (visible && !motion.matches && !pauseRequested.current) void video.play().catch(() => {});
      else video.pause();
    };
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, [visible]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    pauseRequested.current = !video.paused;
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  }

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const monitor = event.currentTarget;
    const rect = monitor.getBoundingClientRect();
    monitor.style.setProperty("--tilt-x", ((.5 - (event.clientY - rect.top) / rect.height) * 11) + "deg");
    monitor.style.setProperty("--tilt-y", (((event.clientX - rect.left) / rect.width - .5) * 12) + "deg");
  }

  return (
    <div className={styles.monitor} onPointerMove={tilt}>
      <figure className={styles.preview}>
        <figcaption><i aria-hidden="true"/>{new URL(project.href).hostname}</figcaption>
        {film && !failed ? (
          <video ref={videoRef} src={"/projects/demos/" + film + ".mp4"} poster={project.image}
            aria-label={project.name + " website walkthrough"} muted loop playsInline preload="none"
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)}/>
        ) : <img src={project.image} alt={project.name + " website preview"}/>}
        {film && !failed && <button type="button" className={styles.play} onClick={togglePlayback}
          aria-label={(playing ? "Pause" : "Play") + " project walkthrough"}>
          <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span>
        </button>}
      </figure>
      <span className={styles.monitorFoot} aria-hidden="true" />
    </div>
  );
}

export default function ProjectDeck({ project, scroller, backRef, onBack, inside }: {
  project: Project;
  scroller: RefObject<HTMLDivElement | null>;
  backRef: Ref<HTMLButtonElement>;
  onBack: () => void;
  inside: boolean;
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
    { title: project.name, copy: project.description, visual: <DemoMonitor project={project} visible={inside && active === 0}/> },
    { title: story?.headings[0] ?? "Why it exists", copy: story?.purpose ?? project.description, visual:
      <div className={styles.statement}><ProjectLogo project={project}/><strong>{project.tagline}</strong></div>,
    },
    { title: story?.headings[1] ?? "What I built", copy: story?.build ?? project.description, visual:
      <ul className={styles.deliverables}>{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>,
    },
    { title: story?.headings[2] ?? "How it works", copy: null, visual:
      <ol className={styles.workflow}>{workflow.map(step => <li key={step}>{step}</li>)}</ol>,
    },
    { title: story?.headings[3] ?? "What it makes easier", copy: story?.value ?? project.description, visual:
      <a className={styles.destination} href={project.href} target="_blank" rel="noreferrer">
        <span className={styles.destinationMark}><ProjectLogo project={project}/></span>
        <span><strong>Open {project.name}</strong><small>{new URL(project.href).hostname}</small></span>
        <span aria-hidden="true">↗</span>
      </a>,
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
                {index === 0 && <a className={styles.visit} href={project.href} target="_blank" rel="noreferrer">Visit live site <span aria-hidden="true">↗</span></a>}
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
