"use client";

import { useState } from "react";
import type { Project } from "@/lib/projects";

const marks: Record<string,string> = {
  Audixo: "/projects/brands/audixo.png",
  "Alden Rovell": "/projects/brands/alden.png",
  "Rank Ur Business": "/projects/brands/rank.png",
  "Mirfaq International": "/projects/brands/mirfaq.png",
  "Genzio AI": "/projects/brands/genzio.png",
};

export default function ProjectLogo({project,className = ""}: {project: Project; className?: string}) {
  const [failed,setFailed] = useState(false);
  const src = marks[project.name];
  return (
    <span className={className} style={{width:"100%",height:"100%",display:"grid",gridTemplateRows:"minmax(0,1fr)",placeItems:"center"}}>
      {src && !failed
        ? <img src={src} alt={project.name + " logo"} onError={() => setFailed(true)}
            data-light-inset={project.name === "Mirfaq International" || undefined} draggable={false} style={{width:"100%",height:"100%",minHeight:0,objectFit:"contain"}}/>
        : <span aria-hidden="true" style={{fontWeight:700,letterSpacing:"-.04em"}}>{project.wordmark}</span>}
    </span>
  );
}
