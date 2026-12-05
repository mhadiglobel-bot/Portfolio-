export function installSectionNavigation(curtain: HTMLElement, scroll: (top: number) => void) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let target: HTMLElement | null = null;
  let animation: Animation | null = null;
  let navigating = false;
  let disposed = false;

  async function fade(from: number, to: number, duration: number) {
    animation?.cancel();
    animation = curtain.animate([{ opacity: from }, { opacity: to }], {
      duration, fill: "forwards", easing: "ease-in-out",
    });
    await animation.finished.catch(() => {});
  }

  function position(section: HTMLElement) {
    const top = section.id === "top" ? 0 :
      window.scrollY + section.getBoundingClientRect().top - (section.id === "work" ? 0 : 72);
    scroll(Math.max(0, top));
  }

  function jump(section: HTMLElement) {
    position(section);
    if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
    section.focus({ preventScroll: true });
    if (location.hash !== "#" + section.id) history.pushState(history.state, "", "#" + section.id);
  }

  async function navigate(section: HTMLElement) {
    target = section;
    if (navigating) return;
    navigating = true;
    while (target && !disposed) {
      if (!motion.matches) await fade(0, 1, 145);
      const destination = target;
      target = null;
      if (!destination || disposed) break;
      jump(destination);
      if (!motion.matches) await fade(1, 0, 270);
      animation?.cancel();
    }
    navigating = false;
  }

  function onClick(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
    const section = anchor && document.getElementById(anchor.hash.slice(1));
    if (!section) return;
    event.preventDefault();
    void navigate(section);
  }

  const goAbout = () => {
    const about = document.getElementById("about");
    if (about) void navigate(about);
  };
  const initialHash = location.hash;
  const initial = document.getElementById(initialHash.slice(1));
  const frame = initial ? requestAnimationFrame(() => {
    if (location.hash === initialHash && !navigating) position(initial);
  }) : 0;

  document.addEventListener("click", onClick);
  window.addEventListener("portfolio:go-about", goAbout);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    animation?.cancel();
    document.removeEventListener("click", onClick);
    window.removeEventListener("portfolio:go-about", goAbout);
  };
}
