"use client";

import { useState } from "react";
import type { Project } from "@/lib/projects";

const marks: Record<string,string> = {
  Audixo: "/projects/brands/audixo.png",
  "Alden Rovell": "/projects/brands/alden.png",
  "Rank Ur Business": "/projects/brands/rank.svg",
};

// The project previews contain the original header marks.
const previewMarks: Record<string, { x: number; y: number; size: number; height: number; light?: boolean }> = {
  "Mirfaq International": { x: 9, y: 14, size: 39, height: 853, light: true },
  "Genzio AI": { x: 86, y: 22, size: 29, height: 918 },
};

export default function ProjectLogo({project,className = ""}: {project: Project; className?: string}) {
  const [failed,setFailed] = useState(false);
  const src = marks[project.name];
  const crop = previewMarks[project.name];
  return (
    <span className={className} style={{width:"100%",height:"100%",display:"grid",gridTemplateRows:"minmax(0,1fr)",placeItems:"center"}}>
      {src && !failed
        ? <img src={src} alt={project.name + " logo"} onError={() => setFailed(true)}
            draggable={false} style={{width:"100%",height:"100%",minHeight:0,objectFit:"contain"}}/>
        : crop && !failed
          ? <svg viewBox={`${crop.x} ${crop.y} ${crop.size} ${crop.size}`} role="img" aria-label={project.name + " logo"}
              style={{ width: "100%", height: "100%", minHeight: 0, maxWidth: "100%",
                mixBlendMode: "screen", filter: crop.light ? "invert(1) grayscale(1) contrast(1.5)" : "contrast(1.12)" }}>
              <image href={project.image} width="1120" height={crop.height} onError={() => setFailed(true)}/>
            </svg>
          : <span aria-hidden="true" style={{fontWeight:700,letterSpacing:"-.04em"}}>{project.wordmark}</span>}
    </span>
  );
}
