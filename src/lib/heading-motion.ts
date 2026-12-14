const heading = "h1,h2,h3,.mail-line";

export function installHeadingMotion() {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const active = new WeakSet<Element>();

  function roll(event: PointerEvent | FocusEvent) {
    if (preference.matches || (event instanceof PointerEvent && event.pointerType === "touch")) return;
    const group = event.target instanceof Element ? event.target.closest(heading) : null;
    if (!group || active.has(group) || (event.relatedTarget instanceof Node && group.contains(event.relatedTarget))) return;
    if (event instanceof FocusEvent && !group.matches(".mail-line")) return;
    const letters = [...group.querySelectorAll(".roll-letter")];
    if (!letters.length) return;

    active.add(group);
    const stagger = Math.min(31, 490 / Math.max(1, letters.length - 1));
    const animations = letters.map((letter, index) => letter.animate([
      { transform: "rotate(0deg)", opacity: 1 },
      { transform: "rotate(360deg)", opacity: 1 },
    ], { duration: 465, delay: index * stagger, easing: "cubic-bezier(.42,0,.2,1)" }));
    void Promise.allSettled(animations.map(animation => animation.finished)).then(() => active.delete(group));
  }

  document.addEventListener("pointerover", roll);
  document.addEventListener("focusin", roll);
  return () => {
    document.removeEventListener("pointerover", roll);
    document.removeEventListener("focusin", roll);
  };
}
