"use client";

import { useEffect, useRef } from "react";
import { RoleFlip } from "./PortfolioTime";
import RollingText from "./RollingText";
import Image from "next/image";
import styles from "./HeroPreview.module.css";

export default function Hero() {
  const scene = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  function playReel() {
    preview.current?.showModal();
    void video.current?.play().catch(() => {});
  }

  function resetReel() {
    const player = video.current;
    if (!player) return;
    player.pause();
    player.currentTime = 0;
  }

  useEffect(() => {
    const root = scene.current;
    if (!root) return;
    const stage = root.querySelector<HTMLElement>(".signature-stage");
    const plate = root.querySelector<HTMLElement>(".emblem-plate");
    const core = root.querySelector<HTMLElement>(".emblem-plate-core");
    if (!stage || !plate || !core) return;

    let frame = 0;
    const draw = () => {
      frame = 0;
      const progress = Math.max(0, Math.min(1, -root.getBoundingClientRect().top / Math.max(1, root.offsetHeight - stage.offsetHeight)));
      root.toggleAttribute("data-scrolling",progress>.008);
      const centerX = stage.clientWidth / 2 - plate.offsetLeft - plate.offsetWidth / 2;
      const centerY = stage.clientHeight / 2 - plate.offsetTop - plate.offsetHeight / 2;
      const zoom = Math.max(innerWidth, stage.clientHeight) / (plate.offsetWidth * 0.76);
      const scrollTilt = -16 * Math.sin(Math.PI * progress);
      plate.style.transform = "translate(" + centerX * progress + "px," + centerY * progress + "px) scale(" + (1 + zoom * progress * progress) + ") rotateY(" + scrollTilt + "deg)";
      plate.style.opacity = String(Math.min(1, (1 - progress) / 0.25));
      root.style.setProperty("--type-opacity", String(Math.min(1,(1-progress)/.48)));
    };

    const queue = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const finePointer = window.matchMedia("(hover:hover) and (pointer:fine)");
    const onPointerMove = (event: PointerEvent) => {
      const rect = plate.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      core.style.transform = "perspective(1100px) rotateX(" + (-y * 12) + "deg) rotateY(" + (x * 16) + "deg) translateZ(24px)";
    };
    const onPointerLeave = () => {
      core.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
    };

    if (finePointer.matches) {
      plate.addEventListener("pointermove", onPointerMove, { passive: true });
      plate.addEventListener("pointerleave", onPointerLeave);
    }

    draw();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      plate.removeEventListener("pointermove", onPointerMove);
      plate.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <section ref={scene} id="top" className="signature">
      <div className="signature-stage container-x">
        <div className="signature-type">
          <p className="folio-label">Hello, I’m</p>
          <h1>
            <RollingText>Muhammad</RollingText>
            <br />
            <em><RollingText>Hadi.</RollingText></em>
          </h1>
          <RoleFlip />
          <p className={styles.bio}>
            I’m a <strong>full-stack developer and UI/UX designer</strong>.
            I design responsive interfaces and build the APIs and databases behind them,
            taking ideas from first sketch to launch.
          </p>
          <button type="button" className={styles.trigger} aria-haspopup="dialog" onClick={playReel}>
            <span className={styles.thumb} aria-hidden="true">
              <Image unoptimized src="/mh-emblem-vector.svg" width={48} height={48} alt="" />
            </span>
            <span className={styles.label}><strong>Explore Me</strong><small>Play the portfolio edit</small></span>
            <span className={styles.play} aria-hidden="true">
              <svg viewBox="0 0 20 20" width="19" height="19"><path d="M7 4.5 15 10l-8 5.5Z" fill="currentColor"/></svg>
            </span>
          </button>
        </div>
        <div className="emblem-plate" aria-hidden="true">
          <div className="emblem-plate-core">
            <div className="emblem-halo" />
            <div className="build-dialog"><span>studio.ts</span><code>const mark = "MH";</code><code>render(mark);</code></div>
            <Image unoptimized src="/mh-emblem-vector.svg" alt="" width={1254} height={1254} loading="eager" />
          </div>
        </div>
      </div>
      <dialog ref={preview} className={styles.dialog} aria-labelledby="explore-me-title" onClose={resetReel}>
        <header className={styles.playerHeader}>
          <h2 id="explore-me-title"><RollingText>Explore Me</RollingText></h2>
          <button autoFocus type="button" className={styles.close} aria-label="Close portfolio video"
            onClick={() => preview.current?.close()}>×</button>
        </header>
        <video ref={video} className={styles.video} controls playsInline preload="none"
          aria-label="Portfolio montage set to MONTAGEM CASTELO (Slowed)" poster="/aura-reel.webp?v=3"
          src="/aura-reel.mp4?v=3"/>
      </dialog>
    </section>
  );
}
