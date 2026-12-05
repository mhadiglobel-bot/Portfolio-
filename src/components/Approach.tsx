"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import RollingText from "./RollingText";
import styles from "./Approach.module.css";

const examples = [
  { name: "Responsive UI", file: "layout.css", lines: [
    ".tiles {", "  display: grid;", "  grid-template-columns: repeat(",
    "    auto-fit, minmax(min(100%, 108px), 1fr)", "  );", "  gap: .55rem;", "}",
  ] },
  { name: "Live search", file: "search.ts", lines: [
    "const term = query.trim().toLowerCase();", "", "const matches = records.filter(",
    "  record => record.name", "    .toLowerCase()", "    .includes(term)", ");",
  ] },
  { name: "Database", file: "records.sql", lines: [
    "SELECT name, kind, status", "FROM records", "WHERE :show_all OR status = 'ready'", "ORDER BY name;",
  ] },
  { name: "SEO", file: "metadata.ts", lines: [
    "const metadata = {", "  title: page.title.trim(),", "  description: page.summary,", "};", "",
    "return <SearchPreview {...metadata} />;",
  ] },
  { name: "Call routing", file: "route.ts", lines: [
    "function route(intent: string) {", "  if (intent === 'Pricing') return 'Sales';",
    "  if (intent === 'Issue') return 'Support';", "  return 'General enquiries';", "}",
  ] },
  { name: "Release checks", file: "preflight.ts", lines: [
    "const steps = [", "  'Build', 'Assets', 'Health check',", "];", "",
    "const ready = steps.every(", "  step => completed.includes(step)", ");",
  ] },
] as const;

const records = [
  { name: "Interface", kind: "Design", status: "ready" },
  { name: "API", kind: "Engineering", status: "draft" },
  { name: "Database", kind: "Engineering", status: "ready" },
];
const releaseSteps = ["Build", "Assets", "Health check"];
const callRoutes = { Pricing: "Sales", Issue: "Support", Other: "General enquiries" };
const initialTitle = "Muhammad Hadi · Full-stack developer";

function Output({ active }: { active: number }) {
  const [compact, setCompact] = useState(false);
  const [query, setQuery] = useState("");
  const [onlyReady, setOnlyReady] = useState(true);
  const [title, setTitle] = useState(initialTitle);
  const [intent, setIntent] = useState<keyof typeof callRoutes>("Pricing");
  const [completed, setCompleted] = useState<string[]>([]);

  if (active === 0) return <>
    <div className={styles.controls} aria-label="Preview width">
      <button type="button" aria-pressed={!compact} onClick={() => setCompact(false)}>Wide</button>
      <button type="button" aria-pressed={compact} onClick={() => setCompact(true)}>Compact</button>
    </div>
    <div className={styles.viewport} data-compact={compact}>
      <ul className={styles.tiles}>
        {records.map(({ name, kind }) => <li key={name}><i/><strong>{name}</strong><small>{kind}</small></li>)}
      </ul>
    </div>
  </>;

  if (active === 1) {
    const term = query.trim().toLowerCase();
    const matches = records.filter(record => record.name.toLowerCase().includes(term));
    return <>
      <label className={styles.field}>Filter records<input type="search" placeholder="Try database" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <ul className={styles.results}>{matches.map(record => <li key={record.name}>{record.name}<small>{record.kind}</small></li>)}</ul>
      <p className={styles.caption} role="status">{matches.length ? `${matches.length} of ${records.length} records` : "No matching records"}</p>
    </>;
  }

  if (active === 2) {
    const rows = records.filter(record => !onlyReady || record.status === "ready").sort((a, b) => a.name.localeCompare(b.name));
    return <>
      <label className={styles.check}><input type="checkbox" checked={onlyReady} onChange={event => setOnlyReady(event.target.checked)}/> Ready records only</label>
      <table className={styles.table}><thead><tr><th>Name</th><th>Kind</th><th>Status</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.name}><td>{row.name}</td><td>{row.kind}</td><td>{row.status}</td></tr>)}</tbody>
      </table>
    </>;
  }

  if (active === 3) return <>
    <label className={styles.field}>Page title<input value={title} onChange={event => setTitle(event.target.value)} maxLength={85}/></label>
    <div className={styles.snippet}>
      <small>muhammadhadi.vercel.app</small>
      <strong>{title.trim() || "Untitled page"}</strong>
      <span>Explore selected projects, skills and ways to get in touch.</span>
    </div>
  </>;

  if (active === 4) return <>
    <label className={styles.field}>Sample caller intent<select value={intent} onChange={event => setIntent(event.target.value as keyof typeof callRoutes)}>
      <option>Pricing</option><option>Issue</option><option>Other</option>
    </select></label>
    <p className={styles.snippet} role="status"><small>Route to</small><strong>{callRoutes[intent]}</strong></p>
  </>;

  return <>
    <div className={styles.checklist}>{releaseSteps.map(step => <label key={step} className={styles.check}>
      <input type="checkbox" checked={completed.includes(step)} onChange={event => {
        const checked = event.target.checked;
        setCompleted(current => checked ? [...current, step] : current.filter(item => item !== step));
      }}/>{step}
    </label>)}</div>
    <p className={styles.snippet} role="status"><small>Sample release</small><strong>
      {releaseSteps.every(step => completed.includes(step)) ? "Ready to deploy" : "Waiting for checks"}
    </strong></p>
  </>;
}

function sourceLine(line: string, duration: number, start: number, index: number) {
  const tokens = line.split(/("(?:[^"]*)"|'(?:[^']*)'|\b(?:const|return|function|if|FROM|SELECT|WHERE|ORDER BY)\b)/g);
  return <span key={index} className={styles.line}>
    <i aria-hidden="true">{index + 1}</i>
    <span className={styles.ink} style={{ "--chars": Math.max(1, line.length), "--time": duration + "ms", "--wait": start + "ms" } as CSSProperties}>
      {tokens.map((token, tokenIndex) => tokenIndex % 2 ? <b key={tokenIndex}>{token}</b> : token)}
    </span>
  </span>;
}

export default function Approach() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const [motion, setMotion] = useState(false);
  const [typed, setTyped] = useState(false);
  const current = examples[active];
  let duration = 0;
  const lines = current.lines.map((line, index) => {
    const speed = line.length * 10 + 45;
    const output = sourceLine(line, speed, duration, index);
    duration += speed;
    return output;
  });

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const preference = matchMedia("(prefers-reduced-motion: no-preference)");
    const update = () => setMotion(preference.matches);
    update();
    preference.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setEntered(true);
        observer.disconnect();
      }
    }, { threshold: .17 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!entered || !motion) return;
    const timer = window.setTimeout(() => setTyped(true), duration + 45);
    return () => clearTimeout(timer);
  }, [active, entered, motion, duration]);

  const typing = motion && entered && !typed;

  return (
    <section ref={section} id="approach" className={styles.section} aria-labelledby="approach-title">
      <div className="container-x">
        <header className={styles.intro}>
          <h2 id="approach-title"><RollingText>Inside the</RollingText> <em><RollingText>build.</RollingText></em></h2>
          <p>Pick a demo to see the code take shape, then try the result in the preview.</p>
        </header>
        <div className={styles.workspace} data-demo={entered ? "active" : "pending"}>
          <div className={styles.toolbar} role="group" aria-label="Code demos">
            {examples.map((example, index) => (
              <button key={example.file} type="button" aria-pressed={active === index} aria-controls="build-demo"
                onClick={() => { if (active !== index) { setActive(index); setTyped(false); } }}>{example.name}</button>
            ))}
          </div>
          <div className={styles.split} id="build-demo">
            <div className={styles.editor}>
              <div className={styles.filename}><span aria-hidden="true"/>{current.file}</div>
              <pre key={current.file} data-typing={typing}><code>{lines}</code></pre>
            </div>
            <div className={styles.monitor}>
              <div className={styles.monitorBar}>
                <span aria-hidden="true"><i/><i/><i/></span>
                <h3><RollingText>Live preview</RollingText></h3>
                <span className={styles.status}>{typing ? "Typing" : "Ready"}</span>
              </div>
              <div className={styles.screen}>
                {typing ? <span className={styles.waitCursor} aria-hidden="true"/> :
                  <div key={current.file} className={styles.output}><Output active={active}/></div>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
