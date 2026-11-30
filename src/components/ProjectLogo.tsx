"use client";

import { useState } from "react";
import type { Project } from "@/lib/projects";

const ICON_HOSTS: Record<string, string> = {
  "Audixo": "audixo.tiers.rest",
  "Rank Ur Business": "rankur.business",
  "Alden Rovell": "aldenrovell.com",
  "Mirfaq International": "www.mirfaqinternational.com",
  "Genzio AI": "genzioai.vercel.app",
};

export default function ProjectLogo({ project, className = "" }: { project: Project; className?: string }) {
  const host = ICON_HOSTS[project.name] ?? new URL(project.href).hostname;
  const sources = [
    "https://" + host + "/favicon.svg",
    "https://" + host + "/favicon.ico",
    "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(host) + "&sz=128",
  ];
  const [step, setStep] = useState(0);
  return (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%" }}>
      {step < sources.length ? (
        <img
          src={sources[step]}
          alt=""
          loading="lazy"
          onError={() => setStep(value => value + 1)}
          style={{ display: "block", objectFit: "contain", width: "100%", height: "100%", maxWidth: "100%", maxHeight: "100%" }}
        />
      ) : (
        <span style={{ fontSize: "1.45em", fontWeight: 700, letterSpacing: "-.09em", lineHeight: 1 }}>{project.wordmark}</span>
      )}
    </span>
  );
}
