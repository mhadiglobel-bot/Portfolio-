"use client";

import { useEffect, useRef, useState, type CSSProperties, type Ref, type RefObject } from "react";
import Image from "next/image";
import type { Project } from "@/lib/projects";
import { projectStories } from "@/lib/project-stories";
import { projectWalkthroughs } from "@/lib/project-walkthroughs";
import ProjectLogo from "./ProjectLogo";
import RollingText from "./RollingText";
import styles from "./ProjectDeck.module.css";

const overviewFilms: Record<string, string> = { AU: "audixo", RB: "urbusiness", AR: "alden", MI: "mirfaq" };
const number = (index: number) => String(index + 1).padStart(2, "0");

function ProjectScreen({ src, poster, title, active, overview }: {
  src: string; poster?: string; title: string; active: boolean; overview: boolean;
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
              onPlay={() => { setPlaying(true); setStarted(true); }} onPause={() => setPlaying(false)}
              onError={() => { setUnavailable(true); setStarted(false); }} />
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

export default function ProjectDeck({ project, scroller, backRef, onBack, inside }: {
  project: Project;
  scroller: RefObject<HTMLDivElement | null>;
  backRef: Ref<HTMLButtonElement>;
  onBack: () => void;
  inside: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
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

  useEffect(() => {
    const room = scroller.current;
    const root = track.current;
    if (!room || !root) return;
    const anchors = [...root.querySelectorAll<HTMLElement>("[data-slide-anchor]")];
    const cards = [...root.querySelectorAll<HTMLElement>("[data-slide-card]")];
    let frame = 0;

    function update() {
      frame = 0;
      if (!room) return;
      const readingLine = room.getBoundingClientRect().top + room.clientHeight * .38;
      const index = anchors.findLastIndex(anchor => anchor.getBoundingClientRect().top <= readingLine);
      setActive(room.scrollTop >= room.scrollHeight - room.clientHeight - 2 ? cards.length - 1 : Math.max(0, index));
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(entries => {
      for (const { target, borderBoxSize } of entries) {
        if (target instanceof HTMLElement && target.hasAttribute("data-slide-card")) {
          const height = borderBoxSize[0]?.blockSize ?? target.offsetHeight;
          target.style.setProperty("--card-height", height + "px");
        }
      }
      schedule();
    });

    room.addEventListener("scroll", schedule, { passive: true });
    observer.observe(room);
    cards.forEach(card => observer.observe(card));
    update();

    return () => {
      cancelAnimationFrame(frame);
      room.removeEventListener("scroll", schedule);
      observer.disconnect();
    };
  }, [scroller]);

  function goTo(index: number) {
    const room = scroller.current;
    const anchor = track.current?.querySelector<HTMLElement>('[data-slide-anchor="' + index + '"]');
    if (!room || !anchor) return;
    room.scrollTo({
      top: index === 0 ? 0 : room.scrollTop + anchor.getBoundingClientRect().top - room.getBoundingClientRect().top - 105,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <div className={styles.track} inert={!inside} style={{ "--accent": project.accent } as CSSProperties}>
      <header className={styles.bar}>
        <div className={styles.identity}>
          <span className={styles.brandMark}><ProjectLogo project={project} /></span>
          <strong>{project.name}</strong>
        </div>
        <nav className={styles.progress} aria-label="Project slides">
          <span className={styles.count} aria-live="polite">{number(active)} / {number(slides.length - 1)}</span>
          <div className={styles.rail}>
            {slides.map((slide, index) => (
              <button key={slide.id} type="button" aria-label={slide.label} title={slide.label}
                aria-current={index === active ? "step" : undefined} onClick={() => goTo(index)}>
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
        </nav>
        <button type="button" ref={backRef} className={styles.close} onClick={onBack}>Back to gallery</button>
      </header>

      <div ref={track} className={styles.stack} aria-label={project.name + " case study"}>
        {slides.map((slide, index) => (
          <div className={styles.chapter} key={slide.id} style={{ "--index": index } as CSSProperties}>
            <div data-slide-anchor={index} className={styles.anchor} />
            <article data-slide-card data-current={active === index || undefined}
              data-depth={index < active ? Math.min(2, active - index) : undefined}
              aria-labelledby={"chapter-" + slide.id} className={styles.card} inert={active !== index}>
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
                    active={inside && active === index} overview={index === 0} />
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </div>
  );
}
