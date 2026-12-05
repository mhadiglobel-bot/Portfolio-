const heading = "h1,h2,h3,.mail-line";

export function installHeadingMotion() {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const active = new WeakMap<Element, Animation[]>();

  function roll(event: PointerEvent | FocusEvent) {
    if (preference.matches || (event instanceof PointerEvent && event.pointerType === "touch")) return;
    const group = event.target instanceof Element ? event.target.closest(heading) : null;
    if (!group || (event.relatedTarget instanceof Node && group.contains(event.relatedTarget))) return;
    if (event instanceof FocusEvent && !group.matches(".mail-line")) return;
    const letters = [...group.querySelectorAll(".roll-letter")];
    if (!letters.length) return;

    active.get(group)?.forEach(animation => animation.cancel());
    const stagger = Math.min(140, 900 / letters.length);
    const duration = Math.max(58, stagger);
    active.set(group, letters.map((letter, index) => letter.animate([
      { transform: "rotate(0deg)", opacity: .4 },
      { transform: "rotate(360deg)", opacity: 1 },
    ], { duration, delay: index * stagger, easing: "cubic-bezier(.24,.58,.38,1)" })));
  }

  document.addEventListener("pointerover", roll);
  document.addEventListener("focusin", roll);
  return () => {
    document.removeEventListener("pointerover", roll);
    document.removeEventListener("focusin", roll);
  };
}
