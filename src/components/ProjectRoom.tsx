"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import type { Project } from "@/lib/projects";
import { projects } from "@/lib/projects";
import ProjectLogo from "./ProjectLogo";
import styles from "./TrueRoom.module.css";

type Props = { project: Project; progress: number; interactive: boolean; onExit: () => void };
type Panel = "overview" | "audio" | "screens" | "tech";
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const nearAngle = (angle: number, target: number) => Math.abs(Math.atan2(Math.sin(angle - target), Math.cos(angle - target)));
const deg = (value: number) => value * Math.PI / 180;
const menu: { key: Panel; icon: string; title: string }[] = [
  { key: "overview", icon: "▣", title: "Overview" },
  { key: "audio", icon: "♫", title: "Audio Showcase" },
  { key: "screens", icon: "▧", title: "Screens Gallery" },
  { key: "tech", icon: "⌘", title: "Tech & Process" },
];

function CameraController({ progress, yaw, pitch }: {progress: number;yaw: number;pitch: number}) {
  const {camera, invalidate} = useThree();
  useEffect(() => invalidate(), [camera, invalidate, pitch, progress, yaw]);
  useFrame((_, dt) => {
    const wantedZ = THREE.MathUtils.lerp(9.4, 0.3, progress);
    const blend = 1 - Math.exp(-8 * Math.min(dt, 0.075));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, wantedZ, blend);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.76, blend);
    camera.rotation.order = "YXZ";
    const deltaYaw = Math.atan2(Math.sin(yaw - camera.rotation.y), Math.cos(yaw - camera.rotation.y));
    camera.rotation.y += deltaYaw * blend;
    camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, pitch, blend);
    camera.updateMatrixWorld();
    if (Math.abs(wantedZ-camera.position.z)>.004 || Math.abs(deltaYaw)>.003 || Math.abs(pitch-camera.rotation.x)>.003) invalidate();
  });
  return null;
}
function Wall({position,rotation=[0,0,0],size,color="#140e1e"}:{
 position:[number,number,number];rotation?:[number,number,number];size:[number,number];color?:string;
}) {
  return <mesh position={position} rotation={rotation}>
    <planeGeometry args={size}/><meshStandardMaterial color={color} roughness={.74} metalness={.18} side={THREE.DoubleSide}/>
  </mesh>;
}
function GlowStrip({position,rotation=[0,0,0],size,color="#ff3d9a"}:{
  position:[number,number,number];rotation?:[number,number,number];size:[number,number];color?:string;
}) {
  return <mesh position={position} rotation={rotation}><planeGeometry args={size}/>
    <meshBasicMaterial color={color} toneMapped={false} side={THREE.DoubleSide}/>
  </mesh>;
}
function Door({x,index,accent}:{x:number;index:number;accent:string}){
  return <group position={[x,0,10]}>
    <mesh position={[0,2.2,-.04]}>
      <boxGeometry args={[1.99,4.4,.17]}/><meshStandardMaterial color="#170b20" roughness={.46} metalness={.46}/>
    </mesh>
    <mesh position={[0,2.1,-.15]}>
      <planeGeometry args={[1.75,3.9]}/><meshStandardMaterial color="#210d2b" roughness={.47}/>
    </mesh>
    <mesh position={[-.96,2.2,-.19]}><boxGeometry args={[.05,4.4,.06]}/><meshBasicMaterial color={accent}/></mesh>
    <mesh position={[.96,2.2,-.19]}><boxGeometry args={[.05,4.4,.06]}/><meshBasicMaterial color={accent}/></mesh>
    <mesh position={[0,4.37,-.19]}><boxGeometry args={[1.94,.07,.05]}/><meshBasicMaterial color={accent}/></mesh>
    <mesh position={[.63,1.9,-.25]}><sphereGeometry args={[.12,8,8]}/><meshStandardMaterial color="#ffd2e9" metalness={.7} roughness={.19}/></mesh>
    <Text position={[0,3.17,-.28]} rotation={[0,Math.PI,0]} fontSize={.36} color="#f5b6e0" anchorX="center" anchorY="middle">{projects[index].wordmark}</Text>
  </group>;
}
function RoomScene({progress,yaw,pitch}: {progress:number;yaw:number;pitch:number}) {
  return <>
    <color attach="background" args={["#090611"]}/>
    <ambientLight intensity={1.2}/>
    <hemisphereLight args={["#ba76d8","#160918",.92]}/>
    <pointLight position={[0,5,-3]} color="#ef5ebc" intensity={10} distance={13}/>
    <pointLight position={[-6,3,1]} color="#e85ddc" intensity={6} distance={9}/>
    <pointLight position={[6,4,1]} color="#894dfa" intensity={7} distance={9}/>
    <CameraController progress={progress} yaw={yaw} pitch={pitch}/>
    <Wall position={[0,0,0]} rotation={[-Math.PI/2,0,0]} size={[17,20]} color="#22152d"/>
    <Wall position={[0,6.5,0]} rotation={[Math.PI/2,0,0]} size={[17,20]} color="#100916"/>
    <Wall position={[0,3.25,-7.5]} size={[17,6.5]} color="#1b1024"/>
    <Wall position={[-8.5,3.25,0]} rotation={[0,Math.PI/2,0]} size={[20,6.5]} color="#1e1128"/>
    <Wall position={[8.5,3.25,0]} rotation={[0,-Math.PI/2,0]} size={[20,6.5]} color="#171021"/>
    {/* Real rear doorway with a see-through opening, not a mirrored screenshot. */}
    <Wall position={[-6.4,3.25,7.5]} size={[4.2,6.5]} color="#160c20"/>
    <Wall position={[6.4,3.25,7.5]} size={[4.2,6.5]} color="#160c20"/>
    <Wall position={[0,5.8,7.5]} size={[8.6,1.4]} color="#160c20"/>
    <GlowStrip position={[0,6.34,-7.42]} size={[16.3,.07]}/>
    <GlowStrip position={[0,.14,-7.43]} size={[16.3,.065]} color="#a855f7"/>
    {[-8.35,8.35].map(x=><group key={x}>
      <GlowStrip position={[x,3.05,-3]} rotation={[0,Math.sign(x)*Math.PI/2,0]} size={[.07,5.7]}/>
      <GlowStrip position={[x,3.05,3.6]} rotation={[0,Math.sign(x)*Math.PI/2,0]} size={[.07,5.7]} color="#a855f7"/>
    </group>)}
    {[-4.85,4.85].map(x=><group key={x}>
      <GlowStrip position={[x,3.1,-7.38]} size={[.06,4.7]}/>
      <GlowStrip position={[x,5.44,-7.38]} size={[3,.045]} color="#ab62f6"/>
    </group>)}
    <mesh position={[0,3.2,-7.32]}><planeGeometry args={[8.8,4.58]}/><meshStandardMaterial color="#08040e" metalness={.25} roughness={.48}/></mesh>
    <GlowStrip position={[0,5.52,-7.29]} size={[8.95,.06]}/>
    <GlowStrip position={[0,.86,-7.29]} size={[8.95,.06]} color="#b15be9"/>
    {[-4.46,4.46].map(x=><GlowStrip key={x} position={[x,3.19,-7.29]} size={[.05,4.69]}/>)}
    {/* Architectural neon rails and marble lines reinforce real parallax while turning. */}
    {[-5.8,-3.2,0,3.2,5.8].map(z=><GlowStrip key={z} position={[0,.018,z]} rotation={[-Math.PI/2,0,0]} size={[15,.022]} color="#7b347e"/>)}
    {[-7.2,-4,4,7.2].map(x=><GlowStrip key={x} position={[x,.022,0]} rotation={[-Math.PI/2,0,0]} size={[.02,18]} color="#78366d"/>)}
    <GlowStrip position={[-4.3,3.25,7.43]} size={[.09,5.05]}/>
    <GlowStrip position={[4.3,3.25,7.43]} size={[.09,5.05]}/>
    <GlowStrip position={[0,5.74,7.43]} size={[8.5,.1]}/>
    {/* Gallery beyond the doorway, in the same 3D coordinate system. */}
    <Wall position={[0,3,10.4]} size={[17.2,6.0]} color="#130a1b"/>
    <GlowStrip position={[0,6.15,10.3]} size={[16,.08]} color="#f36cbf"/>
    {projects.map((p,i)=><Door key={p.index} index={i} x={-5.9+i*2.95} accent={p.accent}/>)}
  </>;
}

function Overview({project,tab,setTab}:{project:Project;tab:Panel;setTab:(v:Panel)=>void}) {
  const audixo=project.name==="Audixo";
  return <div className={styles.exhibit}>
    <div className={styles.exhibitTop}><span>✦ MUHAMMAD HADI / PROJECT ROOM</span><span>{project.index} / 05</span></div>
    <div className={styles.exhibitContent}>
      {tab==="overview" ? <>
        <div className={styles.copy}>
          <small>{project.category}</small>
          <h3>{audixo ? <>A modern audio<br/>experience for <em>creators.</em></> : project.tagline}</h3>
          <p>{project.description}</p>
          <a href={project.href} target="_blank" rel="noopener noreferrer">EXPLORE LIVE PROJECT ↗</a>
        </div>
        <div className={styles.sitePreview}>
          <div className={styles.browserChrome}>● ● ● <span>{new URL(project.href).hostname}</span></div>
          <img src={project.image} alt={project.name+" screenshot"} loading="lazy"/>
        </div>
      </> : tab==="audio" ? <div className={styles.altPanel}>
        <small>{audixo?"BROWSER-BASED AUDIO STUDIO":"PROJECT SHOWCASE"}</small>
        <h3>{audixo?"An audio experience built for creators.":project.name}</h3>
        <p>{project.description}</p>
        <div className={styles.wave}>{Array.from({length:38},(_,i)=><i key={i} style={{height:(15+Math.abs(Math.sin(i*1.6))*75)+"%"}}/>)}</div>
        <a href={project.href} target="_blank" rel="noopener noreferrer">TRY THE REAL PROJECT ↗</a>
      </div> : tab==="screens" ? <div className={styles.altPanel}>
        <small>ORIGINAL PROJECT SCREENSHOT</small>
        <img src={project.image} alt={project.name+" screenshot"} className={styles.fullPreview}/>
        <a href={project.href} target="_blank" rel="noopener noreferrer">OPEN LIVE WEBSITE ↗</a>
      </div> : <div className={styles.altPanel}>
        <small>TECHNOLOGIES & PROCESS</small><h3>{project.name}</h3>
        <p>{project.description}</p><div className={styles.tags}>{project.tags.map(t=><span key={t}>{t}</span>)}</div>
        <button onClick={()=>setTab("overview")} type="button">← Back to Overview</button>
      </div>}
    </div>
    <div className={styles.exhibitBottom}><span>● ACTIVE PROJECT SHOWCASE</span><span>{project.year}</span></div>
  </div>;
}

export default function ProjectRoom({project,progress,interactive,onExit}: Props) {
  const [tab,setTab]=useState<Panel>("overview");
  const [yaw,setYaw]=useState(0);
  const [pitch,setPitch]=useState(0);
  const [returning,setReturning]=useState(false);
  const [supported,setSupported]=useState<boolean|null>(null);
  const pointer=useRef<{id:number;x:number;y:number}|null>(null);
  const exitTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  useEffect(()=>{
    try{const canvas=document.createElement("canvas");setSupported(Boolean(canvas.getContext("webgl2")||canvas.getContext("webgl")));}catch{setSupported(false);}
  },[]);
  useEffect(()=>{setTab("overview");setYaw(0);setPitch(0);setReturning(false)},[project.href]);
  useEffect(()=>()=>{if(exitTimer.current)clearTimeout(exitTimer.current)},[]);
  const exit=()=>{
    if(returning)return;
    setReturning(true);setYaw(Math.PI);setPitch(0);
    exitTimer.current=setTimeout(onExit,850);
  };
  const down=(e:PointerEvent<HTMLDivElement>)=>{
    if(!interactive||returning||(e.target instanceof Element && e.target.closest("button,a,[role=tab]")))return;
    pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY};
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move=(e:PointerEvent<HTMLDivElement>)=>{
    const p=pointer.current;
    if(!p||p.id!==e.pointerId||!interactive||returning)return;
    setYaw(y=>y-(e.clientX-p.x)*.0053);
    setPitch(pitch=>clamp(pitch+(e.clientY-p.y)*.0035,-.46,.46));
    pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  const up=(e:PointerEvent<HTMLDivElement>)=>{
    if(pointer.current?.id!==e.pointerId)return;
    pointer.current=null;
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const front = nearAngle(yaw,0);
  const back = nearAngle(yaw,Math.PI);
  const side = Math.min(nearAngle(yaw,Math.PI/2),nearAngle(yaw,-Math.PI/2));
  const frontOpacity=clamp((1.10-front)/.38,0,1);
  const rearOpacity=clamp((.9-back)/.30,0,1);
  if(supported===false) return <div className={styles.noWebgl}><h3>{project.name}</h3><p>This device cannot display the 3D room.</p><img src={project.image} alt={project.name}/><a href={project.href} target="_blank" rel="noopener noreferrer">Open project ↗</a><button type="button" onClick={onExit}>← Back to Five Gates</button></div>;
  return <div className={[styles.room,interactive?styles.interactive:""].join(" ")}
     onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
     aria-label={project.name+" true 3D room. Drag to look around."}>
    {supported!==null&&<Canvas frameloop="demand" dpr={[1,1.4]}
      camera={{position:[0,1.76,9.4],fov:72,near:.03,far:70}}
      gl={{alpha:false,antialias:true,powerPreference:"low-power"}}>
      <RoomScene progress={progress} yaw={yaw} pitch={pitch}/>
    </Canvas>}
    {/* Content lives in accessible HTML. The underlying physical room is real WebGL 3D. */}
    <div className={styles.frontDisplay} style={{opacity:frontOpacity,pointerEvents:front<.6&&interactive?"auto":"none"}} aria-hidden={front>1.05} inert={front>.65||!interactive}>
      <div className={styles.brandHeading}><span><ProjectLogo project={project}/></span><div><strong>{project.name.toUpperCase()}</strong><small>{project.category}</small></div></div>
      <div className={styles.exhibitionRow}>
        <aside className={styles.sidePanel}>
          <div className={styles.sideIcon}><ProjectLogo project={project}/></div><h3>About {project.name}</h3>
          <p>{project.description}</p><div className={styles.bullets}>{project.tags.map(t=><span key={t}>✦ {t}</span>)}</div>
        </aside>
        <Overview project={project} tab={tab} setTab={setTab}/>
        <aside className={styles.sidePanel}><span className={styles.spark}>✧</span><h3>Key Features</h3>
          {(project.name==="Audixo"?["Recording","Audio Trimming","Vocal Separation","Audio Effects"]:project.tags).map(t=><button type="button" key={t} onClick={()=>setTab("audio")}>◈ {t}</button>)}
        </aside>
      </div>
      <div className={styles.controls}>
        {menu.map(v=><button key={v.key} type="button" className={tab===v.key?styles.activeTab:""} onClick={()=>setTab(v.key)}>
          <span>{v.icon}</span>{v.title}</button>)}
      </div>
    </div>
    <div className={styles.rearDisplay} style={{opacity:rearOpacity,pointerEvents:back<.55&&interactive?"auto":"none"}} aria-hidden={back>.9} inert={back>.6||!interactive}>
      <span>THROUGH THE GATE • FIVE WORLDS</span><h3>The gallery is right outside.</h3>
      <div className={styles.miniGates}>{projects.map(p=><span key={p.index}><ProjectLogo project={p}/><small>{p.name}</small></span>)}</div>
      <button type="button" onClick={exit}>← RETURN TO THE GALLERY</button>
    </div>
    {side<.48&&interactive&&<div className={styles.sideHint}>THE ROOM CONTINUES AROUND YOU • DRAG TO EXPLORE</div>}
    {interactive&&<div className={styles.lookBar}>
      <span>DRAG TO LOOK AROUND</span>
      <button type="button" onClick={()=>setYaw(y=>y+deg(35))} aria-label="Look left">←</button>
      <button type="button" onClick={()=>{setYaw(0);setPitch(0)}} aria-label="Look front">◎</button>
      <button type="button" onClick={()=>{setYaw(Math.PI);setPitch(0)}} aria-label="Look behind">↶</button>
      <button type="button" onClick={()=>setYaw(y=>y-deg(35))} aria-label="Look right">→</button>
    </div>}
  </div>;
}
