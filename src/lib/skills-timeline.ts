import { clamp, drawParticleBurst, type Particle } from "./particles";
import { sampleSkillParticles } from "./skill-particles";

const pinTolerance = 4;
const gestureGap = 170;
const duration = 1260;

function positionPanel(panel: HTMLElement, index: number, arrival: number, opacity: number) {
  const direction = index % 2 === 0 ? -1 : 1;
  panel.style.setProperty("--slide", direction * (1 - arrival) ** 3 * 68 + "%");
  panel.style.setProperty("--presence", String(opacity));
}

function drawIncoming(ctx: CanvasRenderingContext2D, points: Particle[], progress: number, width: number, height: number) {
  for (const point of points) {
    const flight = clamp((progress - point.delay) / .8);
    const distance = (1 - flight) ** 2;
    const side = Math.sign(point.drift);
    const approachX = side * width * (.26 + point.size / 12);
    const approachY = (point.drop - 128) * height / 240;
    const size = point.size * (1 + distance * 2.2);
    ctx.globalAlpha = clamp(flight * 4) * (1 - clamp((progress - .78) / .22));
    ctx.fillStyle = point.color;
    ctx.fillRect(point.x + approachX * distance, point.y + approachY * distance, size, size);
  }
  ctx.globalAlpha = 1;
}

export function installSkillsTimeline(
  root: HTMLElement, stage: HTMLElement, canvas: HTMLCanvasElement, list: HTMLOListElement,
  hold: number, onSelect: (index: number | null) => void,
) {
  const panels = [...list.children] as HTMLElement[];
  const last = panels.length - 1;
  const media = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 541px)");
  const ctx = canvas.getContext("2d");
  const masks = new Map<number, Particle[]>();
  let active = 0;
  let edge = 0;
  let distance = 1;
  let width = 0;
  let height = 0;
  let frame = 0;
  let target: number | null = null;
  let lastWheel = -Infinity;
  let released = 0;
  let touch: { x: number; y: number; handled: boolean } | null = null;
  let destroyed = false;

  function bounds() {
    const start = scrollY + root.getBoundingClientRect().top - edge;
    return { start, end: start + root.offsetHeight - stage.offsetHeight };
  }

  function settled(index: number) {
    active = index;
    if (root.dataset.presentation) onSelect(index);
    stage.style.setProperty("--timeline-progress", String(index / last));
    for (const [step, panel] of panels.entries()) {
      panel.dataset.show = String(step === index);
      panel.dataset.skillCurrent = String(step === index);
      if (step === index) positionPanel(panel, step, 1, 1);
    }
  }

  function clear() {
    cancelAnimationFrame(frame);
    target = null;
    ctx?.clearRect(0, 0, width, height);
  }

  function sync() {
    if (!media.matches || target !== null) return;
    const { start } = bounds();
    const index = Math.min(last, Math.max(0, Math.round((scrollY - start) / distance)));
    if (index !== active) settled(index);
  }

  function mask(index: number) {
    const existing = masks.get(index);
    if (existing) return existing;
    const panel = panels[index];
    positionPanel(panel, index, 1, 1);
    const particles = sampleSkillParticles(panel, canvas.getBoundingClientRect());
    masks.set(index, particles);
    return particles;
  }

  function goTo(index: number) {
    if (!media.matches || index === active || !ctx) return;
    if (target !== null) return;
    const from = active;
    const { start } = bounds();
    target = index;
    window.scrollTo({ top: start + index * distance + 1, behavior: "instant" });
    const outgoing = mask(from);
    const incoming = mask(index);
    panels[index].dataset.show = "true";
    positionPanel(panels[index], index, 0, 0);
    const began = performance.now();
    function draw(now: number) {
      if (!ctx) return;
      const phase = clamp((now - began) / duration);
      const arrival = clamp((phase - .28) / .72);
      positionPanel(panels[from], from, 1, 1 - clamp(phase / .22));
      positionPanel(panels[index], index, arrival, clamp((phase - .65) / .34));
      stage.style.setProperty("--timeline-progress", String((from + (index - from) * phase) / last));
      ctx.clearRect(0, 0, width, height);
      drawParticleBurst(ctx, outgoing, phase * 960);
      if (arrival > 0) drawIncoming(ctx, incoming, arrival, width, height);
      if (phase < 1) frame = requestAnimationFrame(draw);
      else {
        clear();
        settled(index);
      }
    }
    frame = requestAnimationFrame(draw);
  }

  function pinned() {
    const { start, end } = bounds();
    return scrollY >= start - pinTolerance && scrollY <= end + pinTolerance;
  }

  function next(direction: number) {
    if (!media.matches || !pinned()) return null;
    const index = active + direction;
    return index < 0 || index > last ? null : index;
  }

  function stop(event: Event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function wheel(event: WheelEvent) {
    if (event.target instanceof Element && event.target.closest("[data-lenis-prevent]")) return;
    if (!media.matches || !pinned() || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const direction = Math.sign(event.deltaY);
    const now = performance.now();
    const repeated = now - lastWheel < gestureGap;
    lastWheel = now;
    const index = next(direction);
    if (target === null && index === null && (!repeated || released === direction)) {
      released = direction;
      return;
    }
    released = 0;
    stop(event);
    if (target === null && !repeated && index !== null) goTo(index);
  }

  function key(event: KeyboardEvent) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        (event.target instanceof HTMLElement && event.target.closest("button,a,input,textarea,select,[contenteditable],[role=dialog]"))) return;
    const direction = ({ ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 })[event.key];
    if (!direction || !media.matches || !pinned()) return;
    if (target !== null) {
      stop(event);
      return;
    }
    const index = next(direction);
    if (index === null) return;
    stop(event);
    if (!event.repeat) goTo(index);
  }

  function touchStart(event: TouchEvent) {
    if (event.target instanceof Element && event.target.closest("[data-lenis-prevent]")) {
      touch = null;
      return;
    }
    const point = event.touches[0];
    touch = media.matches && event.touches.length === 1 && pinned() ? { x: point.clientX, y: point.clientY, handled: false } : null;
  }

  function touchMove(event: TouchEvent) {
    if (!touch || event.touches.length !== 1) return;
    const point = event.touches[0];
    const delta = touch.y - point.clientY;
    if (touch.handled) {
      stop(event);
      return;
    }
    if (Math.abs(delta) < 12 || Math.abs(delta) < Math.abs(point.clientX - touch.x)) return;
    const index = next(Math.sign(delta));
    if (target === null && index === null) return;
    touch.handled = true;
    stop(event);
    if (index !== null && target === null) goTo(index);
  }

  function measure() {
    if (!ctx || !media.matches) {
      clear();
      delete root.dataset.presentation;
      onSelect(null);
      return;
    }
    if (target !== null) settled(target);
    clear();
    root.dataset.presentation = "scroll";
    edge = parseFloat(getComputedStyle(stage).top);
    distance = Math.max(1, (root.offsetHeight - stage.offsetHeight) / (last + hold));
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    masks.clear();
    sync();
  }

  measure();
  settled(active);
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  document.fonts?.ready.then(() => { if (!destroyed) masks.clear(); });
  media.addEventListener("change", measure);
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("wheel", wheel, { passive: false, capture: true });
  window.addEventListener("keydown", key, true);
  window.addEventListener("touchstart", touchStart, { passive: true, capture: true });
  window.addEventListener("touchmove", touchMove, { passive: false, capture: true });

  return {
    jump(index: number) {
      const panel = panels[index];
      if (!panel) return;
      if (!root.dataset.presentation) {
        panel.scrollIntoView({ block: "center", behavior: "instant" });
        panel.tabIndex = -1;
        panel.focus({ preventScroll: true });
        onSelect(index);
        return;
      }
      if (target !== null) {
        settled(target);
        clear();
      }
      goTo(index);
    },
    destroy() {
      destroyed = true;
      clear();
      observer.disconnect();
      media.removeEventListener("change", measure);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("wheel", wheel, true);
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("touchstart", touchStart, true);
      window.removeEventListener("touchmove", touchMove, true);
    },
  };
}
