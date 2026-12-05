"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import RollingText from "./RollingText";
import TypedSource, { sourceDuration } from "./TypedSource";
import styles from "./Footer.module.css";

const profile = {
  name: "Muhammad Hadi",
  role: "Full-Stack Developer & UI/UX Designer",
  portrait: "/hadi-cutout.webp",
};
const lines = [
  "const profile = {",
  `  name: "${profile.name}",`,
  '  role: "Full-Stack Developer & " +',
  '    "UI/UX Designer",',
  `  portrait: "${profile.portrait}",`,
  "};",
  "",
  "function run() {",
  "  setScreen(\"profile\");",
  "  setRole(profile.role);",
  "}",
];
const pace = 11;

export default function Footer() {
  const footer = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const runButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const [phase, setPhase] = useState<"idle" | "typing" | "ready">("idle");
  const [screen, setScreen] = useState<"code" | "profile">("code");
  const [role, setRole] = useState("");

  useEffect(() => {
    const element = footer.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setPhase(matchMedia("(prefers-reduced-motion: reduce)").matches ? "ready" : "typing");
    }, { threshold: .22 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== "typing") return;
    const timer = window.setTimeout(() => setPhase("ready"), sourceDuration(lines, pace));
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (screen === "profile" ? title.current : runButton.current)?.focus({ preventScroll: true });
  }, [screen]);

  function run() {
    moveFocus.current = true;
    setScreen("profile");
    setRole(profile.role);
  }

  return (
    <footer ref={footer} className={styles.footer} aria-label="Muhammad Hadi, closing credits" data-screen={screen}>
      <div className={`container-x ${styles.stage}`}>
        <div className={styles.codeScreen} aria-hidden={screen !== "code"} inert={screen !== "code"}>
          <div className={styles.codeBar}>
            <span><i aria-hidden="true"/> profile.ts</span>
            <button ref={runButton} className={styles.run} type="button" disabled={phase !== "ready"} onClick={run}>
              <span aria-hidden="true">▷</span> Run
            </button>
          </div>
          <TypedSource lines={lines} phase={phase} pace={pace}/>
        </div>
        <div className={styles.profileScreen} aria-hidden={screen !== "profile"} inert={screen !== "profile"}>
          <div className={styles.identity}>
            <h2 ref={title} className={styles.name} tabIndex={-1} aria-label={profile.name}>
              <RollingText>MUHAMMAD</RollingText>
              <RollingText>HADI</RollingText>
            </h2>
            {role && <p className={styles.role} style={{ "--role-letters": role.length } as CSSProperties}>{role}</p>}
          </div>
          <img src={profile.portrait} alt={profile.name} width="1199" height="1312" loading="lazy"/>
          <button type="button" className={styles.back} onClick={() => { moveFocus.current = true; setScreen("code"); }}>
            <span aria-hidden="true">←</span> Back to code
          </button>
        </div>
      </div>
    </footer>
  );
}
