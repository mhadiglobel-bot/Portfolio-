const heading = "h1,h2,h3,.mail-line";

export function installHeadingMotion() {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const active = new WeakMap<Element, Animation[]>();

  function roll(event: PointerEvent | FocusEvent) {
    if (preference.matches || (event instanceof PointerEvent && event.pointerType === "touch")) return;
    const group = event.target instanceof Element ? event.target.closest(heading) : null;
    if (!group || (event.relatedTarget instanceof Node && group.contains(event.relatedTarget))) return;
    const isMail = group.matches(".mail-line");
    if (event instanceof FocusEvent && !isMail) return;
    const parts = [...group.querySelectorAll(".roll-letter")];
    if (!parts.length) return;

    active.get(group)?.forEach(animation => animation.cancel());
    active.set(group, parts.map((part, index) => part.animate([
      { transform: "rotate(0deg) scale(1)", opacity: 1 },
      { transform: "rotate(180deg) scale(.96)", opacity: .82 },
      { transform: "rotate(360deg) scale(1)", opacity: 1 },
    ], { duration: isMail ? 255 : 420, delay: index * (isMail ? 22 : 39), easing: "cubic-bezier(.32,.12,.26,1)" })));
  }

  document.addEventListener("pointerover", roll);
  document.addEventListener("focusin", roll);
  return () => {
    document.removeEventListener("pointerover", roll);
    document.removeEventListener("focusin", roll);
  };
}
