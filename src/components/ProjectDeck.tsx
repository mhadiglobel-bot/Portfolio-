"use client";

import RollingText from "./RollingText";

import { useEffect, useRef, useState, type CSSProperties, type Ref, type RefObject } from "react";
import type { Project } from "@/lib/projects";
import { projectWalkthroughs, type Walkthrough } from "@/lib/project-walkthroughs";
import { recordedWalkthroughs } from "@/lib/walkthrough-media";
import ProjectLogo from "./ProjectLogo";
import styles from "./ProjectDeck.module.css";

type Media = { src: string; label: string; thumbnail?: string };
const publicFeatureClips = new Set(["genzio-email-automation", "genzio-campaigns", "genzio-analytics", "genzio-ai-chat"]);
const overviewFilms: Record<string, string> = { AU: "audixo", RB: "urbusiness", AR: "alden", MI: "mirfaq", GZ: "genzio" };
const sectionNumber = (index: number) => String(index + 1).padStart(2, "0");

function DemoPlayer({ media, title, running }: { media: Media; title: string; running: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const paused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (running && !paused.current && !preference.matches) void player.play().catch(() => {});
      else player.pause();
    };
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, [running]);

  function toggle() {
    if (!video.current) return;
    paused.current = !video.current.paused;
    if (paused.current) video.current.pause();
    else void video.current.play().catch(() => {});
  }

  return (
    <figure className={styles.player}>
      <div className={styles.monitor}>
        <div className={styles.display}>
          {unavailable ? (
            media.thumbnail ? <img src={media.thumbnail} alt={title}/> : <p className={styles.notice}>Video unavailable. The steps are listed alongside it.</p>
          ) : (
            <>
              <video ref={video} src={media.src} poster={media.thumbnail} aria-label={title + " walkthrough"}
                playsInline muted loop preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
                onError={() => setUnavailable(true)}/>
              <button type="button" className={styles.play} onClick={toggle} aria-label={playing ? "Pause walkthrough" : "Play walkthrough"}>
                <span aria-hidden="true">{playing ? "Ⅱ" : "▶"}</span>
              </button>
            </>
          )}
        </div>
        <span className={styles.power} aria-hidden="true"/>
      </div>
      <div className={styles.stand} aria-hidden="true"/>
      <figcaption>{media.label}</figcaption>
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
  const [variants, setVariants] = useState<Record<number, number>>({});
  const chapters = projectWalkthroughs[project.wordmark] ?? [];
  const titles = ["Overview", ...chapters.map(chapter => chapter.label)];
  const last = titles.length - 1;

  useEffect(() => {
    const room = scroller.current;
    const root = track.current;
    if (!room || !root) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const distance = Math.max(1, root.offsetHeight - room.clientHeight);
      const position = Math.max(0, Math.min(last, room.scrollTop / distance * last));
      root.style.setProperty("--position", String(position));
      setActive(Math.round(position));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    draw();
    room.addEventListener("scroll", schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(room);
    return () => {
      cancelAnimationFrame(frame);
      room.removeEventListener("scroll", schedule);
      observer.disconnect();
    };
  }, [scroller, last]);

  function goTo(index: number) {
    const room = scroller.current;
    const root = track.current;
    if (!room || !root || index < 0 || index > last || !last) return;
    room.scrollTo({
      top: index / last * (root.offsetHeight - room.clientHeight),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  const toolHref = (item: Walkthrough) => new URL(item.path, project.href).href;
  return (
    <div ref={track} className={styles.track} style={{ "--last": last, "--accent": project.accent } as CSSProperties}>
      {titles.map((title, index) => <i key={title} className={styles.snap} aria-hidden="true" style={{ "--index": index } as CSSProperties}/>)}
      <div className={styles.stage}>
        <header className={styles.bar}>
          <div><span className={styles.brandMark}><ProjectLogo project={project}/></span><strong>{project.name}</strong></div>
          <button ref={backRef} type="button" onClick={onBack}><span aria-hidden="true">←</span> Back to gallery</button>
        </header>
        <div className={styles.stack} aria-label={project.name + " project chapters"}>
          <article className={styles.card} inert={active !== 0} data-current={active === 0 ? "" : undefined}
            style={{ "--index": 0 } as CSSProperties}>
            <div className={styles.copy}>
              <span className={styles.category}>{project.category}</span>
              <h2><RollingText>{project.name}</RollingText></h2>
              <p>{project.description}</p>
              <a className={styles.visit} href={project.href} target="_blank" rel="noreferrer">Visit live site <span aria-hidden="true">↗</span></a>
            </div>
            {active === 0 && <DemoPlayer media={{
              src: "/projects/demos/" + overviewFilms[project.wordmark] + ".mp4",
              label: "Site overview", thumbnail: project.image,
            }} title={project.name} running={inside}/>}
          </article>
          {chapters.map((chapter, offset) => {
            const index = offset + 1;
            const selected = variants[index] ?? 0;
            const item = chapter.scenes[selected];
            const shown = active === index;
            return (
              <article key={chapter.label} className={styles.card} inert={!shown} data-current={shown ? "" : undefined}
                style={{ "--index": index } as CSSProperties}>
                <div className={styles.copy}>
                  <span className={styles.category}>{chapter.label}</span>
                  {chapter.scenes.length > 1 && <div className={styles.variants} aria-label="Tools in this chapter">
                    {chapter.scenes.map((tool, number) => (
                      <button key={tool.id} type="button" aria-pressed={selected === number}
                        onClick={() => setVariants(previous => ({ ...previous, [index]: number }))}>{tool.title}</button>
                    ))}
                  </div>}
                  <div key={item.id} className={styles.lesson}>
                    <h2><RollingText>{item.title}</RollingText></h2>
                    <p>{item.purpose}</p>
                    <ol className={styles.steps}>{item.steps.map(step => <li key={step}>{step}</li>)}</ol>
                  </div>
                  <a className={styles.visit} href={toolHref(item)} target="_blank" rel="noreferrer">Open page <span aria-hidden="true">↗</span></a>
                </div>
                {shown && <DemoPlayer key={item.id} media={{
                  src: "/projects/demos/chapters/" + item.id + ".mp4",
                  label: publicFeatureClips.has(item.id) ? "Public feature preview" :
                    recordedWalkthroughs.has(item.id) ? "Website walkthrough" : "Illustrated walkthrough",
                }} title={item.title} running={inside}/>}
              </article>
            );
          })}
        </div>
        <nav className={styles.progress} aria-label="Project slides">
          <div className={styles.count} aria-live="polite">{sectionNumber(active)} / {sectionNumber(last)} <span>{titles[active]}</span></div>
          <div className={styles.rail}>
            {titles.map((title, index) => <button type="button" key={title} aria-label={title} title={title}
              aria-current={index === active ? "step" : undefined} onClick={() => goTo(index)}><span aria-hidden="true"/></button>)}
          </div>
          <div className={styles.direction}>
            <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous chapter">↑</button>
            <button type="button" onClick={() => goTo(active + 1)} disabled={active === last} aria-label="Next chapter">↓</button>
          </div>
        </nav>
      </div>
    </div>
  );
}
