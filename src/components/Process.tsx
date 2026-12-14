import RollingText from "./RollingText";
import styles from "./Process.module.css";

const steps = [
  {
    name: "Design the flow",
    detail: "Map the steps people need to take, then prototype the screens they’ll use most.",
    path: "M3 13h5m4 0h5m4 0h4M8 9h4v8H8zM17 9h4v8h-4z",
  },
  {
    name: "Build and connect",
    detail: "Turn the prototype into a responsive interface and connect it to APIs and data.",
    path: "m10 8-5 5 5 5m8-10 5 5-5 5m-3-12-2 14",
  },
  {
    name: "Test and ship",
    detail: "Check the key flows on real screens, then release the tested build from GitHub.",
    path: "M5 7h18v12H5zM9 13l3 3 6-6",
  },
];

export default function Process() {
  return (
    <section id="process" className={styles.section} aria-labelledby="process-title">
      <div className="container-x">
        <h2 id="process-title"><RollingText>From brief to</RollingText> <em><RollingText>launch.</RollingText></em></h2>
        <ol className={styles.cards} data-reveal-stagger>
          {steps.map(step => (
            <li key={step.name} className={styles.card}>
              <svg width="35" height="35" viewBox="0 0 28 26" fill="none" stroke="currentColor"
                strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={step.path} />
              </svg>
              <h3><RollingText>{step.name}</RollingText></h3>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
