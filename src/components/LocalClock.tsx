"use client";

import { useLayoutEffect, useEffect, useRef, useState, type CSSProperties } from "react";
import { animateClockParticles } from "@/lib/clock-particles";
import styles from "./LocalClock.module.css";

type Mode = "flip" | "dial";
type Reading = { now: Date; previous: Date };
const units = ["Hours", "Minutes", "Seconds"];
const segmentPatterns = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long", day: "numeric", month: "long", year: "numeric",
});

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long" });
const weekdays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const dialTicks = Array.from({ length: 60 }, (_, index) => index);

function clockParts(date: Date | undefined, twelveHour = false) {
  return date ? [twelveHour ? date.getHours() % 12 || 12 : date.getHours(), date.getMinutes(), date.getSeconds()] : [null, null, null];
}

function DialRing({ angle }: { angle: number }) {
  return <span className={styles.dialRing} data-particle="ring" style={{ "--angle": angle + "deg" } as CSSProperties}>
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <circle className={styles.outerRim} cx="100" cy="100" r="98"/>
      <circle className={styles.innerRim} cx="100" cy="100" r="81"/>
      {dialTicks.map(index => <line key={index} x1="100" y1={index % 5 === 0 ? 10 : 12}
        x2="100" y2="3.5" transform={`rotate(${index * 6} 100 100)`}
        data-major={index % 5 === 0 || undefined} data-active={index * 6 < angle || undefined}
        data-tip={angle > 0 && index === Math.ceil(angle / 6) - 1 || undefined}/>)}
    </svg>
  </span>;
}

function pair(value: number | null) {
  return value === null ? "––" : String(value).padStart(2, "0");
}

function Segments({ value }: { value: string }) {
  const lit = segmentPatterns[Number(value)] ?? "g";
  return <span className={styles.segments}>
    {Array.from("abcdefg", name => <i key={name} data-segment={name}
      data-lit={lit.includes(name) || undefined} data-particle={lit.includes(name) ? "segment" : undefined}/>)}
  </span>;
}

function Digit({ value, old, mode }: { value: string; old: string; mode: Mode }) {
  const changed = old !== value && old !== "–";
  const motionKey = old + value;
  return mode === "flip" ? (
    <span className={styles.flipDigit} data-digit={value} data-rolling={changed || undefined}>
      <span className={styles.number} data-particle="glyph">{value}</span>
      {changed && <span key={motionKey} className={styles.flaps}>
        <span className={styles.oldTop}><span>{old}</span></span>
        <span className={styles.oldBottom}><span>{old}</span></span>
        <span className={styles.newBottom}><span>{value}</span></span>
      </span>}
    </span>
  ) : (
    <span className={styles.dialDigit} data-digit={value} data-rolling={changed || undefined}>
      {changed && <span key={"out-" + motionKey} className={styles.dialOld}><Segments value={old}/></span>}
      <span key={"in-" + motionKey} className={changed ? styles.dialNew : undefined}><Segments value={value}/></span>
    </span>
  );
}

function ClockFace({ mode, reading }: { mode: Mode; reading: Reading | null }) {
  const parts = clockParts(reading?.now, true);
  const previous = clockParts(reading?.previous, true);
  return <div className={styles.units} aria-hidden="true">
    {parts.map((value, unit) => {
      const angle = value === null ? 0 : (unit === 0 ? value % 12 : value) / (unit === 0 ? 12 : 60) * 360;
      const old = pair(previous[unit]);
      return <div className={styles.unit} key={units[unit]}>
        <div className={styles.instrument}>
          {mode === "dial" && <DialRing angle={angle}/>}
          <span className={mode === "dial" ? styles.dialDigits : styles.flipTile}
            data-particle={mode === "flip" ? "tile" : undefined}>
            {Array.from(pair(value), (digit, index) => <Digit key={index} value={digit} old={old[index]} mode={mode}/>)}
          </span>
        </div>
        <span className={styles.unitName}>{units[unit]}</span>
      </div>;
    })}
  </div>;
}

export default function LocalClock() {
  const [reading, setReading] = useState<Reading | null>(null);
  const [mode, setMode] = useState<Mode>("dial");
  const [outgoing, setOutgoing] = useState<Mode | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef<HTMLDivElement>(null);
  const departing = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      const now = new Date();
      setReading(last => ({ now, previous: last?.now ?? now }));
      timer = setTimeout(tick, 1000 - now.getMilliseconds() + 8);
    }
    tick();
    return () => clearTimeout(timer);
  }, []);

  useLayoutEffect(() => {
    if (outgoing && canvas.current && departing.current && current.current) {
      return animateClockParticles(canvas.current, departing.current, current.current, () => setOutgoing(null));
    }
  }, [outgoing]);

  function toggle() {
    if (outgoing) return;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setOutgoing(mode);
    setMode(mode === "flip" ? "dial" : "flip");
  }

  const now = reading?.now;
  const day = now ? (now.getDay() + 6) % 7 : null;
  const date = now ? dateFormat.format(now) : "Local date";
  const dateISO = now ? [now.getFullYear(), pair(now.getMonth() + 1), pair(now.getDate())].join("-") : undefined;
  const time = clockParts(now).map(pair).join(":");

  return <section className={styles.clock} id="local-clock" aria-label="Local clock">
    <div className="container-x">
      <header className={styles.header}>
        <time className={styles.date} dateTime={dateISO} aria-label={date}>
          <span className={styles.weekday} aria-hidden="true">{day === null ? "–––" : weekdays[day]}</span>
          <span className={styles.dateDigits} aria-hidden="true" key={dateISO}>
            <span className={styles.year}>{now?.getFullYear() ?? "––––"}</span>
            <span>{pair(now?.getDate() ?? null)}<i>/</i>{pair(now ? now.getMonth() + 1 : null)}</span>
            <span className={styles.month}>{now ? monthFormat.format(now) : " "}</span>
          </span>
        </time>
        <button type="button" role="switch" aria-label="Use circular dial" aria-checked={mode === "dial"}
          aria-disabled={!!outgoing} className={styles.switch} onClick={toggle}>
          <span>Flip</span><span className={styles.switchTrack} aria-hidden="true"><i/></span><span>Dial</span>
        </button>
      </header>
      <div className={styles.status}>
        <div className={styles.readoutGroup}><span>24H</span><time className={styles.readout} dateTime={now?.toISOString()} aria-label={time}>
          {Array.from(time, (char, index) => <span key={index} aria-hidden="true"><b key={char}>{char}</b></span>)}
        </time></div>
        <span className={styles.period} aria-label={now ? "12-hour clock, " + (now.getHours() >= 12 ? "PM" : "AM") : "12-hour clock"}>
          <span data-active={now && now.getHours() < 12 || undefined}>AM</span>
          <span data-active={now && now.getHours() >= 12 || undefined}>PM</span>
        </span>
      </div>
      <div className={styles.stage}>
        <div className={styles.layout} ref={current} data-mode={mode} data-incoming={!!outgoing || undefined}>
          <ClockFace mode={mode} reading={reading}/>
        </div>
        {outgoing && <div className={styles.layout} ref={departing} data-mode={outgoing} data-outgoing>
          <ClockFace mode={outgoing} reading={reading}/>
        </div>}
        {outgoing && <canvas ref={canvas} className={styles.particles} aria-hidden="true"/>}
      </div>
    </div>
  </section>;
}
