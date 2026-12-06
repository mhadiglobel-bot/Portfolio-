"use client";

import { useEffect, useRef } from "react";
import { RoleFlip } from "./PortfolioTime";
import RollingText from "./RollingText";
import Image from "next/image";
import styles from "./HeroPreview.module.css";

const reel = "/muhammad-hadi-portfolio-edit";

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
      <dialog ref={preview} className={styles.dialog} aria-labelledby="explore-me-title"
        onClose={resetReel} onCancel={resetReel}>
        <header className={styles.playerHeader}>
          <div className={styles.windowTitle}>
            <span className={styles.windowIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3.5" y="4.5" width="17" height="12" rx="2"/>
                <path d="M12 16.5v3M8.5 19.5h7"/>
              </svg>
            </span>
            <h2 id="explore-me-title">Explore Me</h2>
          </div>
          <button autoFocus type="button" className={styles.close} aria-label="Close portfolio video"
            onClick={() => { resetReel(); preview.current?.close(); }}>
            <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="m5 5 10 10M15 5 5 15"/>
            </svg>
          </button>
        </header>
        <div className={styles.workspace}>
          <section className={styles.mediaPanel} aria-label="Playing video">
            <Image className={styles.previewImage} unoptimized src={reel + ".webp"} width={160} height={90} alt="" />
            <div className={styles.mediaInfo}>
              <p>Portfolio Edit</p>
              <span>Muhammad Hadi</span>
            </div>
            <p className={styles.mediaMeta}>
              <span>1080p</span>
              <time dateTime="PT1M">1:00</time>
            </p>
          </section>
          <div className={styles.screen}>
            <video ref={video} className={styles.video} controls playsInline preload="none"
              aria-label="Muhammad Hadi portfolio edit" poster={reel + ".webp"} src={reel + ".mp4"}/>
          </div>
        </div>
      </dialog>
    </section>
  );
}
