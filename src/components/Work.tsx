"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { projects } from "@/lib/projects";
import ProjectLogo from "./ProjectLogo";
import styles from "./FiveGates.module.css";

const ProjectRoom = dynamic(() => import("./ProjectRoom"), {
  ssr:false,
  loading:()=> <div className={styles.roomLoading}>Opening the gallery...</div>,
});
const clamp=(n:number)=>Math.min(1,Math.max(0,n));

function Gate({item,index,selected,onClick}:{item:(typeof projects)[number];index:number;selected:boolean;onClick:(event:MouseEvent<HTMLButtonElement>)=>void}) {
  return <button type="button" className={styles.gate} data-selected={selected?"true":undefined}
    aria-pressed={selected} aria-label={"Open "+item.name+" gate"} onClick={onClick}
    style={{"--gate-accent":item.accent} as CSSProperties}>
      <span className={styles.archOuter}>
        <span className={styles.archInner}>
          <span className={styles.portalLight}/>
          <span className={styles.doorPanel}>
            <span className={styles.doorNo}>{String(index+1).padStart(2,"0")}</span>
            <span className={styles.logo}><ProjectLogo project={item}/></span>
            <strong className={styles.gateName}>{item.name}</strong>
            <span className={styles.gateSubtitle}>{item.category}</span>
            <span className={styles.waveArt} aria-hidden="true">
              <svg viewBox="0 0 200 70" preserveAspectRatio="none" fill="none">
                {Array.from({length:7},(_,i)=><path key={i} d={"M0 "+(35+i*2)+" Q50 "+(65+i*3)+" 100 "+(35-i*3)+" T200 "+(39+i*2)} stroke="currentColor" strokeWidth=".75" opacity={.35+i*.065}/>)}
              </svg>
            </span>
            <span className={styles.handle} aria-hidden="true"><span/></span>
            <span className={styles.enterPill}>ENTER PROJECT ↗</span>
          </span>
        </span>
      </span>
    </button>;
}

export default function Work() {
  const root=useRef<HTMLElement>(null);
  const frame=useRef(0);
  const [selected,setSelected]=useState<number|null>(null);
  const [progress,setProgress]=useState(0);
  const [gateOffset,setGateOffset]=useState(0);
  const [reduceMotion,setReduceMotion]=useState(false);

  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion:reduce)");
    const change=()=>setReduceMotion(media.matches);
    change(); media.addEventListener("change",change);
    return ()=>media.removeEventListener("change",change);
  },[]);

  useEffect(()=>{
    if(selected===null)return;
    const measure=()=>{
      frame.current=0;
      const box=root.current?.getBoundingClientRect();if(!box)return;
      const distance=Math.max(1,box.height-innerHeight);
      setProgress(clamp(-box.top/distance));
    };
    const schedule=()=>{if(!frame.current)frame.current=requestAnimationFrame(measure)};
    measure();
    addEventListener("scroll",schedule,{passive:true});
    addEventListener("resize",schedule);
    return ()=>{removeEventListener("scroll",schedule);removeEventListener("resize",schedule);cancelAnimationFrame(frame.current);frame.current=0};
  },[selected]);

  const exit=useCallback(()=>{
    if(root.current)window.scrollTo({top:window.scrollY+root.current.getBoundingClientRect().top,behavior:"instant"});
    setSelected(null);setProgress(0);
  },[]);
  useEffect(()=>{
    if(selected===null)return;
    const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")exit()};
    addEventListener("keydown",onKey);return ()=>removeEventListener("keydown",onKey);
  },[exit,selected]);

  const active=selected===null?null:projects[selected];
  const fade=clamp((progress-.13)/.31);
  const roomProgress=clamp((progress-.23)/.55);
  const roomReady=progress>=.69;
  return <section id="work" ref={root} className={[styles.section,active?styles.expanded:""].join(" ")}
    style={{"--progress":progress,"--fade":fade} as CSSProperties} aria-label="Selected work, interactive five gates">
    <div className={styles.viewport}>
      <div className={styles.archCeiling} aria-hidden="true"/>
      <div className={styles.sideArchitectural} aria-hidden="true"/>
      <div className={styles.floor} aria-hidden="true"/>
      <div className={styles.gallery} data-fading={fade>.85?"true":undefined}
        style={{"--zoom-scale":1+progress*2.35,"--zoom-offset":active ? gateOffset * ((1+progress*2.35)-1+clamp(progress/.24))+"px" : "0px"} as CSSProperties}>
        <header className={styles.heading}>
          <span>MUHAMMAD HADI / SELECTED WORK</span>
          <h2>Five gates. <em>Five worlds.</em></h2>
          <p>Choose a door to enter the experience. Or keep scrolling to explore the rest.</p>
          <span className={styles.headingEmblem} aria-hidden="true">✦</span>
        </header>
        <div className={styles.gateRow} role="group" aria-label="Five project doors" inert={fade>.85}>
          {projects.map((item,index)=><Gate key={item.index} item={item} index={index}
            selected={index===selected} onClick={(event)=>{if(selected===null){const rect=event.currentTarget.getBoundingClientRect();setGateOffset(window.innerWidth/2 - (rect.left + rect.width/2));setProgress(0);setSelected(index)}}}/>)}
        </div>
      </div>
      {active&&<div className={styles.roomLayer} data-interactive={roomReady?"true":undefined}
        style={{opacity:fade}}><ProjectRoom project={active} progress={reduceMotion?1:roomProgress}
        interactive={roomReady} onExit={exit}/></div>}
      {active&&<button type="button" className={styles.exitTop} onClick={exit}>← EXIT ROOM</button>}
      <div className={styles.hint} aria-live="polite">
        {selected===null?"✦ CLICK A DOOR TO ENTER  •  SCROLL TO CONTINUE ↓":
          roomReady?"✦ DRAG TO LOOK AROUND  •  CLICK EXIT TO RETURN":
          "✦ GATE OPENED  •  SCROLL TO ENTER ↓"}
      </div>
    </div>
  </section>;
}
