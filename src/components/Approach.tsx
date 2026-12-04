import styles from "./Approach.module.css";

const steps = [
  {
    title: "Define the workflow",
    text: "Map the audience, the actions they need to complete and the edge cases that could stop them.",
    deliverable: "User flow and scope",
  },
  {
    title: "Prototype and build",
    text: "Make the critical screens clickable early. Then connect the interface to real data and test the interactions on small and large screens.",
    deliverable: "Working interface",
  },
  {
    title: "Verify and launch",
    text: "Check the live journeys, keyboard access and performance. Document how to update and maintain the release.",
    deliverable: "Tested release",
  },
];

export default function Approach() {
  return (
    <section id="approach" className={styles.section} aria-labelledby="approach-title">
      <div className="container-x">
        <div className={styles.layout}>
          <header className={styles.intro} data-reveal>
            <h2 id="approach-title">How I <em>work.</em></h2>
            <p>From the first user flow to a tested release. Each step makes the next decision easier to verify.</p>
            <a href="#faq">Read the FAQs <span aria-hidden="true">↘</span></a>
          </header>
          <ol className={styles.process} data-reveal-stagger>
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className={styles.marker} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div className={styles.copy}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <span className={styles.output}>{step.deliverable}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
