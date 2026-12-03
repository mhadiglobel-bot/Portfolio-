"use client";

import { useEffect, useState } from "react";
import styles from "./PortfolioTime.module.css";

const roles = ["Web Development", "UI/UX Design", "SEO", "AI Call Agents"];

export function RoleFlip() {
  const [role, setRole] = useState(0);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!motion.matches && !document.hidden) setRole(previous => (previous + 1) % roles.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return <div className={styles.role} aria-label={roles.join(", ")}>
    <span key={role} aria-hidden="true">{roles[role]}</span>
  </div>;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short", day: "numeric", month: "short", year: "numeric",
});
const clockFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});

function untilMidnight(now: Date) {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const remaining = Math.ceil((midnight.getTime() - now.getTime()) / 1000);
  return [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60]
    .map(part => String(part).padStart(2, "0")).join(":");
}

export function LocalTime() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return <div className={styles.clock} aria-label="Your local date and time">
    <div><span>Local date</span><strong>{now ? dateFormat.format(now) : "—"}</strong></div>
    <div><span>Local time</span><time dateTime={now?.toISOString()}>{now ? clockFormat.format(now) : "—"}</time></div>
    <div><span>Until midnight</span><strong>{now ? untilMidnight(now) : "—"}</strong></div>
  </div>;
}
