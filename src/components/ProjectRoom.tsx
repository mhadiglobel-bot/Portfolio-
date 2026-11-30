"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Project } from "@/lib/projects";
import { projects } from "@/lib/projects";
import ProjectLogo from "./ProjectLogo";
import styles from "./FiveGates.module.css";

type Props={project:Project;progress:number;interactive:boolean;onExit:()=>void};
type ExhibitTab="overview"|"audio"|"screens"|"tech";
const tabs:{id:ExhibitTab;label:string;icon:string}[]=[
  {id:"overview",label:"Project Overview",icon:"▣"},
  {id:"audio",label:"Audio Showcase",icon:"◇"},
  {id:"screens",label:"Screens Gallery",icon:"▧"},
  {id:"tech",label:"Tech & Process",icon:"⌘"},
];
const audixoFeatures=[
  {icon:"◉",title:"Recording",subtitle:"Capture audio in the browser"},
  {icon:"✂",title:"Audio Trimming",subtitle:"Edit and refine clips"},
  {icon:"♫",title:"Vocal Separation",subtitle:"Explore voice and music"},
  {icon:"✦",title:"Audio Effects",subtitle:"Shape the final sound"},
];
function normalize(angle:number){return ((angle%360)+360)%360}
function distance(a:number,b:number){let delta=Math.abs(normalize(a)-normalize(b));return Math.min(delta,360-delta)}
function clamp(n:number,min:number,max:number){return Math.max(min,Math.min(max,n))}
function viewProps(yaw:number,center:number):{style:CSSProperties;active:boolean}{
  const dist=distance(yaw,center);
  const opacity=clamp((105-dist)/65,0,1);
  const signed=((yaw-center+540)%360)-180;
  const tilt=clamp(signed/4,-16,16);
  return {style:{opacity,transform:"perspective(1500px) translateX("+clamp(signed*-.20,-30,30)+"px) rotateY("+tilt+"deg) scale("+(1-Math.min(dist,90)*.0018)+")",pointerEvents:dist<38?"auto":"none"},active:dist<38};
}
function AudioWave({playing}:{playing:boolean}){return <div className={styles.waveforms} aria-label="Decorative audio waveform">
  {Array.from({length:43},(_,i)=><i key={i} className={playing?styles.wavePlaying:""} style={{"--wave-size":(14+Math.abs(Math.sin(i*1.87)*Math.cos(i*.32))*78)+"%","--delay":(i*31)+"ms"} as CSSProperties}/>)}
</div>}
function AudioIcon({kind}:{kind:"headphone"|"earbud"}){return kind==="headphone"?
<svg viewBox="0 0 150 150" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" aria-hidden="true"><path d="M27 89V69a48 48 0 0196 0v20"/><rect x="17" y="76" width="28" height="47" rx="13"/><rect x="105" y="76" width="28" height="47" rx="13"/><path d="M121 122q-4 20-34 20"/></svg>:
<svg viewBox="0 0 150 150" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" aria-hidden="true"><path d="M42 30C8 19 5 77 39 74l5 48M108 30c34-11 37 47 3 44l-5 48"/><path d="M38 42q-8 11 5 19M112 42q8 11-5 19"/></svg>}
function Showcase({project,tab,setTab}:{project:Project;tab:ExhibitTab;setTab:(s:ExhibitTab)=>void}){
  const audixo=project.name==="Audixo";
  const [playing,setPlaying]=useState(false);
  useEffect(()=>setPlaying(false),[tab,project.name]);
  return <div className={styles.exhibitScreen}>
    <div className={styles.screenToolbar}><span><i/> MUHAMMAD HADI / SELECTED WORK</span><span>{project.index} / 05</span></div>
    <div className={styles.screenBody} key={tab}>
      {tab==="overview"?<>
        <div className={styles.screenIntro}>
          <span className={styles.eyebrow}>PROJECT / {project.category}</span>
          <h3>{audixo?<>A modern audio<br/>experience for <em>creators.</em></>:project.tagline}</h3>
          <p>{project.description}</p>
          <a target="_blank" rel="noreferrer noopener" href={project.href}>EXPLORE LIVE PROJECT ↗</a>
          <button type="button" className={styles.minorAction} onClick={()=>setTab("audio")}>◇ Explore the showcase</button>
        </div>
        <div className={styles.screenPreview}>
          <div className={styles.previewChrome}><span>● ● ●</span><span>{new URL(project.href).hostname}</span></div>
          <img src={project.image} loading="lazy" alt={"Original screenshot of "+project.name}/>
        </div>
      </>:tab==="audio"?<div className={styles.audioPanel}>
          <span className={styles.eyebrow}>{audixo?"BROWSER AUDIO STUDIO":"PROJECT EXPERIENCE"}</span>
          <h3>{audixo?"Shape every sound.":project.name}</h3>
          <p>{audixo?"Explore the recording, trimming, vocal separation and effects workflow. This waveform is a visual demo, not a real audio player.":project.description}</p>
          <AudioWave playing={playing}/>
          <div className={styles.waveTools}><button type="button" onClick={()=>setPlaying(v=>!v)}>{playing?"Ⅱ Pause visual":"▷ Play visual"}</button>{(audixo?["RECORD","TRIM","VOCALS","EFFECTS"]:project.tags).map(s=><span key={s}>{s}</span>)}</div>
        </div>:tab==="screens"?<div className={styles.screensPanel}>
          <span className={styles.eyebrow}>ORIGINAL PROJECT SCREENSHOT</span>
          <img src={project.image} loading="lazy" alt={project.name+" screenshot"}/>
          <a href={project.href} target="_blank" rel="noopener noreferrer">OPEN LIVE WEBSITE ↗</a>
        </div>:<div className={styles.techPanel}>
          <span className={styles.eyebrow}>PROCESS & TECHNOLOGY</span>
          <h3>{project.name}</h3>
          <p>{project.description}</p>
          <div>{project.tags.map(t=><span key={t}>{t}</span>)}</div>
          <button type="button" onClick={()=>setTab("overview")}>← Back to Overview</button>
        </div>}
    </div>
    <div className={styles.screenFoot}><span>●&nbsp; ACTIVE PROJECT SHOWCASE</span><span>{project.year}</span></div>
  </div>;
}
function GalleryThumbnail(){return <div className={styles.outsideGallery}>
  <h3>Five gates. <em>Five worlds.</em></h3>
  <div className={styles.outsideGates}>{projects.map(item=><span key={item.index}><i><ProjectLogo project={item}/></i><b>{item.name}</b></span>)}</div>
</div>}
export default function ProjectRoom({project,progress,interactive,onExit}:Props){
  const [tab,setTab]=useState<ExhibitTab>("overview");
  const [yaw,setYaw]=useState(0);
  const [pitch,setPitch]=useState(0);
  const [exiting,setExiting]=useState(false);
  const start=useRef<{x:number;y:number;id:number}|null>(null);
  const timeout=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>{setTab("overview");setYaw(0);setPitch(0);setExiting(false)},[project.href]);
  useEffect(()=>()=>{if(timeout.current)clearTimeout(timeout.current)},[]);
  const exitRoom=()=>{
    if(exiting)return;
    setExiting(true);
    setYaw(180);
    setPitch(0);
    timeout.current=setTimeout(onExit,670);
  };
  const down=(event:PointerEvent<HTMLDivElement>)=>{
    if(!interactive||exiting||(event.target instanceof Element && event.target.closest("a,button,[role=tab]")))return;
    start.current={x:event.clientX,y:event.clientY,id:event.pointerId};
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move=(event:PointerEvent<HTMLDivElement>)=>{
    const s=start.current;
    if(!s||s.id!==event.pointerId||exiting||!interactive)return;
    setYaw(y=>normalize(y-(event.clientX-s.x)*.32));
    setPitch(p=>clamp(p+(event.clientY-s.y)*.1,-17,17));
    start.current={x:event.clientX,y:event.clientY,id:event.pointerId};
  };
  const up=(event:PointerEvent<HTMLDivElement>)=>{
    if(start.current?.id!==event.pointerId)return;
    start.current=null;
    if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const front=viewProps(yaw,0),right=viewProps(yaw,90),back=viewProps(yaw,180),left=viewProps(yaw,270);
  return <div className={[styles.room,interactive?styles.roomDrag:"",exiting?styles.roomExiting:""].join(" ")}
    style={{"--walk-in":progress,"--pitch":pitch+"deg","--brand":project.accent} as CSSProperties}
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    aria-label={"Explore "+project.name+" project room by dragging"}>
    <div className={styles.roomCeiling} aria-hidden="true"/>
    <div className={styles.roomColumns} aria-hidden="true"/>
    <div className={styles.roomMarble} aria-hidden="true"/>
    <div className={styles.roomFace} style={front.style} aria-hidden={!front.active} inert={!front.active}>
      <div className={styles.roomHeading}><small>✦ {project.name.toUpperCase()} / PROJECT ROOM ✦</small>
        <h2><span><ProjectLogo project={project}/></span>{project.name.toUpperCase()}</h2>
        <p>{project.category}</p></div>
      <div className={styles.roomMain}>
        <button type="button" className={styles.archExit} onClick={exitRoom} aria-label="Return to Five Gates gallery">
          <span className={styles.exitArchTop}>THE GALLERY</span>
          <span className={styles.exitMini}><GalleryThumbnail/></span>
          <strong>← RETURN TO GALLERY</strong>
        </button>
        <aside className={styles.infoPillar}>
          <div className={styles.infoIcon}><ProjectLogo project={project}/></div>
          <h3>About {project.name}</h3>
          <p>{project.description}</p>
          <div className={styles.infoBullets}>{project.tags.map(t=><span key={t}>✦ {t}</span>)}</div>
        </aside>
        <div className={styles.mainShowcase}><Showcase project={project} tab={tab} setTab={setTab}/></div>
        <aside className={styles.featuresPillar}>
          <span className={styles.featureSpark}>✦</span>
          <h3>Key Features</h3>
          {(project.name==="Audixo"?audixoFeatures:project.tags.map(x=>({icon:"✦",title:x,subtitle:project.tagline}))).map(item=><button key={item.title} type="button" onClick={()=>setTab("audio")}>
            <span>{item.icon}</span><b>{item.title}</b><small>{item.subtitle}</small></button>)}
        </aside>
      </div>
      <div className={styles.roomLower}>
        <button className={styles.pedestal} type="button" onClick={()=>setTab("audio")}><span><AudioIcon kind="headphone"/></span><b>Explore Audio Tools ›</b></button>
        <div className={styles.roomTabs} role="tablist" aria-label="Room displays">
          {tabs.map(item=><button key={item.id} type="button" role="tab" aria-selected={tab===item.id}
          className={tab===item.id?styles.currentTab:""} onClick={()=>setTab(item.id)}><span>{item.icon}</span>{item.label}</button>)}
        </div>
        <button className={styles.pedestal} type="button" onClick={()=>setTab("screens")}><span><AudioIcon kind="earbud"/></span><b>See Project Screens ›</b></button>
      </div>
    </div>
    <div className={styles.roomFace} style={right.style} aria-hidden={!right.active} inert={!right.active}>
      <div className={styles.sideRoom}>
        <span>PROJECT DETAILS / {project.name.toUpperCase()}</span>
        <h3>Beyond<br/><em>the screen.</em></h3>
        <p>{project.description}</p>
        <div className={styles.sideFrames}>{project.tags.map(t=><button key={t} type="button" onClick={()=>{setTab("tech");setYaw(0)}}>{t} ↗</button>)}</div>
        <button type="button" onClick={()=>setYaw(0)}>↶ VIEW MAIN SCREEN</button>
      </div>
    </div>
    <div className={styles.roomFace} style={back.style} aria-hidden={!back.active} inert={!back.active}>
      <div className={styles.backPortal}>
        <span>THE GALLERY IS JUST OUTSIDE</span>
        <GalleryThumbnail/>
        <button type="button" onClick={exitRoom}>← RETURN TO THE GALLERY</button>
        <p>Click the open gate to return to all five projects.</p>
      </div>
    </div>
    <div className={styles.roomFace} style={left.style} aria-hidden={!left.active} inert={!left.active}>
      <div className={styles.sideRoom}>
        <span>IMMERSIVE PORTFOLIO / 2026</span>
        <h3>Made to<br/><em>explore.</em></h3>
        <p>Move your cursor to explore the room and discover the project from different angles.</p>
        <div className={styles.sideFrames}><button type="button" onClick={()=>setYaw(0)}>▣ PROJECT SCREEN</button><button type="button" onClick={()=>setYaw(180)}>↶ THE GALLERY</button></div>
      </div>
    </div>
    {interactive&&<div className={styles.roomControls}>
      <span>DRAG TO LOOK AROUND</span>
      <button type="button" aria-label="Turn left" onClick={()=>setYaw(y=>normalize(y+45))}>←</button>
      <button type="button" aria-label="Look front" onClick={()=>{setYaw(0);setPitch(0)}}>◎</button>
      <button type="button" aria-label="Look behind" onClick={()=>{setYaw(180);setPitch(0)}}>↶</button>
      <button type="button" aria-label="Turn right" onClick={()=>setYaw(y=>normalize(y-45))}>→</button>
    </div>}
  </div>;
}
