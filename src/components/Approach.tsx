"use client";

import { useState } from "react";
import styles from "./Approach.module.css";

const examples = {
  layout: {
    name: "Responsive UI",
    file: "layout.css",
    lines: [".tiles {", "  display: grid;", "  grid-template-columns:", "    repeat(auto-fit,", "      minmax(min(100%, 105px), 1fr));", "  gap: .65rem;", "}"],
  },
  search: {
    name: "Search logic",
    file: "search.ts",
    lines: ["const term = query.trim().toLowerCase();", "", "const matches = records.filter(", "  record => record.name", "    .toLowerCase()", "    .includes(term)", ");"],
  },
};

const records = [
  { name: "Interface", type: "Design" },
  { name: "API", type: "Engineering" },
  { name: "Database", type: "Engineering" },
];

export default function Approach() {
  const [example, setExample] = useState<keyof typeof examples>("layout");
  const [compact, setCompact] = useState(false);
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = records.filter(record => record.name.toLowerCase().includes(term));
  const current = examples[example];

  return (
    <section id="approach" className={styles.section} aria-labelledby="approach-title">
      <div className="container-x">
        <header className={styles.intro}>
          <h2 id="approach-title">Inside the <em>build.</em></h2>
          <p>Switch between a layout that adapts to the screen and a search field that filters records as you type.</p>
        </header>
        <div className={styles.workspace}>
          <div className={styles.toolbar} aria-label="Code examples">
            {(Object.keys(examples) as Array<keyof typeof examples>).map(key => (
              <button key={key} type="button" aria-pressed={example === key} onClick={() => setExample(key)}>{examples[key].name}</button>
            ))}
          </div>
          <div className={styles.split}>
            <div className={styles.editor}>
              <div className={styles.filename}><span aria-hidden="true"/>{current.file}</div>
              <pre key={current.file}><code>{current.lines.map((line, index) => (
                <span key={index}><i aria-hidden="true">{index + 1}</i>{line || " "}</span>
              ))}</code></pre>
            </div>
            <div className={styles.demo}>
              <div className={styles.demoHeader}>
                <h3>Live preview</h3>
                {example === "layout" && (
                  <div className={styles.viewports} aria-label="Preview width">
                    <button type="button" aria-pressed={!compact} onClick={() => setCompact(false)}>Wide</button>
                    <button type="button" aria-pressed={compact} onClick={() => setCompact(true)}>Compact</button>
                  </div>
                )}
              </div>
              {example === "layout" ? (
                <div className={styles.viewport} data-compact={compact}>
                  <ul className={styles.tiles}>
                    {records.map(({name}) => <li key={name}><i aria-hidden="true"/>{name}</li>)}
                  </ul>
                </div>
              ) : (
                <>
                  <label className={styles.search}>Filter records
                    <input type="search" placeholder="Try database" value={query} onChange={event => setQuery(event.target.value)}/>
                  </label>
                  <ul className={styles.results}>
                    {matches.map(record => <li key={record.name}>{record.name}<span>{record.type}</span></li>)}
                  </ul>
                  <p className={styles.resultCount} role="status">{matches.length ? `${matches.length} of ${records.length} records` : "No matching records"}</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
