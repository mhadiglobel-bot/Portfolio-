"use client";

import { useEffect, useState } from "react";
import styles from "./LocalClock.module.css";

type Mode = "flip" | "analog";
type Reading = { now: Date; previous: Date };
const units = ["Hours", "Minutes", "Seconds"];
const weekdays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const ticks = Array.from({ length: 60 }, (_, index) => index);
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short", day: "numeric", month: "short", year: "numeric",
});

function clockParts(date?: Date, twelveHour = false) {
  return date ? [twelveHour ? date.getHours() % 12 || 12 : date.getHours(), date.getMinutes(), date.getSeconds()] : [null, null, null];
}

function pair(value: number | null) {
  return value === null ? "––" : String(value).padStart(2, "0");
}

function Digit({ value, old }: { value: string; old: string }) {
  const changed = old !== value && old !== "–";
  return (
    <span className={styles.flipDigit}>
      <span className={styles.number}>{value}</span>
      {changed && <span key={old + value} className={styles.flaps}>
        <span className={styles.oldTop}><span>{old}</span></span>
        <span className={styles.oldBottom}><span>{old}</span></span>
        <span className={styles.newBottom}><span>{value}</span></span>
      </span>}
    </span>
  );
}

function FlipClock({ reading }: { reading: Reading | null }) {
  const current = clockParts(reading?.now, true);
  const previous = clockParts(reading?.previous, true);
  return (
    <div className={styles.units} aria-hidden="true">
      {current.map((value, unit) => {
        const old = pair(previous[unit]);
        return (
          <div className={styles.unit} key={units[unit]}>
            <div className={styles.instrument}>
              <span className={styles.flipTile}>
                {Array.from(pair(value), (digit, index) => <Digit key={index} value={digit} old={old[index]} />)}
              </span>
            </div>
            <span className={styles.unitName}>{units[unit]}</span>
          </div>
        );
      })}
    </div>
  );
}

function AnalogClock({ now, time }: { now?: Date; time: string }) {
  const seconds = now?.getSeconds() ?? 0;
  const minutes = (now?.getMinutes() ?? 0) + seconds / 60;
  const hours = ((now?.getHours() ?? 0) % 12) + minutes / 60;

  return (
    <time className={styles.analog} dateTime={now?.toISOString()} aria-label={now ? "Local time " + time : "Local time"}>
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <circle className={styles.face} cx="120" cy="120" r="115" />
        <circle className={styles.rim} cx="120" cy="120" r="109" />
        {ticks.map((index) => (
          <line key={index} x1="120" y1="16" x2="120" y2={index % 5 === 0 ? 26 : 20}
            transform={`rotate(${index * 6} 120 120)`} data-major={index % 5 === 0 || undefined} />
        ))}
        <g className={styles.numerals}>
          <text x="120" y="47">12</text>
          <text x="198" y="125">3</text>
          <text x="120" y="203">6</text>
          <text x="42" y="125">9</text>
        </g>
        {now && <g className={styles.hands}>
          <line className={styles.hour} x1="120" y1="120" x2="120" y2="76" transform={`rotate(${hours * 30} 120 120)`} />
          <line className={styles.minute} x1="120" y1="120" x2="120" y2="57" transform={`rotate(${minutes * 6} 120 120)`} />
          <line className={styles.second} x1="120" y1="138" x2="120" y2="33" transform={`rotate(${seconds * 6} 120 120)`} />
          <circle className={styles.hub} cx="120" cy="120" r="4" />
        </g>}
      </svg>
    </time>
  );
}

export default function LocalClock() {
  const [reading, setReading] = useState<Reading | null>(null);
  const [mode, setMode] = useState<Mode>("flip");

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

  const now = reading?.now;
  const date = now ? dateFormat.format(now) : "Local date";
  const weekday = now ? weekdays[(now.getDay() + 6) % 7] : "–––";
  const dateISO = now ? [now.getFullYear(), pair(now.getMonth() + 1), pair(now.getDate())].join("-") : undefined;
  const time = clockParts(now).map(pair).join(":");

  return (
    <section className={styles.clock} id="local-clock" aria-label="Local clock">
      <div className="container-x">
        <header className={styles.header}>
          <time className={styles.date} dateTime={dateISO} aria-label={date}>
            <span className={styles.weekday} aria-hidden="true">{weekday}</span>
            <span className={styles.dateDigits} aria-hidden="true">
              <span className={styles.year}>{now?.getFullYear() ?? "––––"}</span>
              <span>{pair(now?.getDate() ?? null)}<i>/</i>{pair(now ? now.getMonth() + 1 : null)}</span>
            </span>
          </time>
          <button type="button" role="switch" aria-label="Analog clock" aria-checked={mode === "analog"}
            className={styles.switch} onClick={() => setMode(current => current === "flip" ? "analog" : "flip")}>
            <span>Flip</span><span className={styles.switchTrack} aria-hidden="true"><i /></span><span>Analog</span>
          </button>
        </header>
        <div className={styles.status}>
          {mode === "flip" ? (
            <>
              <div className={styles.readoutGroup}>
                <span>24H</span>
                <time className={styles.readout} dateTime={now?.toISOString()} aria-label={time}>
                  {Array.from(time, (char, index) => <span key={index} aria-hidden="true"><b key={char}>{char}</b></span>)}
                </time>
              </div>
              <span className={styles.period} aria-label={now ? "12-hour clock, " + (now.getHours() >= 12 ? "PM" : "AM") : "12-hour clock"}>
                <span data-active={now && now.getHours() < 12 || undefined}>AM</span>
                <span data-active={now && now.getHours() >= 12 || undefined}>PM</span>
              </span>
            </>
          ) : <span className={styles.statusLabel}>Local time</span>}
        </div>
        <div className={styles.stage}>
          <div className={styles.layout} key={mode}>
            {mode === "analog" ? <AnalogClock now={now} time={time} /> : <FlipClock reading={reading} />}
          </div>
        </div>
      </div>
    </section>
  );
}
