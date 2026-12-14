"use client";

import { useEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import Image from "next/image";
import type { Project } from "@/lib/projects";
import { projectStories } from "@/lib/project-stories";
import { projectWalkthroughs } from "@/lib/project-walkthroughs";
import ProjectLogo from "./ProjectLogo";
import RollingText from "./RollingText";
import styles from "./ProjectDeck.module.css";

const overviewFilms: Record<string, string> = { AU: "audixo", RB: "urbusiness", AR: "alden", MI: "mirfaq" };
const slideDuration = 11500;
const number = (index: number) => String(index + 1).padStart(2, "0");

function ProjectScreen({ src, poster, title, active, overview, onPlayback }: {
  src: string; poster?: string; title: string; active: boolean; overview: boolean;
  onPlayback: (playing: boolean) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (!active) video.current?.pause();
  }, [active]);

  return (
    <figure className={styles.player}>
      <div className={styles.monitor}>
        <div className={styles.display} data-overview={overview || undefined}>
          {poster && !started && (
            <Image src={poster} alt="" fill sizes="(max-width: 750px) 94vw, 58vw" className={styles.poster} />
          )}
          {(active || started) && !unavailable && (
            <video ref={video} src={src} aria-label={title + " walkthrough"} playsInline muted loop
              preload="metadata" data-playing={started || undefined}
              onPlay={() => { setPlaying(true); setStarted(true); onPlayback(true); }}
              onPause={() => { setPlaying(false); onPlayback(false); }}
              onError={() => { setUnavailable(true); setStarted(false); onPlayback(false); }} />
          )}
          {unavailable && !poster && <p role="status">Preview unavailable.</p>}
        </div>
        <div className={styles.bezel}>
          <figcaption><span aria-hidden="true" />{title}</figcaption>
          {!unavailable && <button type="button" onClick={() => {
            const player = video.current;
            if (!player) return;
            if (player.paused) void player.play().catch(() => setUnavailable(true));
            else player.pause();
          }}>
            {playing ? "Pause preview" : "Play preview"}
          </button>}
        </div>
      </div>
    </figure>
  );
}

export default function ProjectDeck({ project, backRef, onBack, inside }: {
  project: Project;
  backRef: Ref<HTMLButtonElement>;
  onBack: () => void;
  inside: boolean;
}) {
  const [sequence, setSequence] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const [reading, setReading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [foreground, setForeground] = useState(true);
  const story = projectStories[project.wordmark];
  const chapters = projectWalkthroughs[project.wordmark] ?? [];
  const slides = [{
    id: project.wordmark, label: "Overview", title: project.name, purpose: story.purpose,
    href: project.href, details: story.workflow, result: story.value, poster: project.image,
    src: "/projects/demos/" + overviewFilms[project.wordmark] + ".mp4",
  }, ...chapters.map(chapter => ({
    ...chapter, href: new URL(chapter.path, project.href).href,
    result: "", poster: "/projects/stills/" + chapter.id + ".webp",
    src: "/projects/demos/chapters/" + chapter.id + ".mp4",
  }))];

  const active = sequence % slides.length;

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setAutoplay(!preference.matches);
    const updateVisibility = () => setForeground(!document.hidden);
    updateMotion();
    updateVisibility();
    preference.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      preference.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!autoplay || !inside || !foreground || reading || playing) return;
    const timer = window.setTimeout(() => setSequence(current => current + 1), slideDuration);
    return () => clearTimeout(timer);
  }, [sequence, autoplay, inside, foreground, reading, playing]);

  function goTo(index: number) {
    setReading(false);
    setPlaying(false);
    setSequence(current => current + (index - current % slides.length + slides.length) % slides.length);
  }

  return (
    <div className={styles.track} inert={!inside} style={{ "--accent": project.accent } as CSSProperties}>
      <header className={styles.bar}>
        <div className={styles.identity}>
          <span className={styles.brandMark}><ProjectLogo project={project} /></span>
          <strong>{project.name}</strong>
        </div>
        <nav className={styles.progress} aria-label="Project slides">
          <span className={styles.count} aria-live={autoplay ? "off" : "polite"}>{number(active)} / {number(slides.length - 1)}</span>
          <div className={styles.rail}>
            {slides.map((slide, index) => (
              <button key={slide.id} type="button" aria-label={slide.label} title={slide.label}
                aria-current={index === active ? "step" : undefined} onClick={() => goTo(index)}>
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
          <button type="button" className={styles.auto} onClick={() => setAutoplay(current => !current)}
            aria-label={autoplay ? "Pause automatic slides" : "Play automatic slides"}
            title={autoplay ? "Pause automatic slides" : "Play automatic slides"}>
            <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
              {autoplay ? <path d="M5.5 4h3v12h-3zm6 0h3v12h-3z" /> : <path d="M6 4v12l10-6z" />}
            </svg>
          </button>
        </nav>
        <button type="button" ref={backRef} className={styles.close} onClick={onBack}>Back to gallery</button>
      </header>

      <div className={styles.stage}>
        <div className={styles.stack} aria-label={project.name + " case study"}>
          {slides.map((slide, index) => {
            const depth = (active - index + slides.length) % slides.length;
            const shown = depth === 0;
            const stacked = depth <= 3 && depth <= sequence;
            return (
              <article key={slide.id} data-slide-card data-current={shown || undefined}
                data-arriving={shown && sequence > 0 || undefined} data-stacked={stacked || undefined}
                style={{ "--depth": depth } as CSSProperties}
                aria-label={slide.title} aria-hidden={!shown} className={styles.card} inert={!shown}
                onFocus={() => setReading(true)}
                onBlur={event => {
                  if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setReading(false);
                }}>
                <div className={styles.panel}>
                  <header className={styles.panelTop}>
                    <span>{index === 0 ? project.category : slide.label}</span>
                    <span aria-hidden="true">{number(index)} / {number(slides.length - 1)}</span>
                  </header>
                  <div className={styles.caseBody}>
                    <div className={styles.copy}>
                      <h2 id={"chapter-" + slide.id}><RollingText>{slide.title}</RollingText></h2>
                      <p>{slide.purpose}</p>
                      <ul>{slide.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
                      {slide.result && <p className={styles.result}>{slide.result}</p>}
                      <a className={styles.visit} href={slide.href} target="_blank" rel="noreferrer">
                        {index === 0 ? "Visit the live project" : "Open this feature"} <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                    <ProjectScreen src={slide.src} poster={slide.poster} title={index === 0 ? "Site overview" : slide.label}
                      active={inside && shown} overview={index === 0} onPlayback={setPlaying} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
