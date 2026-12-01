"use client";
import { useState } from "react";
import type {Project} from "@/lib/projects";
const marks:Record<string,string>={"Audixo":"/projects/brands/audixo.png","Alden Rovell":"/projects/brands/alden.png","Rank Ur Business":"/projects/brands/rank.svg","Mirfaq International":"https://www.mirfaqinternational.com/logo/mirfaq-wordmark-teal.png"};
export default function ProjectLogo({project,className=""}:{project:Project;className?:string}){
 const [failed,setFailed]=useState(false);
 const src=marks[project.name];
 return <span className={className} style={{width:"100%",height:"100%",display:"grid",placeItems:"center"}}>
 {src&&!failed?<img src={src} alt={project.name+" logo"} onError={()=>setFailed(true)} draggable={false} style={{width:"100%",height:"100%",objectFit:"contain"}}/>:<span style={{fontSize:project.name==="Genzio AI"?"1.05em":".8em",fontWeight:700,letterSpacing:"-.04em",textAlign:"center"}}>{project.name}</span>}</span>
}
