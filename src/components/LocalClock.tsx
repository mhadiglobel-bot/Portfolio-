"use client";

import { useLayoutEffect, useEffect, useRef, useState, type CSSProperties } from "react";
import { animateClockParticles } from "@/lib/clock-particles";
import styles from "./LocalClock.module.css";

type Mode = "flip" | "dial";
type Reading = { now: Date; previous: Date };
const units = ["Hours", "Minutes", "Seconds"];
const segmentPatterns = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short", day: "numeric", month: "short", year: "numeric",
});

function clockParts(date: Date | undefined, countdown: boolean) {
  if (!date) return [null, null, null];
  if (!countdown) return [date.getHours(), date.getMinutes(), date.getSeconds()];
  const midnight = new Date(date);
  midnight.setHours(24, 0, 0, 0);
  const seconds = Math.ceil((+midnight - +date) / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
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

function ClockFace({ mode, reading, countdown }: { mode: Mode; reading: Reading | null; countdown: boolean }) {
  const parts = clockParts(reading?.now, countdown);
  const previous = clockParts(reading?.previous, countdown);
  const display = parts.map(pair).join(":");
  return <div className={styles.face} data-countdown={countdown || undefined}>
    <h3>{countdown ? "Until midnight" : "Local time"}</h3>
    <time className={styles.srOnly} dateTime={reading ? countdown ? "PT" + parts[0] + "H" + parts[1] + "M" + parts[2] + "S" : reading.now.toISOString() : undefined}>
      {display}
    </time>
    <div className={styles.units} aria-hidden="true">
      {parts.map((value, unit) => {
        const angle = value === null ? 0 : value / (unit === 0 ? Math.max(24, value) : 60) * 360;
        const old = pair(previous[unit]);
        return <div className={styles.unit} key={units[unit]}>
          <div className={styles.instrument} style={{ "--angle": angle + "deg" } as CSSProperties}>
            {mode === "dial" && <span className={styles.dialRing} data-particle="ring"><i/></span>}
            <span className={mode === "dial" ? styles.dialDigits : styles.flipTile}
              data-particle={mode === "flip" ? "tile" : undefined}>
              {Array.from(pair(value), (digit, index) => <Digit key={index} value={digit} old={old[index]} mode={mode}/>)}
            </span>
          </div>
          <span className={styles.unitName}>{units[unit]}</span>
        </div>;
      })}
    </div>
  </div>;
}

export default function LocalClock() {
  const [reading, setReading] = useState<Reading | null>(null);
  const [mode, setMode] = useState<Mode>("flip");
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

  function renderFace(style: Mode) {
    return <><ClockFace mode={style} reading={reading} countdown={false}/><ClockFace mode={style} reading={reading} countdown/></>;
  }

  return <section className={styles.clock} id="local-clock" aria-label="Local clock and midnight countdown">
    <header className={styles.header}>
      <div className={styles.date}>
        <span className={styles.pulse} aria-hidden="true"/>
        <time dateTime={reading ? [reading.now.getFullYear(), pair(reading.now.getMonth() + 1), pair(reading.now.getDate())].join("-") : undefined}>
          {reading ? dateFormat.format(reading.now) : "Local date"}
        </time>
      </div>
      <button type="button" role="switch" aria-label="Circular dial" aria-checked={mode === "dial"}
        aria-disabled={!!outgoing} className={styles.switch} onClick={toggle}>
        <span>Flip</span><span className={styles.switchTrack} aria-hidden="true"><i/></span><span>Dial</span>
      </button>
    </header>
    <div className={styles.stage}>
      <div className={styles.layout} ref={current} data-mode={mode} data-incoming={!!outgoing || undefined}>
        {renderFace(mode)}
      </div>
      {outgoing && <div className={styles.layout} ref={departing} data-mode={outgoing} data-outgoing aria-hidden="true">
        {renderFace(outgoing)}
      </div>}
      {outgoing && <canvas ref={canvas} className={styles.particles} aria-hidden="true"/>}
    </div>
  </section>;
}
