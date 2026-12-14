import styles from "./CurriculumVitae.module.css";

export default function CurriculumVitae({ href }: { href: string }) {
  return (
    <section id="cv" className={styles.section} aria-labelledby="cv-title">
      <div className={`container-x ${styles.layout}`}>
        <div className={styles.copy} data-reveal>
          <h2 id="cv-title">Curriculum vitae</h2>
          <p>Review my experience in full-stack development and UI/UX design.</p>
          <div className={styles.links}>
            <a className="btn btn-primary" href={href} target="_blank" rel="noreferrer">Open CV (PDF) <span aria-hidden="true">↗</span></a>
            <a className={styles.download} href={href} download>Download PDF <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <div className={styles.preview} data-reveal aria-hidden="true">
          <div className={styles.cover}>
            <span>Curriculum vitae</span>
            <strong>Muhammad<br />Hadi</strong>
            <span>Full-stack developer<br />&amp; UI/UX designer</span>
          </div>
        </div>
      </div>
    </section>
  );
}
