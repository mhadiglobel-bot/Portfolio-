"use client";

import SkillsStage from "./SkillsStage";
import { useState, type CSSProperties } from "react";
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

export default function Capabilities() {
  const [active, setActive] = useState(0);
  const skill = disciplines[active];
  return <section id="expertise" className={`container-x ${styles.exhibit}`} aria-labelledby="skills-title">
    <h2 id="skills-title">Skills &amp; <em>expertise.</em></h2>
    <div className={styles.scene} style={{"--skill-light":skill.accent} as CSSProperties}>
      <div className={styles.visual} aria-hidden="true">
        <div className={styles.floor}/>
        <div className={styles.platform}/>
        <div className={styles.model} key={active}><SkillsStage active={active} title={skill.title}/></div>
      </div>
      <div key={skill.title} className={styles.description} aria-live="polite">
        <h3>{skill.title}</h3>
        <p>{skill.short}</p>
        <p>{skill.detail}</p>
      </div>
    </div>
    <nav className={styles.select} aria-label="Explore skills">
      {disciplines.map((item,index) => <button type="button" key={item.title}
        onClick={()=>setActive(index)} onFocus={()=>setActive(index)}
        onPointerEnter={event=>{if(event.pointerType==="mouse")setActive(index)}}
        aria-pressed={active===index}>{item.title}</button>)}
    </nav>
  </section>;
}
