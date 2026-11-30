"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { projects, type Project } from "@/lib/projects";
import styles from "./ImmersiveRoom.module.css";

type Destination = "gallery" | "about";
type Props = { project: Project; onLeave: (where: Destination) => void; active: boolean };
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const ease=(t:number)=>t*t*(3-2*t);
const turn=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

function lines(ctx:CanvasRenderingContext2D,text:string,x:number,y:number,max:number,step:number,limit=5){
 let line="",n=0;
 for(const word of text.split(" ")){
  const candidate=line?line+" "+word:word;
  if(ctx.measureText(candidate).width>max&&line){ctx.fillText(line,x,y+n*step);n++;line=word;if(n>=limit)return;}
  else line=candidate;
 }
 if(line&&n<limit)ctx.fillText(line,x,y+n*step);
}
function contain(ctx:CanvasRenderingContext2D,img:HTMLImageElement,x:number,y:number,w:number,h:number){
 const s=Math.min(w/img.naturalWidth,h/img.naturalHeight),iw=img.naturalWidth*s,ih=img.naturalHeight*s;
 ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);
}

export default function ImmersiveRoom({project,onLeave,active}:Props){
 const host=useRef<HTMLDivElement>(null);
 const leaveRef=useRef(onLeave);leaveRef.current=onLeave;
 const activeRef=useRef(active);activeRef.current=active;
 const controls=useRef<{look:(direction:string)=>void;exit:(where:Destination)=>void;walk:(amount:number)=>void}|null>(null);
 const [ready,setReady]=useState(false);
 const [fallback,setFallback]=useState(false);
 const [hint,setHint]=useState("DRAG TO LOOK AROUND");
 useEffect(()=>{
  const el=host.current;if(!el)return;
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"low-power"});}
  catch{setFallback(true);return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.setClearColor("#08060c");renderer.domElement.tabIndex=0;
  renderer.domElement.setAttribute("aria-label","Interactive three dimensional project room. Drag to look, arrow keys to look, W and S to walk.");
  el.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(70,1,.045,55);
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas=renderer.domElement;
  const resources=new Set<THREE.Texture>();
  const hitTargets:THREE.Object3D[]=[];
  let disposed=false,frame=0,last=0,started=0,screenUpdate=0,lastSlide=-1;
  let yaw=0,pitch=0,desiredYaw=0,desiredPitch=0,walkZ=.9,exiting:Destination|null=null,exitAt=0,exitFrom=0,exitX=0,exitZ=0;
  let entryDone=false,dirty=true;
  let drag:{id:number;x:number;y:number;total:number}|null=null;
  let screenshot:HTMLImageElement|null=null,portrait:HTMLImageElement|null=null;
  const basic=(color:string)=>new THREE.MeshBasicMaterial({color});
  const wallMat=new THREE.MeshStandardMaterial({color:"#271c2b",roughness:.84,metalness:.12});
  const darkMat=new THREE.MeshStandardMaterial({color:"#100a15",roughness:.61,metalness:.24});
  const trimMat=new THREE.MeshStandardMaterial({color:"#56304d",roughness:.44,metalness:.48});
  const pink=basic("#ff66b0"),purple=basic("#ac66f5"),subtle=basic("#4d254e");
  const frameMat=basic("#e85ba9");
  function box(x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material){
   const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);scene.add(mesh);return mesh;
  }
  function plane(x:number,y:number,z:number,w:number,h:number,ry:number,mat:THREE.Material){
   const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);mesh.position.set(x,y,z);mesh.rotation.y=ry;scene.add(mesh);return mesh;
  }
  function surface(w:number,h:number){
   const c=document.createElement("canvas");c.width=w;c.height=h;
   const ctx=c.getContext("2d")!;const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
   texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());resources.add(texture);
   return {c,ctx,texture,mat:new THREE.MeshBasicMaterial({map:texture,toneMapped:false})};
  }
  const stage=surface(1600,900),about=surface(960,1120),exitSign=surface(900,180);
  function backdrop(ctx:CanvasRenderingContext2D,w:number,h:number){
   const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,"#251123");g.addColorStop(.5,"#100b18");g.addColorStop(1,"#2a1533");
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.strokeStyle="#ee7bbd";ctx.lineWidth=3;ctx.strokeRect(11,11,w-22,h-22);
  }
  function drawStage(slide:number){
   const ctx=stage.ctx;backdrop(ctx,1600,900);
   ctx.fillStyle="#f695cf";ctx.font="600 25px sans-serif";ctx.fillText("MUHAMMAD HADI   /   SELECTED WORK",64,77);
   ctx.fillStyle="#e9d3ea";ctx.font="24px sans-serif";ctx.textAlign="right";ctx.fillText(project.index+" / 05",1536,77);ctx.textAlign="left";
   ctx.fillStyle="#fdf4fa";ctx.font="bold 76px sans-serif";lines(ctx,project.name,64,184,1470,80,1);
   ctx.font="27px sans-serif";ctx.fillStyle="#e5a7d0";ctx.fillText(project.category.toUpperCase(),68,231);
   ctx.strokeStyle="#7b4775";ctx.beginPath();ctx.moveTo(64,267);ctx.lineTo(1536,267);ctx.stroke();
   ctx.fillStyle="#fcf2fa";ctx.font="bold 46px sans-serif";
   const features=project.name==="Audixo"?["Browser recording","Audio trimming","Vocal separation","Creative effects"]:project.tags;
   if(slide%2===0){
    lines(ctx,project.tagline,68,350,520,55,2);
    ctx.fillStyle="#d5c3d8";ctx.font="28px sans-serif";lines(ctx,project.description,68,475,510,38,6);
   }else{
    ctx.fillText("What it does",68,350);
    ctx.font="bold 29px sans-serif";features.forEach((f,i)=>{ctx.fillStyle="#f98acb";ctx.fillText("◆",70,423+i*55);ctx.fillStyle="#eadbec";ctx.fillText(f,108,423+i*55);});
   }
   ctx.fillStyle="#0a0711";ctx.fillRect(641,305,895,474);ctx.strokeStyle="#c96ab1";ctx.lineWidth=3;ctx.strokeRect(641,305,895,474);
   if(screenshot)contain(ctx,screenshot,653,317,871,450);
   else{ctx.font="28px sans-serif";ctx.fillStyle="#d6a9d0";ctx.fillText("Loading project preview…",700,555);}
   ctx.fillStyle="#e767ad";ctx.fillRect(68,744,510,65);ctx.fillStyle="#160a1e";ctx.font="bold 25px sans-serif";ctx.fillText("EXPLORE LIVE PROJECT   ↗",95,785);
   ctx.fillStyle="#c8a3c4";ctx.font="21px sans-serif";ctx.fillText("CLICK THE WALL DISPLAY TO OPEN THE PROJECT",64,857);
   ctx.textAlign="right";ctx.fillText("PROJECT "+(slide%2+1)+" / 2",1536,857);ctx.textAlign="left";
   stage.texture.needsUpdate=true;dirty=true;
  }
  function drawAbout(){
   const ctx=about.ctx;backdrop(ctx,960,1120);
   ctx.fillStyle="#eaa4d3";ctx.font="bold 25px sans-serif";ctx.fillText("MEET THE DEVELOPER",60,78);
   if(portrait)contain(ctx,portrait,100,118,760,555);
   ctx.fillStyle="#f9eff9";ctx.font="bold 54px sans-serif";ctx.fillText("Muhammad Hadi",60,756);
   ctx.fillStyle="#f393ce";ctx.font="34px sans-serif";ctx.fillText("From a first idea to a live product.",60,814);
   ctx.fillStyle="#dcc8dd";ctx.font="26px sans-serif";lines(ctx,"Independent web developer. I build interfaces, live products and thoughtful digital experiences.",60,878,840,35,3);
   ctx.fillStyle="#e867b0";ctx.fillRect(60,1010,840,65);ctx.fillStyle="#160a1e";ctx.font="bold 27px sans-serif";ctx.fillText("CONTINUE TO ABOUT  ↓",92,1052);
   about.texture.needsUpdate=true;dirty=true;
  }
  function load(src:string,callback:(img:HTMLImageElement)=>void){const img=new Image();img.onload=()=>{if(!disposed)callback(img)};img.src=src;}
  drawStage(0);drawAbout();
  load(project.image,img=>{screenshot=img;drawStage(Math.max(0,lastSlide));});
  load("/hadi-cutout.webp",img=>{portrait=img;drawAbout();});
  backdrop(exitSign.ctx,900,180);exitSign.ctx.fillStyle="#fff0f8";exitSign.ctx.font="bold 53px sans-serif";exitSign.ctx.textAlign="center";exitSign.ctx.fillText("OUT NOW  ↗",450,111);exitSign.texture.needsUpdate=true;
  scene.add(new THREE.AmbientLight("#e2c0e0",2.3));
  const keyLight=new THREE.PointLight("#ffa6d6",23,22);keyLight.position.set(-4,4,-3);scene.add(keyLight);
  const rimLight=new THREE.PointLight("#b06bfa",22,22);rimLight.position.set(4,4,4);scene.add(rimLight);
  // World dimensions: 14m wide, 5.6m high, continuous foyer beyond the rear doorway.
  box(0,-.13,2.7,14,.26,23,darkMat);box(0,5.65,2.7,14,.24,23,wallMat);
  box(-7,2.8,2.7,.24,5.6,23,wallMat);box(7,2.8,2.7,.24,5.6,23,wallMat);
  box(0,2.8,-6.4,14,5.6,.22,wallMat);
  // Main project display, physically fixed to the wall.
  box(0,2.9,-6.22,9.1,5.12,.25,trimMat);
  box(0,2.9,-6.05,8.83,4.96,.10,frameMat);
  const screen=plane(0,2.9,-5.98,8.533333,4.8,0,stage.mat);screen.userData.action="project";hitTargets.push(screen);
  // Rear wall with a real opening and trim. The camera travels through this opening.
  box(-4.7,2.8,5.6,4.6,5.6,.26,wallMat);box(4.7,2.8,5.6,4.6,5.6,.26,wallMat);
  box(0,5.1,5.6,4.8,1,.26,wallMat);
  for(const x of [-2.4,2.4]){
   box(x,2.32,5.48,.13,4.64,.15,trimMat);box(x,2.32,5.37,.055,4.64,.06,pink);
  }
  box(0,4.64,5.48,4.9,.13,.15,pink);
  const out=plane(0,4.99,5.43,2.5,.48,Math.PI,exitSign.mat);out.userData.action="gallery";hitTargets.push(out);
  const doorwayTarget=plane(0,2.3,5.4,4.55,4.5,Math.PI,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));doorwayTarget.userData.action="gallery";hitTargets.push(doorwayTarget);
  // Actual five-gate foyer beyond the opening (not a flipped screenshot).
  box(0,2.8,13.4,14,5.6,.22,wallMat);
  for(let i=0;i<projects.length;i++){
   const p=projects[i],x=(i-2)*2.43;
   box(x,2.13,13.22,2.14,4.22,.18,trimMat);
   box(x,2.12,13.08,1.94,4.02,.12,darkMat);
   const door=surface(360,660);backdrop(door.ctx,360,660);
   door.ctx.fillStyle="#f58ec6";door.ctx.textAlign="center";door.ctx.font="bold 26px sans-serif";door.ctx.fillText(p.index,180,86);
   door.ctx.font="bold 76px sans-serif";door.ctx.fillText(p.wordmark,180,220);door.ctx.font="bold 24px sans-serif";
   const name=p.name.split(" ");let line="",row=0;for(const w of name){if(door.ctx.measureText(line+" "+w).width>295&&line){door.ctx.fillText(line,180,300+row*32);line=w;row++;}else line+=(line?" ":"")+w;}door.ctx.fillText(line,180,300+row*32);
   door.ctx.font="20px sans-serif";door.ctx.fillText("ENTER PROJECT",180,590);door.texture.needsUpdate=true;
   plane(x,2.12,12.99,1.78,3.82,Math.PI,door.mat);
   box(x-.99,2.13,12.99,.05,4.15,.04,pink);box(x+.99,2.13,12.99,.05,4.15,.04,purple);
  }
  // About portrait panel on the right-hand wall, visibly part of the room.
  box(6.83,2.65,0.8,.17,4.55,3.97,trimMat);
  const bio=plane(6.72,2.65,.8,3.8,4.42,-Math.PI/2,about.mat);bio.userData.action="about";hitTargets.push(bio);
  // Architectural details, without expensive reflections or shadow maps.
  for(const x of [-6.84,6.84]){
   for(const z of [-4,3.2,9.4]){box(x,2.8,z,.13,5.2,.16,trimMat);box(x,2.8,z+.14,.10,4.5,.045,purple);}
   box(x,5.38,2.7,.12,.055,22,pink);
   box(x,.17,2.7,.12,.045,22,subtle);
  }
  for(let z=-5;z<=13;z+=3)box(0,.009,z,13.6,.013,.026,subtle);
  for(let x=-6;x<=6;x+=3)box(x,.013,2.7,.024,.013,22,subtle);
  for(const z of [-4,0,4,9,12])box(0,5.5,z,9,.065,.08,z===0?pink:purple);
  // Small display highlight cycles, independently of the camera.
  const scan=box(0,.61,-5.94,.4,.025,.018,pink);
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  function pick(x:number,y:number){
   const b=canvas.getBoundingClientRect();pointer.set((x-b.left)/b.width*2-1,-(y-b.top)/b.height*2+1);
   raycaster.setFromCamera(pointer,camera);
   return raycaster.intersectObjects(hitTargets,false)[0]?.object.userData.action as string|undefined;
  }
  function resize(){const w=Math.max(1,el!.clientWidth),h=Math.max(1,el!.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.85?90:70;camera.updateProjectionMatrix();dirty=true;}
  const ro=new ResizeObserver(resize);ro.observe(el);resize();
  function exit(where:Destination){
   if(exiting||!entryDone)return;
   exiting=where;exitAt=performance.now();exitFrom=yaw;exitX=camera.position.x;exitZ=camera.position.z;
   desiredYaw=where==="gallery"?Math.PI:-Math.PI/2;desiredPitch=0;
   setHint(where==="gallery"?"RETURNING TO THE GALLERY":"CONTINUING TO ABOUT");dirty=true;
  }
  function look(direction:string){
   if(!entryDone||exiting)return;
   if(direction==="front"){desiredYaw=0;desiredPitch=0;}
   if(direction==="back"){desiredYaw=Math.PI;desiredPitch=0;}
   if(direction==="about"){desiredYaw=-Math.PI/2;desiredPitch=0;}
   if(direction==="left")desiredYaw+=Math.PI/4;
   if(direction==="right")desiredYaw-=Math.PI/4;
   dirty=true;
  }
  function walk(amount:number){if(entryDone&&!exiting){walkZ=clamp(walkZ+amount,-2,4.5);dirty=true;}}
  controls.current={look,exit,walk};
  function down(e:PointerEvent){if(!entryDone||exiting||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,total:0};canvas.setPointerCapture(e.pointerId);canvas.style.cursor="grabbing";}
  function move(e:PointerEvent){
   if(!entryDone||exiting)return;
   if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.total+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;
    desiredYaw-=dx*.005;desiredPitch=clamp(desiredPitch-dy*.004,-1.43,1.43);dirty=true;
   }else canvas.style.cursor=pick(e.clientX,e.clientY)?"pointer":"grab";
  }
  function up(e:PointerEvent){
   if(!drag||drag.id!==e.pointerId)return;const total=drag.total;drag=null;canvas.style.cursor="grab";
   if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
   if(e.type!=="pointerup"||total>8)return;
   const action=pick(e.clientX,e.clientY);
   if(action==="project")window.open(project.href,"_blank","noopener,noreferrer");
   else if(action==="about"||action==="gallery")exit(action);
  }
  function wheel(e:WheelEvent){e.preventDefault();walk(clamp(e.deltaY*.005,-.7,.7));}
  function key(e:KeyboardEvent){
   if(!entryDone||exiting)return;
   if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","w","s","W","S"].includes(e.key))e.preventDefault();
   if(e.key==="ArrowLeft")look("left");if(e.key==="ArrowRight")look("right");
   if(e.key==="ArrowUp")desiredPitch=clamp(desiredPitch+.15,-1.43,1.43);
   if(e.key==="ArrowDown")desiredPitch=clamp(desiredPitch-.15,-1.43,1.43);
   if(e.key.toLowerCase()==="w")walk(-.5);if(e.key.toLowerCase()==="s")walk(.5);
   dirty=true;
  }
  canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);
  canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);canvas.addEventListener("wheel",wheel,{passive:false});canvas.addEventListener("keydown",key);
  camera.position.set(0,2.65,9.2);camera.rotation.order="YXZ";camera.updateMatrixWorld();
  function tick(now:number){
   if(disposed)return;frame=requestAnimationFrame(tick);
   if(!activeRef.current||document.hidden)return;
   if(now-last<15.9)return;
   const dt=Math.min(.06,(now-(last||now))/1000);last=now;
   if(!started){started=now;setReady(true);}
   let moving=false;
   if(!entryDone){
    const t=reduced?1:clamp((now-started)/1900,0,1);
    camera.position.z=9.2+(walkZ-9.2)*ease(t);camera.position.y=2.65;moving=true;
    if(t>=1){entryDone=true;canvas.style.cursor="grab";}
   }else if(exiting){
    const t=reduced?1:clamp((now-exitAt)/1500,0,1);
    yaw=exitFrom+turn(exitFrom,desiredYaw)*ease(clamp(t/.55,0,1));
    pitch*=.85;
    const p=ease(clamp((t-.42)/.58,0,1));
    camera.position.x=exiting==="about"?exitX+(5.7-exitX)*p:exitX*(1-p);
    camera.position.z=exiting==="gallery"?exitZ+(8.5-exitZ)*p:exitZ+(.8-exitZ)*p;
    moving=true;
    if(t>=1){leaveRef.current(exiting);return;}
   }else{
    const blend=1-Math.exp(-10*Math.max(dt,.001));
    const dy=turn(yaw,desiredYaw),dp=desiredPitch-pitch,dz=walkZ-camera.position.z;
    yaw+=dy*blend;pitch+=dp*blend;camera.position.z+=dz*blend;
    moving=Math.abs(dy)+Math.abs(dp)+Math.abs(dz)>.0005;
    if(now-screenUpdate>120){screenUpdate=now;scan.position.x=Math.sin(now*.0012)*4;dirty=true;}
    const slide=Math.floor((now-started)/5500)%2;
    if(slide!==lastSlide){lastSlide=slide;drawStage(slide);}
   }
   camera.rotation.set(pitch,yaw,0,"YXZ");camera.updateMatrixWorld();
   if(moving||dirty){renderer.render(scene,camera);dirty=false;}
  }
  // Render immediately, so a ready canvas is never an empty black panel.
  renderer.render(scene,camera);frame=requestAnimationFrame(tick);
  return ()=>{
   disposed=true;cancelAnimationFrame(frame);ro.disconnect();controls.current=null;
   canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",up);canvas.removeEventListener("wheel",wheel);canvas.removeEventListener("keydown",key);
   const materials=new Set<THREE.Material>();scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m));}});materials.forEach(m=>m.dispose());resources.forEach(t=>t.dispose());renderer.dispose();canvas.remove();
  };
 },[project]);
 return <div className={styles.room} data-ready={ready?"true":undefined} style={{"--accent":project.accent} as CSSProperties} data-no-cursor-glow data-lenis-prevent>
  <div className={styles.canvasHost} ref={host}/>
  {!ready&&!fallback&&<div className={styles.loading}>Entering {project.name} <span>✦</span></div>}
  {fallback&&<div className={styles.fallback}><h2>{project.name}</h2><img src={project.image} alt={project.name+" website preview"}/><p>{project.description}</p><a href={project.href} target="_blank" rel="noopener noreferrer">Visit live project ↗</a><button onClick={()=>onLeave("gallery")}>Back to gates</button><button onClick={()=>onLeave("about")}>Continue to About</button></div>}
  {!fallback&&<><div className={styles.top}><button onClick={()=>controls.current?.exit("gallery")} type="button">← OUT NOW</button><span>{project.name} / PROJECT {project.index}</span><a href={project.href} target="_blank" rel="noopener noreferrer">Visit project ↗</a></div>
  <div className={styles.bottom}><span>{hint}</span><div className={styles.nav}>
   <button type="button" aria-label="Look left" onClick={()=>controls.current?.look("left")}>←</button>
   <button type="button" aria-label="Look at project wall" onClick={()=>controls.current?.look("front")}>◎</button>
   <button type="button" aria-label="Look behind at exit" onClick={()=>controls.current?.look("back")}>↶</button>
   <button type="button" aria-label="Look at About wall" onClick={()=>controls.current?.look("about")}>About</button>
   <button type="button" aria-label="Look right" onClick={()=>controls.current?.look("right")}>→</button>
   <button type="button" aria-label="Walk forward" onClick={()=>controls.current?.walk(-.65)}>＋</button><button type="button" aria-label="Walk backward" onClick={()=>controls.current?.walk(.65)}>−</button>
  </div><small>DRAG TO ROTATE · SCROLL TO MOVE · CLICK A WALL TO EXPLORE</small></div></>}
 </div>;
}
