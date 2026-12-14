"use client";

import { useEffect, useState } from "react";
import styles from "./LocalClock.module.css";

const units = ["Hours", "Minutes", "Seconds"] as const;
const ticks = Array.from({ length: 60 }, (_, index) => index);
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long", day: "numeric", month: "long", year: "numeric",
});
const pair = (value?: number) => value === undefined ? "––" : String(value).padStart(2, "0");

export default function LocalClock() {
  const [now, setNow] = useState<Date>();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      const date = new Date();
      setNow(date);
      timer = setTimeout(tick, 1000 - date.getMilliseconds() + 8);
    }

    tick();
    return () => clearTimeout(timer);
  }, []);

  const hours = now?.getHours();
  const values = [hours === undefined ? undefined : hours % 12 || 12, now?.getMinutes(), now?.getSeconds()];
  const dateISO = now ? [now.getFullYear(), pair(now.getMonth() + 1), pair(now.getDate())].join("-") : undefined;
  const period = hours === undefined ? "" : hours < 12 ? "AM" : "PM";
  const reading = values.map(pair).join(":") + " " + period;

  return (
    <section className={styles.clock} id="local-clock" aria-labelledby="local-clock-title">
      <div className={`container-x ${styles.layout}`}>
        <div className={styles.context}>
          <h2 id="local-clock-title">Local time</h2>
          <time dateTime={dateISO}>{now ? dateFormat.format(now) : "Local date"}</time>
        </div>
        <time className={styles.units} dateTime={now?.toISOString()} aria-label={reading}>
          {units.map((unit, index) => {
            const value = values[index];
            const count = value === undefined ? 0 : index === 0 ? value * 5 : value;
            return (
              <span className={styles.unit} key={unit} aria-hidden="true">
                <span className={styles.face}>
                  <svg viewBox="0 0 180 180" aria-hidden="true">
                    <circle cx="90" cy="90" r="87" className={styles.rim} />
                    <circle cx="90" cy="90" r="66" className={styles.innerRim} />
                    {ticks.map(tick => <line key={tick} x1="90" y1="8" x2="90"
                      y2={tick % 5 === 0 ? 20 : 15} transform={`rotate(${tick * 6} 90 90)`}
                      data-major={tick % 5 === 0 || undefined} data-lit={tick < count || undefined}
                      data-tip={tick === count - 1 || undefined} />)}
                  </svg>
                  <span className={styles.value}>{pair(value)}</span>
                  {index === 0 && <span className={styles.period}>{period}</span>}
                </span>
                <span className={styles.unitName}>{unit}</span>
              </span>
            );
          })}
        </time>
      </div>
    </section>
  );
}
