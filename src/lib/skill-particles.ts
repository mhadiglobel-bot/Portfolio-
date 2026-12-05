import { sampleParticles, type Particle } from "./particles";

export function sampleSkillParticles(chapter: HTMLElement, bounds: DOMRect): Particle[] {
  const mask = document.createElement("canvas");
  mask.width = Math.ceil(bounds.width);
  mask.height = Math.ceil(bounds.height);
  const ctx = mask.getContext("2d", { willReadFrequently: true });
  if (!ctx || !mask.width || !mask.height) return [];

  for (const line of chapter.querySelectorAll<HTMLElement>("[data-skill-copy]")) {
    const css = getComputedStyle(line);
    ctx.font = [css.fontWeight, css.fontSize, css.fontFamily].join(" ");
    ctx.textBaseline = "middle";
    ctx.fillStyle = line.tagName === "H3" ? "#ffe2f8" : "#bb64b8";
    const words = line.querySelectorAll<HTMLElement>(".roll-word");
    if (words.length) {
      for (const word of words) {
        const box = word.getBoundingClientRect();
        ctx.fillText(word.textContent ?? "", box.left - bounds.left, box.top - bounds.top + box.height * .53, box.width);
      }
      continue;
    }
    const node = line.firstChild;
    if (!(node instanceof Text)) continue;
    const range = document.createRange();
    for (const word of node.data.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const box = range.getBoundingClientRect();
      ctx.fillText(word[0], box.left - bounds.left, box.top - bounds.top + box.height * .53, box.width);
    }
  }

  const icon = chapter.querySelector("svg");
  const path = icon?.querySelector("path")?.getAttribute("d");
  if (icon && path) {
    const box = icon.getBoundingClientRect();
    ctx.save();
    ctx.translate(box.left - bounds.left, box.top - bounds.top);
    ctx.scale(box.width / 96, box.height / 96);
    ctx.strokeStyle = "#e68edb";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(0, 0, 96, 96, 12);
    ctx.stroke();
    ctx.strokeStyle = "#ffe3fb";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D(path));
    ctx.restore();
  }

  return sampleParticles(ctx, mask.width, mask.height, bounds.width < 650 ? 3 : 4);
}
