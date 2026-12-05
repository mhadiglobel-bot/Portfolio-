import { clamp, sampleParticles } from "./particles";

export function createNameFall(canvas: HTMLCanvasElement, glyphs: HTMLElement[]) {
  const bounds = canvas.getBoundingClientRect();
  const width = Math.ceil(bounds.width);
  const height = Math.ceil(bounds.height);
  const display = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const source = mask.getContext("2d", { willReadFrequently: true });
  if (!width || !height || !source || !display) return;

  source.fillStyle = "#ffb5ef";
  source.textBaseline = "alphabetic";
  for (const glyph of glyphs) {
    const letter = glyph.textContent;
    if (!letter?.trim()) continue;
    const rect = glyph.getBoundingClientRect();
    const css = getComputedStyle(glyph);
    source.font = `${css.fontWeight} 100px ${css.fontFamily}`;
    const text = source.measureText(letter);
    const scaleX = rect.width / text.width;
    const scaleY = rect.height * .79 / text.actualBoundingBoxAscent;
    source.save();
    source.translate(rect.x - bounds.x, rect.y - bounds.y + rect.height * .84);
    source.scale(scaleX, scaleY);
    source.fillText(letter, 0, 0);
    source.restore();
  }

  const step = Math.max(3, Math.ceil(Math.sqrt(width * height / 38000)));
  const points = sampleParticles(source, width, height, step);
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  display.setTransform(scale, 0, 0, scale, 0, 0);

  return (time: number) => {
    display.clearRect(0, 0, width, height);
    for (const point of points) {
      const progress = clamp((time - point.delay * 1420 + point.y * .13) / 1420);
      const fade = clamp(time / 105) * (1 - progress ** 2);
      if (fade < .015) continue;
      display.globalAlpha = fade;
      display.fillStyle = point.color;
      const size = Math.min(1.7, point.size);
      display.fillRect(
        point.x + point.drift * (progress * .41 + Math.sin(progress * 5) * .12),
        point.y + (height * .4 + point.drop * 1.3) * progress ** 2,
        size,
        size,
      );
    }
    display.globalAlpha = 1;
  };
}
