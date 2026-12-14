"use client";

import { useEffect, useState } from "react";
import styles from "./LocalClock.module.css";

type Reading = { now: Date; previous: Date };
const units = ["Hours", "Minutes", "Seconds"];
const segmentPatterns = ["abcdef", "bc", "abdeg", "abcdg", "bcfg", "acdfg", "acdefg", "abc", "abcdefg", "abcdfg"];
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short", day: "numeric", month: "short", year: "numeric",
});

const weekdays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const dialTicks = Array.from({ length: 60 }, (_, index) => index);

function clockParts(date: Date | undefined, twelveHour = false) {
  return date ? [twelveHour ? date.getHours() % 12 || 12 : date.getHours(), date.getMinutes(), date.getSeconds()] : [null, null, null];
}

function DialRing({ angle }: { angle: number }) {
  return <span className={styles.dialRing}>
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
      data-lit={lit.includes(name) || undefined}/>)}
  </span>;
}

function Digit({ value, old }: { value: string; old: string }) {
  const changed = old !== value && old !== "–";
  const motionKey = old + value;
  return (
    <span className={styles.dialDigit}>
      {changed && <span key={"out-" + motionKey} className={styles.dialOld}><Segments value={old} /></span>}
      <span key={"in-" + motionKey} className={changed ? styles.dialNew : undefined}><Segments value={value} /></span>
    </span>
  );
}

function ClockFace({ reading }: { reading: Reading | null }) {
  const parts = clockParts(reading?.now, true);
  const previous = clockParts(reading?.previous, true);
  return (
    <div className={styles.units} aria-hidden="true">
      {parts.map((value, unit) => {
        const angle = value === null ? 0 : value / (unit === 0 ? 12 : 60) * 360;
        const old = pair(previous[unit]);
        return (
          <div className={styles.unit} key={units[unit]}>
            <div className={styles.instrument}>
              <DialRing angle={angle} />
              <span className={styles.dialDigits}>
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

export default function LocalClock() {
  const [reading, setReading] = useState<Reading | null>(null);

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
          </span>
        </time>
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
        <div className={styles.layout}>
          <ClockFace reading={reading} />
        </div>
      </div>
    </div>
  </section>;
}
