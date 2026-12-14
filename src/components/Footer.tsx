import Image from "next/image";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer id="finale" className={styles.footer}>
      <div className="container-x">
        <div className={styles.inner}>
          <div className={styles.identity}>
            <Image src="/mh-emblem-vector.svg" unoptimized alt="" width={48} height={48} />
            <div>
              <p>Muhammad Hadi</p>
              <span>Full-stack developer &amp; UI/UX designer</span>
            </div>
          </div>
          <nav aria-label="Footer" className={styles.links}>
            <a href="#work">Work</a>
            <a href="https://github.com/mhadiglobel-bot">GitHub <span aria-hidden="true">↗</span></a>
            <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
