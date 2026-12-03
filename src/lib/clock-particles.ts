type Particle = { x: number; y: number; drift: number; drop: number; delay: number; size: number; color: string };
const colors = ["#ed58af", "#b470fa", "#ffe3f7", "#db7dda"];
const duration = 1860;

function sampleClock(root: HTMLElement, bounds: DOMRect): Particle[] {
  const mask = document.createElement("canvas");
  mask.width = Math.ceil(bounds.width);
  mask.height = Math.ceil(bounds.height);
  const ctx = mask.getContext("2d", { willReadFrequently: true });
  if (!ctx || !mask.width || !mask.height) return [];
  for (const part of root.querySelectorAll<HTMLElement>("[data-particle]")) {
    const box = part.getBoundingClientRect();
    const x = box.left - bounds.left;
    const y = box.top - bounds.top;
    const { width, height } = box;
    ctx.beginPath();
    switch (part.dataset.particle) {
      case "tile":
        ctx.roundRect(x, y, width, height, height * .14);
        ctx.fillStyle = "#a32d99";
        ctx.fill();
        ctx.strokeStyle = "#f8a2dd";
        ctx.stroke();
        break;
      case "glyph": {
        const css = getComputedStyle(part);
        ctx.fillStyle = "#fff1ff";
        ctx.font = [css.fontWeight, css.fontSize, css.fontFamily].join(" ");
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(part.textContent ?? "", x + width / 2, y + height * .51);
        break;
      }
      case "ring": {
        const centerX = x + width / 2;
        const centerY = y + height / 2;
        const angle = parseFloat(getComputedStyle(part).getPropertyValue("--angle"));
        for (let tick = 0; tick < 60; tick++) {
          const theta = tick * Math.PI / 30 - Math.PI / 2;
          const radius = width * .49;
          ctx.beginPath();
          ctx.moveTo(centerX + Math.cos(theta) * radius * .86, centerY + Math.sin(theta) * radius * .86);
          ctx.lineTo(centerX + Math.cos(theta) * radius, centerY + Math.sin(theta) * radius);
          ctx.strokeStyle = tick * 6 < angle ? "#f6ade9" : "#a13bb3";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        break;
      }
      default:
        ctx.fillStyle = "#ffe5ff";
        ctx.fillRect(x, y, width, height);
    }
  }

  const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data;
  const points: Particle[] = [];
  const step = bounds.width < 550 ? 3 : 4;
  for (let y = 0; y < mask.height; y += step) {
    for (let x = 0; x < mask.width; x += step) {
      const offset = (y * mask.width + x) * 4;
      if (pixels[offset + 3] < 42 || (pixels[offset] < 180 && Math.random() < .38)) continue;
      points.push({
        x: x + Math.random() * 2, y: y + Math.random() * 2,
        drift: (Math.random() - .5) * 170, drop: 40 + Math.random() * 170,
        delay: Math.random() * .2, size: .7 + Math.random() * 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }
  return points;
}

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function animateClockParticles(
  canvas: HTMLCanvasElement, from: HTMLElement, to: HTMLElement, finish: () => void,
) {
  const bounds = canvas.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.ceil(bounds.width * scale);
  canvas.height = Math.ceil(bounds.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    finish();
    return;
  }
  ctx.scale(scale, scale);
  const falling = sampleClock(from, bounds);
  const forming = sampleClock(to, bounds);
  const start = performance.now();
  let frame = 0;
  function draw(now: number) {
    if (!ctx) return;
    const time = now - start;
    ctx.clearRect(0, 0, bounds.width, bounds.height);
    if (time >= duration) {
      finish();
      return;
    }
    for (const point of falling) {
      const progress = clamp((time - 50 - point.delay * 420) / 790);
      const fade = clamp(time / 110) * (1 - progress ** 1.6);
      if (fade < .02) continue;
      const burst = Math.sin(Math.min(progress * 2.1, Math.PI / 2)) * .7 + progress * .3;
      ctx.fillStyle = point.color;
      ctx.globalAlpha = fade;
      ctx.fillRect(point.x + point.drift * burst, point.y + point.drop * progress ** 1.65 - 10 * Math.sin(progress * Math.PI), point.size, point.size);
    }
    for (const point of forming) {
      const progress = clamp((time - 650 - point.delay * 480) / 750);
      const fade = clamp(progress * 5) * (1 - clamp((time - 1390) / 405));
      if (fade < .02) continue;
      const scatter = (1 - progress) ** 2;
      ctx.fillStyle = point.color;
      ctx.globalAlpha = fade;
      ctx.fillRect(point.x - point.drift * scatter, point.y + point.drop * scatter, point.size, point.size);
    }
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}
