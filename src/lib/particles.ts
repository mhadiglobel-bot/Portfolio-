export type Particle = { x: number; y: number; drift: number; drop: number; delay: number; size: number; color: string };
const colors = ["#ed58af", "#b470fa", "#ffe3f7", "#db7dda"];

export function sampleParticles(ctx: CanvasRenderingContext2D, width: number, height: number, step: number): Particle[] {
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const points: Particle[] = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const offset = (y * width + x) * 4;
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

export function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function drawParticleBurst(ctx: CanvasRenderingContext2D, particles: Particle[], time: number) {
  for (const point of particles) {
    const progress = clamp((time - 50 - point.delay * 420) / 790);
    const fade = clamp(time / 110) * (1 - progress ** 1.6);
    if (fade < .02) continue;
    const burst = Math.sin(Math.min(progress * 2.1, Math.PI / 2)) * .7 + progress * .3;
    ctx.fillStyle = point.color;
    ctx.globalAlpha = fade;
    ctx.fillRect(point.x + point.drift * burst, point.y + point.drop * progress ** 1.65 - 10 * Math.sin(progress * Math.PI), point.size, point.size);
  }
  ctx.globalAlpha = 1;
}
