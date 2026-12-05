"use client";

import { useEffect, useRef } from "react";
import { installSectionNavigation } from "@/lib/section-navigation";
import { installHeadingMotion } from "@/lib/heading-motion";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll() {
  const curtain = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = curtain.current;
    if (!overlay) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return installSectionNavigation(overlay, top => window.scrollTo({ top, behavior: "instant" }));
    }

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const reel = document.getElementById("work");
    let previousWheel = 0;
    const lenis = new Lenis({
      duration: 0.9,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.05,
      virtualScroll: (input) => {
        if (input.event.type !== "wheel" || !reel?.dataset.pinned) return true;
        const bounds = reel.getBoundingClientRect();
        if (bounds.top <= 32 && bounds.bottom >= innerHeight - 32) {
          const time = performance.now();
          const elapsed = Math.max(8, Math.min(110, time - previousWheel));
          const limit = innerHeight * elapsed / 650;
          input.deltaY = Math.sign(input.deltaY) * Math.min(Math.abs(input.deltaY), limit);
          previousWheel = time;
        }
        return true;
      },
    });

    if (document.documentElement.getAttribute("data-intro") === "active") {
      lenis.stop();
    }

    const headingMotion = installHeadingMotion();
    const handleIntroDone = () => {
      headingMotion.refresh();
      lenis.start();
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    window.addEventListener("portfolio:intro-done", handleIntroDone);

    const lockRoom = () => lenis.stop();
    const unlockRoom = () => lenis.start();
    const removeNavigation = installSectionNavigation(overlay, top => {
      lenis.resize();
      lenis.scrollTo(top, { immediate: true, force: true });
    });
    window.addEventListener("portfolio:room-lock", lockRoom);
    window.addEventListener("portfolio:room-unlock", unlockRoom);
    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.78,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 89%", once: true },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal-stagger]").forEach((parent) => {
        gsap.fromTo(
          Array.from(parent.children),
          { y: 22, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.72,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: { trigger: parent, start: "top 89%", once: true },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const speed = Number.parseFloat(el.dataset.parallax ?? "0.12");
        gsap.to(el, {
          yPercent: speed * 100,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-media-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -3 },
          {
            yPercent: 3,
            ease: "none",
            scrollTrigger: {
              trigger: el.closest("a") ?? el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>(".tilt-card").forEach((card) => {
        const onMove = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          card.style.setProperty("--rx", `${(-y * 4).toFixed(2)}deg`);
          card.style.setProperty("--ry", `${(x * 5).toFixed(2)}deg`);
        };
        const onLeave = () => {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        };
        card.addEventListener("pointermove", onMove);
        card.addEventListener("pointerleave", onLeave);
      });
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});

    return () => {
      removeNavigation();
      headingMotion.destroy();
      window.removeEventListener("portfolio:intro-done", handleIntroDone);
      ctx.revert();
      lenis.off("scroll", onScroll);
      window.removeEventListener("portfolio:room-lock", lockRoom);
      window.removeEventListener("portfolio:room-unlock", unlockRoom);
      lenis.destroy();
      gsap.ticker.remove(raf);
    };
  }, []);

  return <div ref={curtain} className="section-curtain" aria-hidden="true"/>;
}
