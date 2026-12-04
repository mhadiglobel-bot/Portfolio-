"use client";

import SkillsStage from "./SkillsStage";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { installSkillsTimeline } from "@/lib/skills-timeline";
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
    title: "SEO Agent & Performance",
    short: "Discoverability, indexing, Core Web Vitals and speed.",
    detail: "I improve crawlability, metadata, structured data and loading performance so pages are easier to discover and use.",
    accent: "#ff80cf",
  },
  {title:"GitHub & Deployment",short:"Version control and releases.",detail:"I manage branches, review changes and deploy tested builds from GitHub.",accent:"#dc87fb"},
  {title:"Hosting & Maintenance",short:"Domains, reliability and debugging.",detail:"I configure hosting and DNS, investigate application errors and maintain sites after launch.",accent:"#ff82c8"},
  {
    title: "Sales & Call Agent",
    short: "Customer conversations, sales enquiries and follow-ups.",
    detail: "I have hands-on experience speaking with customers, understanding what they need and following up on sales conversations.",
    accent: "#e994ff",
  },
];

const lastIndex = disciplines.length - 1;
const hold = .65;

export default function Capabilities() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const chapters = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const controller = useRef<ReturnType<typeof installSkillsTimeline> | null>(null);

  useEffect(() => {
    if (!section.current || !stage.current || !canvas.current || !chapters.current) return;
    const timeline = installSkillsTimeline(
      section.current, stage.current, canvas.current, chapters.current, hold, setActive,
    );
    controller.current = timeline;
    return () => {
      timeline.destroy();
      controller.current = null;
    };
  }, []);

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
            <div className={styles.spine} aria-hidden="true" />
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
                aria-current={active === index ? "step" : undefined} onClick={() => controller.current?.goTo(index)}>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
