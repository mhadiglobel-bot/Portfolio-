import type { CSSProperties } from "react";
import styles from "./TypedSource.module.css";

const lineTime = (line: string, pace: number) => Math.max(1, line.length) * pace + 43;

export function sourceDuration(lines: readonly string[], pace: number) {
  return lines.reduce((total, line) => total + lineTime(line, pace), 0);
}

export default function TypedSource({ lines, phase, pace, delay = 0 }: {
  lines: readonly string[];
  phase: "idle" | "typing" | "ready";
  pace: number;
  delay?: number;
}) {
  let elapsed = delay;
  return (
    <pre className={styles.source} data-phase={phase}><code>
      {lines.map((line, index) => {
        const start = elapsed;
        const duration = lineTime(line, pace);
        elapsed += duration;
        const syntax = line.split(/("(?:[^"]*)"|'(?:[^']*)'|\b(?:const|return|function|export|default)\b|#[\da-f]{3,8}\b)/gi);
        return (
          <span className={styles.line} key={index}>
            <span className={styles.number} aria-hidden="true">{index + 1}</span>
            <span className={styles.ink} style={{ "--letters": Math.max(1, line.length), "--line-time": duration - 43 + "ms", "--start": start + "ms" } as CSSProperties}>
              {syntax.map((token, offset) => offset % 2 ? <b key={offset}>{token}</b> : token)}
            </span>
          </span>
        );
      })}
    </code></pre>
  );
}
