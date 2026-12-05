"use client";

import { useEffect, useRef, useState } from "react";
import { buildVisuals } from "@/lib/build-visuals";
import RollingText from "./RollingText";
import TypedSource, { sourceDuration } from "./TypedSource";
import styles from "./Approach.module.css";

const pace = 7;
const hold = 5400;

function BuildOutput({ scene, moving }: { scene: typeof buildVisuals[number]; moving: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef(.68);

  useEffect(() => {
    const target = canvas.current;
    const ctx = target?.getContext("2d");
    if (!target || !ctx) return;
    let frame = 0;
    let previous = performance.now();

    function paint() {
      if (!target || !ctx) return;
      const { width, height } = target;
      const size = Math.min(width * .46, height * .47);
      ctx.setTransform(size, 0, 0, size, width / 2, height / 2);
      ctx.clearRect(-width / (2 * size), -height / (2 * size), width / size, height / size);
      scene.draw(ctx, time.current);
    }

    function resize() {
      if (!target) return;
      const ratio = Math.min(devicePixelRatio, 1.75);
      target.width = Math.max(1, Math.round(target.clientWidth * ratio));
      target.height = Math.max(1, Math.round(target.clientHeight * ratio));
      paint();
    }

    function animate(now: number) {
      time.current += Math.min(56, now - previous) / 1000;
      previous = now;
      paint();
      frame = requestAnimationFrame(animate);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(target);
    resize();
    if (moving) frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [scene, moving]);

  return <canvas ref={canvas} role="img" aria-label={scene.title} className={styles.art}/>;
}

export default function Approach() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [motion, setMotion] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [typed, setTyped] = useState(false);
  const scene = buildVisuals[active];

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const preference = matchMedia("(prefers-reduced-motion: no-preference)");
    const update = () => setMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => {
      const onScreen = entry.intersectionRatio >= .22;
      setVisible(onScreen);
      if (onScreen) setEntered(true);
    }, { threshold: .22 });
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
      setActive(index => (index + 1) % buildVisuals.length);
    }, hold);
    return () => clearTimeout(timer);
  }, [playing, motion, visible, typed]);

  function navigate(direction: number) {
    setTyped(false);
    setActive(index => (index + direction + buildVisuals.length) % buildVisuals.length);
  }

  const phase = !entered ? "idle" : !motion || typed ? "ready" : "typing";

  return (
    <section ref={section} id="approach" className={styles.section} aria-labelledby="approach-title">
      <div className="container-x">
        <header className={styles.intro}>
          <h2 id="approach-title"><RollingText>Inside the</RollingText> <em><RollingText>build.</RollingText></em></h2>
          <p>Watch the code draw each animation.</p>
        </header>
        <div className={styles.showcase} data-phase={phase}>
          <div className={styles.sourcePane}>
            <div className={styles.file}><i aria-hidden="true"/>{scene.file}</div>
            <TypedSource key={scene.file} lines={scene.lines} phase={phase} pace={pace}/>
          </div>
          <div className={styles.visualPane}>
            {phase === "ready" && <div key={scene.title} className={styles.output} data-output={scene.title}>
              <BuildOutput scene={scene} moving={visible && motion && playing}/>
            </div>}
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
