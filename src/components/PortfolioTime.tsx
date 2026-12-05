"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./PortfolioTime.module.css";

const roles = [
  "Full-Stack Developer",
  "UI/UX Designer",
  "SEO & Analytics",
  "Database Management",
  "AI Integrations",
  "Sales & Call Agent",
  "GitHub & Deployment",
  "Hosting & Maintenance",
];

const sheetSegments = 6;

const bindingSlots = Array.from({ length: 12 }, (_, index) => index);

function BindingHoles() {
  return <span className={styles.holes}>{bindingSlots.map(slot => <i key={slot} />)}</span>;
}

function CalendarPage({ index }: { index: number }) {
  return (
    <>
      <BindingHoles />
      <span className={styles.word}>{roles[index]}</span>
      <span className={styles.pageNumber}>
        {String(index + 1).padStart(2, "0")} / {String(roles.length).padStart(2, "0")}
      </span>
    </>
  );
}

function SheetSegment({ index, segment }: { index: number; segment: number }) {
  return (
    <span className={styles.segment} data-segment={segment}>
      <SheetSurface index={index} />
      {segment + 1 < sheetSegments && <SheetSegment index={index} segment={segment + 1} />}
    </span>
  );
}

function TurningSheet({ index }: { index: number }) {
  return <span className={styles.leaf}><SheetSegment index={index} segment={0} /></span>;
}

function SheetSurface({ index }: { index: number }) {
  return (
    <>
      <span className={styles.front}>
        <span className={styles.ink}><CalendarPage index={index} /></span>
      </span>
      <span className={styles.reverse}>
        <span className={styles.ink}><BindingHoles /></span>
      </span>
    </>
  );
}

export function RoleFlip() {
  const [turn, setTurn] = useState(0);
  const calendar = useRef<HTMLButtonElement>(null);
  const inView = useRef(false);
  const lastTurn = useRef(-Infinity);
  const current = turn % roles.length;
  const previous = (current + roles.length - 1) % roles.length;

  function turnPage() {
    const now = performance.now();
    if (now - lastTurn.current < 1120 && !matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lastTurn.current = now;
    setTurn(previousTurn => previousTurn + 1);
  }

  useEffect(() => {
    const button = calendar.current;
    if (!button) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      inView.current = entry.isIntersecting;
    });
    observer.observe(button);

    const timer = window.setInterval(() => {
      if (!motion.matches && inView.current && !document.hidden && !button.matches(":hover, :focus-within")) {
        turnPage();
      }
    }, 4100);

    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, []);

  return (
    <button ref={calendar} type="button" className={styles.calendar}
      aria-label={roles[current] + ". Turn to next skill."} onClick={turnPage}>
      <span className={styles.calendarBody} aria-hidden="true">
        <span className={styles.stand} />
        <span className={styles.book}>
          <span className={styles.paperBlock} />
          <span className={styles.page} data-skill-page={roles[current]}>
            <CalendarPage index={current} />
          </span>
          {turn > 0 && <TurningSheet key={turn} index={previous} />}
        </span>
        <span className={styles.rings}>{bindingSlots.map(slot => <i key={slot} />)}</span>
      </span>
    </button>
  );
}
