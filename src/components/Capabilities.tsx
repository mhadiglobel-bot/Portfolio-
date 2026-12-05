"use client";

import RollingText from "./RollingText";

import SkillsStage from "./SkillsStage";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { installSkillsTimeline } from "@/lib/skills-timeline";
import styles from "./SkillsExhibit.module.css";



const disciplines = [
  {
    title: "Full-Stack Development",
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
    title: "Database Management",
    short: "APIs, authentication, data models and reliable application logic.",
    detail: "I design SQL schemas, write queries and build authenticated APIs for web applications.",
    accent: "#ad7bff",
  },
  {
    title: "SEO & Analytics",
    short: "Search visibility, indexing and site performance.",
    detail: "I work on crawlability, metadata and loading performance, then use search and performance data to see what needs attention.",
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
  const controller = useRef<ReturnType<typeof installSkillsTimeline> | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => {
    if (!section.current || !stage.current || !canvas.current || !chapters.current) return;
    const timeline = installSkillsTimeline(section.current, stage.current, canvas.current, chapters.current, hold, setSelected);
    controller.current = timeline;
    return () => {
      controller.current = null;
      timeline.destroy();
    };
  }, []);

  return (
    <section ref={section} id="expertise" className={styles.exhibit} aria-labelledby="skills-title"
      style={{ "--beats": lastIndex + hold, "--last-skill": lastIndex } as CSSProperties}>
      <div ref={stage} className={styles.stage}>
        <div className={`container-x ${styles.content}`}>
          <header className={styles.heading}>
            <h2 id="skills-title"><RollingText>Skills &amp;</RollingText> <em><RollingText>expertise.</RollingText></em></h2>
          </header>
          <div className={styles.scene}>
            <div className={styles.spine} aria-hidden="true" />
            <nav className={styles.markers} aria-label="Jump to a skill">
              {disciplines.map((skill, index) => (
                <button key={skill.title} type="button" aria-label={skill.title} title={skill.title}
                  aria-controls={`skill-${index + 1}`} aria-current={selected === index ? "step" : undefined}
                  style={{ "--skill-index": index, "--skill-light": skill.accent } as CSSProperties}
                  onClick={() => controller.current?.jump(index)}>
                  <span aria-hidden="true"/>
                </button>
              ))}
            </nav>
            <ol ref={chapters} className={styles.chapters} aria-label="Skill chapters">
              {disciplines.map((skill, index) => (
                <li key={skill.title} id={`skill-${index + 1}`} className={styles.chapter} data-show={index === 0}
                  style={{ "--skill-light": skill.accent } as CSSProperties}>
                  <div className={styles.description}>
                    <h3 data-skill-copy><RollingText>{skill.title}</RollingText></h3>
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
        </div>
      </div>
    </section>
  );
}
