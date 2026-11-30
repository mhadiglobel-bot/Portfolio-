"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Project } from "@/lib/projects";
import { projects } from "@/lib/projects";
import ProjectLogo from "./ProjectLogo";
import styles from "./FiveGates.module.css";

type Props = {
  project: Project;
  progress: number;
  interactive: boolean;
  onExit: () => void;
};
type Tab = "overview" | "showcase" | "screens" | "process";
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const auditionFeatures = [
  ["✂", "Trim & arrange", "Precise edits, right in your browser."],
  ["◉", "Vocal separation", "Separate voice and instrumental tracks."],
  ["♫", "Audio effects", "Fine-tune the sound and experiment."],
  ["↗", "Fast workflow", "One focused audio creation workspace."],
];
const tabs: { id: Tab; icon: string; label: string }[] = [
  { id: "overview", icon: "▣", label: "Project Overview" },
  { id: "showcase", icon: "◇", label: "Audio Showcase" },
  { id: "screens", icon: "▧", label: "Screens Gallery" },
  { id: "process", icon: "⌘", label: "Tech & Process" },
];

function HeadphoneIcon() {
  return (
    <svg viewBox="0 0 150 150" aria-hidden="true" fill="none">
      <path d="M31 87V70a44 44 0 0 1 88 0v17" stroke="currentColor" strokeWidth="10" strokeLinecap="round"/>
      <rect x="19" y="75" width="31" height="51" rx="15" stroke="currentColor" strokeWidth="8" />
      <rect x="100" y="75" width="31" height="51" rx="15" stroke="currentColor" strokeWidth="8" />
      <path d="M120 124c-3 18-17 19-36 19" stroke="currentColor" strokeWidth="5"/>
    </svg>
  );
}
function EarbudIcon() {
  return (
    <svg viewBox="0 0 150 150" aria-hidden="true" fill="none">
      <path d="M45 35c-12-10-30-4-32 12-3 15 10 26 25 24l6 48" stroke="currentColor" strokeWidth="9" strokeLinecap="round"/>
      <path d="M105 35c12-10 30-4 32 12 3 15-10 26-25 24l-6 48" stroke="currentColor" strokeWidth="9" strokeLinecap="round"/>
      <path d="M45 35c15-13 31-11 36 3M105 35c-12-12-27-12-34-2" stroke="currentColor" strokeWidth="6" strokeLinecap="round"/>
    </svg>
  );
}

function Waveform({ active }: { active: boolean }) {
  return (
    <div className={styles.waveform} aria-label="Decorative animated audio waveform">
      {Array.from({ length: 53 }, (_, i) => {
        const height = 14 + Math.abs(Math.sin(i * 2.37) * Math.cos(i * 0.49)) * 82;
        return <span key={i} className={active ? styles.waveActive : ""} style={{ "--bar": height + "%", "--delay": (i * 29) + "ms" } as CSSProperties} />;
      })}
    </div>
  );
}

function ProjectScreen({ project, tab, setTab }: { project: Project; tab: Tab; setTab: (tab: Tab) => void }) {
  const audixo = project.name === "Audixo";
  return (
    <div className={styles.displayPanel}>
      <div className={styles.displayTop}>
        <span><i className={styles.liveDot} /> LIVE PORTFOLIO EXPERIENCE</span>
        <span>{project.index} / {String(projects.length).padStart(2, "0")}</span>
      </div>
      <div className={styles.displayMain} key={tab}>
        {tab === "overview" ? (
          <>
            <div className={styles.displayText}>
              <span className={styles.displayKicker}>{project.category}</span>
              <h3>{audixo ? <>An audio studio<br />built for <em>creators.</em></> : project.tagline}</h3>
              <p>{project.description}</p>
              <a href={project.href} target="_blank" rel="noopener noreferrer" className={styles.projectCta}>Visit live project ↗</a>
            </div>
            <div className={styles.screenshotCard}>
              <div className={styles.browserBar}><b/><b/><b/><span>{new URL(project.href).hostname}</span></div>
              <img src={project.image} alt={project.name + " actual project interface"} loading="lazy" />
              <div className={styles.screenshotShine} />
            </div>
          </>
        ) : tab === "showcase" ? (
          <div className={styles.showcaseView}>
            <span className={styles.displayKicker}>{audixo ? "AUDIO WORKSPACE / VISUAL DEMO" : "INTERACTIVE PRODUCT SHOWCASE"}</span>
            <h3>{audixo ? "Every sound has a story." : project.name}</h3>
            <p>{audixo ? "Trim, separate vocals and shape your audio. This waveform is a visual demo; visit the app to edit real audio." : project.description}</p>
            <Waveform active />
            <div className={styles.studioTools}>{(audixo ? ["TRIM", "VOCALS", "EFFECTS", "EXPORT"] : project.tags).map(s => <span key={s}>{s}</span>)}</div>
            <a href={project.href} target="_blank" rel="noopener noreferrer" className={styles.projectCta}>Open the real app ↗</a>
          </div>
        ) : tab === "screens" ? (
          <div className={styles.galleryView}>
            <span className={styles.displayKicker}>ORIGINAL PROJECT SCREENSHOT</span>
            <img src={project.image} alt={project.name + " website screenshot"} loading="lazy" />
            <a href={project.href} target="_blank" rel="noopener noreferrer" className={styles.projectCta}>Explore live website ↗</a>
          </div>
        ) : (
          <div className={styles.processView}>
            <span className={styles.displayKicker}>THE BUILD / TECH & PROCESS</span>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <div className={styles.processTags}>{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
            <button type="button" onClick={() => setTab("overview")} className={styles.softButton}>← Back to project</button>
          </div>
        )}
      </div>
      <div className={styles.displayBottom}><i className={styles.liveDot}/> {project.name.toUpperCase()} / INTERACTIVE EXHIBIT <span>{project.year}</span></div>
    </div>
  );
}

export default function ProjectRoom({ project, progress, interactive, onExit }: Props) {
  const [tab, setTab] = useState<Tab>("overview");
  const [yaw, setYaw] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [returning, setReturning] = useState(false);
  const gesture = useRef<{ x: number; y: number; id: number } | null>(null);
  const timer = useRef<number | null>(null);
  const audixo = project.name === "Audixo";
  const features = audixo ? auditionFeatures : project.tags.map(tag => ["✦", tag, project.tagline]);

  useEffect(() => {
    setYaw(0); setPitch(0); setTab("overview"); setReturning(false);
  }, [project.href]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function beginExit() {
    if (returning) return;
    setReturning(true);
    setPitch(0);
    setYaw(180);
    timer.current = window.setTimeout(onExit, 800);
  }
  function onDown(e: PointerEvent<HTMLDivElement>) {
    if (!interactive || returning || (e.target instanceof Element && e.target.closest("button,a"))) return;
    gesture.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!interactive || !start || start.id !== e.pointerId || returning) return;
    setYaw(v => clamp(v - (e.clientX - start.x) * 0.28, -190, 190));
    setPitch(v => clamp(v + (e.clientY - start.y) * 0.14, -22, 22));
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
  function onUp(e: PointerEvent<HTMLDivElement>) {
    if (gesture.current?.id !== e.pointerId) return;
    gesture.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }
  const variables = {
    "--look-y": yaw + "deg",
    "--look-x": pitch + "deg",
    "--walk": (progress * 470 - 345) + "px",
    "--brand": project.accent,
  } as CSSProperties;
  const facingExit = Math.abs(yaw) > 105;
  return (
    <div
      className={[styles.roomView, interactive ? styles.roomCanDrag : "", returning ? styles.returning : ""].join(" ")}
      style={variables}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
      aria-label={project.name + " 3D project room, drag to rotate"}
    >
      <div className={styles.roomWorld}>
        <div className={[styles.roomFace, styles.frontWall].join(" ")}>
          <div className={styles.roomCrown}><span>✦ {project.name.toUpperCase()} PROJECT ROOM ✦</span></div>
          <div className={styles.roomBrand}><span className={styles.roomBrandLogo}><ProjectLogo project={project} /></span><strong>{project.name}</strong><small>{project.category}</small></div>
          <div className={styles.roomInterior}>
            <aside className={styles.wallSidebar}>
              <div className={styles.sidebarIcon}><ProjectLogo project={project} /></div>
              <h3>About {project.name}</h3>
              <p>{project.description}</p>
              <div className={styles.sidebarBullets}>{project.tags.map(x=><span key={x}>✧ {x}</span>)}</div>
            </aside>
            <div className={styles.centerDisplay}>
              <ProjectScreen project={project} tab={tab} setTab={setTab} />
            </div>
            <aside className={styles.wallSidebar}>
              <div className={styles.sidebarSymbol}>✧</div>
              <h3>Key Features</h3>
              <div className={styles.featureList}>
                {features.map(([symbol, title, description]) => (
                  <button type="button" key={title} onClick={() => setTab("showcase")} title={"Discover " + title}>
                    <span>{symbol}</span><strong>{title}</strong><small>{description}</small>
                  </button>
                ))}
              </div>
            </aside>
          </div>
          <div className={styles.exhibitBase}>
            <div className={styles.pedestal}>
              <div className={styles.pedestalArt}><HeadphoneIcon /></div>
              <button type="button" onClick={()=>setTab("showcase")}>◉ Explore audio tools ↗</button>
            </div>
            <div className={styles.roomTabs} role="tablist" aria-label="Project wall sections">
              {tabs.map(item => (
                <button
                  key={item.id} role="tab" aria-selected={tab === item.id}
                  className={tab === item.id ? styles.tabActive : ""}
                  onClick={()=>setTab(item.id)} type="button"
                >
                  <span>{item.icon}</span>{item.label}
                </button>
              ))}
            </div>
            <div className={styles.pedestal}>
              <div className={styles.pedestalArt}><EarbudIcon /></div>
              <button type="button" onClick={()=>setTab("screens")}>▧ Screens gallery ↗</button>
            </div>
          </div>
        </div>
        <div className={[styles.roomFace, styles.leftWall].join(" ")}>
          <div className={styles.alcove}><span>IMMERSIVE PROJECT EXPERIENCE</span><h3>Designed<br/><em>to explore.</em></h3><p>Drag to rotate and discover the room from every angle.</p></div>
        </div>
        <div className={[styles.roomFace, styles.rightWall].join(" ")}>
          <div className={styles.alcove}><span>DISCOVER MORE</span><h3>Beyond<br/><em>the screen.</em></h3><p>Interact with project details, screenshots and the live application.</p></div>
        </div>
        <div className={[styles.roomFace, styles.backWall].join(" ")}>
          <div className={styles.backArch}>
            <span className={styles.backCaption}>THE GALLERY IS JUST OUTSIDE</span>
            <h2>Five gates. <em>Five worlds.</em></h2>
            <div className={styles.miniGates} aria-hidden="true">
              {projects.map(item => <span key={item.index}><ProjectLogo project={item} /><small>{item.name}</small></span>)}
            </div>
            <button type="button" onClick={beginExit} className={styles.returnPortal}>← RETURN TO THE GALLERY</button>
            <p>Click to turn around and return to the five gates.</p>
          </div>
        </div>
        <div className={[styles.roomFace, styles.roomFloor].join(" ")}/>
        <div className={[styles.roomFace, styles.roomCeiling].join(" ")}/>
      </div>
      {interactive && (
        <div className={styles.cameraOverlay}>
          <span>{facingExit ? "GALLERY EXIT AHEAD" : "DRAG TO LOOK AROUND / 360° VIEW"}</span>
          <div className={styles.cameraButtons}>
            <button type="button" aria-label="Look left" onClick={()=>setYaw(v=>clamp(v+38,-190,190))}>←</button>
            <button type="button" aria-label="Look forward" onClick={()=>{setYaw(0);setPitch(0)}}>◎</button>
            <button type="button" aria-label="Look behind" onClick={()=>{setYaw(180);setPitch(0)}}>↶</button>
            <button type="button" aria-label="Look right" onClick={()=>setYaw(v=>clamp(v-38,-190,190))}>→</button>
          </div>
        </div>
      )}
    </div>
  );
}
