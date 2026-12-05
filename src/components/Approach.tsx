"use client";

import { useEffect, useRef, useState } from "react";
import { projects } from "@/lib/projects";
import RollingText from "./RollingText";
import TypedSource, { sourceDuration } from "./TypedSource";
import styles from "./Approach.module.css";

const scenes = [
  { title: "Landing page", file: "Hero.tsx", lines: [
    "export default function Hero() {",
    "  return (",
    '    <section className="hero">',
    '      <span className="light" />',
    '      <div className="headline">',
    '        <span>Make it</span>',
    '        <em>memorable.</em>',
    "      </div>",
    "    </section>",
    "  );",
    "}",
  ] },
  { title: "Orbital motion", file: "orbit.css", lines: [
    ".orbit {",
    "  position: absolute;",
    "  border: 1px solid #bb85e0;",
    "  border-radius: 50%;",
    "  animation: orbit 5s linear infinite;",
    "}",
    "",
    "@keyframes orbit {",
    "  to { rotate: 360deg; }",
    "}",
  ] },
  { title: "Project gallery", file: "Gallery.tsx", lines: [
    "export default function Gallery() {",
    "  return (",
    '    <div className="gallery">',
    "      {projects.map(project => (",
    "        <figure key={project.name}>",
    '          <img src={project.image} alt="" />',
    "          <figcaption>{project.name}</figcaption>",
    "        </figure>",
    "      ))}",
    "    </div>",
    "  );",
    "}",
  ] },
] as const;

const pace = 8;
const hold = 5000;

function BuildOutput({ scene }: { scene: number }) {
  if (scene === 0) return (
    <div className={styles.hero} aria-label="Landing page with an animated headline">
      <span className={styles.light} aria-hidden="true" />
      <div className={styles.headline}>
        <span>Make it</span>
        <em>memorable.</em>
      </div>
    </div>
  );
  if (scene === 1) return (
    <div className={styles.orbitScene} role="img" aria-label="Three neon orbits rotating around a luminous core">
      <span className={styles.axis}><i className={styles.orbit}/></span>
      <span className={styles.axis}><i className={styles.orbit}/></span>
      <span className={styles.axis}><i className={styles.orbit}/></span>
      <span className={styles.core}/>
    </div>
  );
  return (
    <div className={styles.gallery}>
      {projects.slice(0, 3).map(project => (
        <figure key={project.name}>
          <img src={project.image} alt="" width="600" height="375" loading="lazy"/>
          <figcaption>{project.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export default function Approach() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [motion, setMotion] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [typed, setTyped] = useState(false);
  const scene = scenes[active];

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const preference = matchMedia("(prefers-reduced-motion: no-preference)");
    const update = () => setMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setEntered(true);
    }, { threshold: .24 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!entered || !motion) return;
    const timer = window.setTimeout(() => setTyped(true), sourceDuration(scene.lines, pace) + 140);
    return () => clearTimeout(timer);
  }, [active, entered, motion, scene.lines]);

  useEffect(() => {
    if (!playing || !motion || !visible || !typed) return;
    const timer = window.setTimeout(() => {
      setTyped(false);
      setActive(index => (index + 1) % scenes.length);
    }, hold);
    return () => clearTimeout(timer);
  }, [playing, motion, visible, typed]);

  function navigate(direction: number) {
    setPlaying(false);
    setTyped(false);
    setActive(index => (index + direction + scenes.length) % scenes.length);
  }

  const phase = !entered ? "idle" : !motion || typed ? "ready" : "typing";

  return (
    <section ref={section} id="approach" className={styles.section} aria-labelledby="approach-title">
      <div className="container-x">
        <header className={styles.intro}>
          <h2 id="approach-title"><RollingText>Inside the</RollingText> <em><RollingText>build.</RollingText></em></h2>
          <p>Watch a few lines of code turn into a landing page, an animation, and a project gallery.</p>
        </header>
        <div className={styles.showcase} aria-label="Code and rendered examples" data-phase={phase}>
          <div className={styles.sourcePane}>
            <div className={styles.file}><i aria-hidden="true"/><span>{scene.file}</span></div>
            <TypedSource key={scene.file} lines={scene.lines} phase={phase} pace={pace}/>
          </div>
          <div className={styles.visualPane} data-visible={visible}>
            {phase === "ready" && <div key={scene.title} className={styles.output} data-output={scene.title}><BuildOutput scene={active}/></div>}
          </div>
        </div>
        <div className={styles.controls}>
          <p>{scene.title}</p>
          <div className={styles.navigation} role="group" aria-label="Example playback">
            <button type="button" aria-label="Previous example" onClick={() => navigate(-1)}>←</button>
            {motion && <button type="button" aria-label={playing ? "Pause examples" : "Play examples"}
              onClick={() => setPlaying(value => !value)}>{playing ? "Ⅱ" : "▷"}</button>}
            <button type="button" aria-label="Next example" onClick={() => navigate(1)}>→</button>
          </div>
        </div>
      </div>
    </section>
  );
}
