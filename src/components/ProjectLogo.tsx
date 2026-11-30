"use client";

import type { Project } from "@/lib/projects";

export default function ProjectLogo({project,className=""}:{project:Project;className?:string}) {
  const common={viewBox:"0 0 100 100",role:"img" as const,"aria-label":project.name+" emblem",className,style:{display:"block",width:"100%",height:"100%",overflow:"visible" as const}};
  if(project.name==="Audixo")return <svg {...common} fill="none" stroke="#ff6bc8" strokeLinecap="round" strokeWidth="8">
    <path d="M16 44v12M30 30v40M44 12v76M58 34v32M72 21v58M86 43v14"/>
    <path d="M44 12v76" stroke="#ffc5f0" strokeWidth="3" opacity=".66"/>
  </svg>;
  if(project.name==="Rank Ur Business")return <svg {...common} fill="none" stroke="#f0c1ff" strokeWidth="8" strokeLinecap="square" strokeLinejoin="miter"><path d="M14 78V22h34c28 0 30 34-2 34H14M44 56l20 22"/><path d="M70 29h19L70 48h21M79 51v29"/><path d="M14 56h31"/></svg>;
  if(project.name==="Alden Rovell")return <svg {...common} fill="none" stroke="#f6c7ff" strokeWidth="7" strokeLinejoin="miter"><path d="M7 80 34 20l27 60M17 60h33M62 80V20h22c20 0 20 28 0 29H62M79 49l18 31"/></svg>;
  if(project.name==="Mirfaq International")return <svg {...common} fill="none" stroke="#f5c2ff" strokeWidth="8"><path d="M12 76V22l19 22 18-22v54M51 76V22l18 22 19-22v54M31 44v32M69 44v32"/></svg>;
  return <svg {...common} fill="none" stroke="#f3c4ff" strokeWidth="8" strokeLinecap="square"><path d="M51 27H24C2 27 2 76 28 76h22V51H32"/><path d="M63 27h29L61 76h31"/></svg>;
}
