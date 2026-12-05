const selector = "h1,h2,h3";
const unavailable = '[inert],[data-presentation] [data-skill-current="false"],[data-about-motion="pending"],[data-about-motion="intro"]';

export function installHeadingMotion() {
  const played = new WeakSet<Element>();
  const visible = new Set<Element>();
  const animations = new WeakMap<Element, Animation[]>();
  const preference = matchMedia("(prefers-reduced-motion: reduce)");

  function roll(group: Element, replay = false) {
    if ((!replay && played.has(group)) || preference.matches || group.closest(unavailable) ||
        document.documentElement.dataset.intro === "active" ||
        !group.getClientRects().length || getComputedStyle(group).visibility !== "visible") return;
    const letters = [...group.querySelectorAll<HTMLElement>(".roll-letter")];
    if (!letters.length) return;
    played.add(group);
    animations.get(group)?.forEach(animation => animation.cancel());
    animations.set(group, letters.map((letter, index) => letter.animate([
      { transform: "perspective(240px) rotateX(0deg)" },
      { transform: "perspective(240px) rotateX(360deg)" },
    ], { duration: 320, delay: index * 23, easing: "cubic-bezier(.25,.55,.33,1)" })));
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        visible.add(entry.target);
        roll(entry.target);
      } else visible.delete(entry.target);
    }
  }, { threshold: .2 });
  function observe(root: ParentNode) {
    if (root instanceof Element && root.matches(selector)) observer.observe(root);
    root.querySelectorAll(selector).forEach(group => observer.observe(group));
  }
  const refresh = () => visible.forEach(group => roll(group));
  const changes = new MutationObserver(entries => {
    for (const entry of entries) {
      for (const node of entry.addedNodes) if (node instanceof Element) observe(node);
      for (const node of entry.removedNodes) {
        if (!(node instanceof Element)) continue;
        for (const group of visible) {
          if (!node.contains(group)) continue;
          visible.delete(group);
          observer.unobserve(group);
        }
      }
    }
    refresh();
  });
  observe(document);
  changes.observe(document.body, {
    subtree: true, childList: true, attributes: true,
    attributeFilter: ["data-current", "data-skill-current", "data-about-motion", "data-phase", "inert", "open"],
  });
  const hover = (event: PointerEvent | FocusEvent) => {
    const group = event.target instanceof Element ? event.target.closest(selector + ",.mail-line") : null;
    if (group && !(event.relatedTarget instanceof Node && group.contains(event.relatedTarget))) roll(group, true);
  };
  document.addEventListener("pointerover", hover);
  document.addEventListener("focusin", hover);
  return {
    refresh,
    destroy() {
      observer.disconnect();
      changes.disconnect();
      visible.clear();
      document.removeEventListener("pointerover", hover);
      document.removeEventListener("focusin", hover);
    },
  };
}
