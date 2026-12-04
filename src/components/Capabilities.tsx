"use client";

import SkillsStage from "./SkillsStage";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { clamp, drawParticleBurst, type Particle } from "@/lib/particles";
import { sampleSkillParticles } from "@/lib/skill-particles";
import styles from "./SkillsExhibit.module.css";



const disciplines = [
  {
    title: "Web Development",
    short: "Responsive websites, full-stack applications and production-ready interfaces.",
    detail: "I turn designs into responsive React and Next.js interfaces, including forms, navigation and keyboard interactions.",
    accent: "#ff58c8",
  },
  {
    title: "UI/UX Design",
    short: "Clear visual systems, considered layouts and purposeful interaction.",
    detail: "I map the steps users take, prototype the key screens and refine the layout before development.",
    accent: "#c58aff",
  },
  {
    title: "AI Integration & Call Agents",
    short: "Chatbots, call agents and workflow automation.",
    detail: "I connect conversational assistants to product data and APIs, and work on call-agent flows for answering questions and routing requests.",
    accent: "#f05acb",
  },
  {
    title: "Backend & SQL",
    short: "APIs, authentication, data models and reliable application logic.",
    detail: "I design SQL schemas, write queries and build authenticated APIs for web applications.",
    accent: "#ad7bff",
  },
  {
    title: "Technical SEO & Performance",
    short: "Discoverability, indexing, Core Web Vitals and speed.",
    detail: "Improving crawlability, metadata, structured data, loading performance and technical foundations for search visibility.",
    accent: "#ff80cf",
  },
  {title:"GitHub & Deployment",short:"Version control and releases.",detail:"I manage branches, review changes and deploy tested builds from GitHub.",accent:"#dc87fb"},
  {title:"Hosting & Maintenance",short:"Domains, reliability and debugging.",detail:"I configure hosting and DNS, investigate application errors and maintain sites after launch.",accent:"#ff82c8"},
];

const lastIndex = disciplines.length - 1;
const hold = .65;

function slideIntoPlace(element: HTMLElement, index: number, enter: number, exit = 0) {
  const direction = index % 2 === 0 ? -1 : 1;
  const approach = (1 - enter) ** 3;
  element.style.setProperty("--slide", direction * approach * 22 + "%");
  element.style.setProperty("--turn", direction * approach * -17 + "deg");
  element.style.setProperty("--presence", String(clamp(enter * 1.8) * (1 - clamp(exit / .27))));
}

export default function Capabilities() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const chapters = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = section.current;
    const scene = stage.current;
    const surface = canvas.current;
    const list = chapters.current;
    if (!root || !scene || !surface || !list) return;
    const ctx = surface.getContext("2d");
    if (!ctx) return;
    const panels = Array.from(list.children) as HTMLElement[];
    const media = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 541px)");
    const masks = new Map<number, Particle[]>();
    let frame = 0;
    let lastPosition = -1;
    let lastIntro = -1;
    let distance = 1;
    let width = 0;
    let height = 0;

    function draw() {
      frame = 0;
      if (!media.matches || !root || !scene || !ctx) return;
      const top = root.getBoundingClientRect().top;
      const pinTop = parseFloat(getComputedStyle(scene).top);
      const position = Math.min(lastIndex, Math.max(0, (pinTop - top) / distance));
      const intro = clamp((innerHeight * .72 - top) / (innerHeight * .72 - pinTop));
      if (position === lastPosition && intro === lastIntro) return;
      lastPosition = position;
      lastIntro = intro;
      const index = Math.floor(position);
      const transition = clamp(((position - index) - .35) / .65);
      const entrance = clamp((transition - .24) / .76);
      const next = transition > 0 ? index + 1 : -1;
      setActive(entrance >= .5 ? index + 1 : index);

      for (const [step, panel] of panels.entries()) {
        panel.dataset.show = String(step === index || step === next);
        if (step === index) slideIntoPlace(panel, step, index === 0 ? intro : 1, transition);
        if (step === next) slideIntoPlace(panel, step, entrance);
      }

      ctx.clearRect(0, 0, width, height);
      if (transition > 0 && surface) {
        if (!masks.has(index)) {
          masks.set(index, sampleSkillParticles(panels[index], surface.getBoundingClientRect()));
        }
        drawParticleBurst(ctx, masks.get(index) ?? [], transition * 950);
      }
    }

    function schedule() {
      if (!frame && media.matches) frame = requestAnimationFrame(draw);
    }

    function measure() {
      if (!root || !scene || !surface || !ctx) return;
      if (!media.matches) {
        delete root.dataset.presentation;
        return;
      }
      root.dataset.presentation = "scroll";
      distance = Math.max(1, (root.offsetHeight - scene.offsetHeight) / (lastIndex + hold));
      width = surface.clientWidth;
      height = surface.clientHeight;
      const scale = Math.min(devicePixelRatio || 1, 2);
      surface.width = Math.ceil(width * scale);
      surface.height = Math.ceil(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      masks.clear();
      lastPosition = -1;
      schedule();
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scene);
    document.fonts?.ready.then(() => {
      masks.clear();
      lastPosition = -1;
      schedule();
    });
    media.addEventListener("change", measure);
    window.addEventListener("scroll", schedule, { passive: true });

    return () => {
      observer.disconnect();
      media.removeEventListener("change", measure);
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  function jumpTo(index: number) {
    const root = section.current;
    const scene = stage.current;
    if (!root || !scene) return;
    const inset = parseFloat(getComputedStyle(scene).top);
    const start = scrollY + root.getBoundingClientRect().top - inset;
    const distance = (root.offsetHeight - scene.offsetHeight) / (lastIndex + hold);
    window.scrollTo({ top: start + index * distance + 1, behavior: "instant" });
  }

  return (
    <section ref={section} id="expertise" className={styles.exhibit} aria-labelledby="skills-title"
      style={{ "--beats": lastIndex + hold } as CSSProperties}>
      <div ref={stage} className={styles.stage}>
        <div className={`container-x ${styles.content}`}>
          <header className={styles.heading}>
            <h2 id="skills-title">Skills &amp; <em>expertise.</em></h2>
            <span className={styles.counter} aria-hidden="true">{String(active + 1).padStart(2, "0")} <i/> {String(disciplines.length).padStart(2, "0")}</span>
          </header>
          <div className={styles.scene}>
            <ol ref={chapters} className={styles.chapters} aria-label="Skill chapters">
              {disciplines.map((skill, index) => (
                <li key={skill.title} className={styles.chapter} data-show={index === 0}
                  style={{ "--skill-light": skill.accent } as CSSProperties}>
                  <div className={styles.description}>
                    <h3 data-skill-copy>{skill.title}</h3>
                    <p data-skill-copy>{skill.short}</p>
                    <p data-skill-copy>{skill.detail}</p>
                  </div>
                  <div className={styles.visual} aria-hidden="true">
                    <div className={styles.floor}/>
                    <div className={styles.platform}/>
                    <div className={styles.model}><SkillsStage active={index} title={skill.title}/></div>
                  </div>
                </li>
              ))}
            </ol>
            <canvas ref={canvas} className={styles.dust} aria-hidden="true"/>
          </div>
          <nav className={styles.index} aria-label="Jump to a skill">
            {disciplines.map((skill, index) => (
              <button key={skill.title} type="button" aria-label={skill.title} title={skill.title}
                aria-current={active === index ? "step" : undefined} onClick={() => jumpTo(index)}>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
