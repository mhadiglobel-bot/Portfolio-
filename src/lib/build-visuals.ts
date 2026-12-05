const tau = Math.PI * 2;

type Draw = (ctx: CanvasRenderingContext2D, time: number) => void;

function ink(ctx: CanvasRenderingContext2D, alpha = .8) {
  const gradient = ctx.createLinearGradient(-.94, -.55, .94, .55);
  gradient.addColorStop(0, `rgba(245,96,165,${alpha * .38})`);
  gradient.addColorStop(.35, `rgba(255,175,222,${alpha})`);
  gradient.addColorStop(.7, `rgba(197,137,255,${alpha})`);
  gradient.addColorStop(1, `rgba(150,83,230,${alpha * .34})`);
  return gradient;
}

const ribbons: Draw = (ctx, time) => {
  ctx.lineWidth = .005;
  ctx.strokeStyle = ink(ctx);
  for (let row = 0; row < 21; row++) {
    ctx.beginPath();
    for (let i = 0; i <= 128; i++) {
      const x = i / 64 - 1;
      const y = (row - 10) * .049 +
        Math.sin(x * 2.9 + time * 1.3 + row * .17) * .31 +
        Math.cos(x * 5 - time * .65 + row * .14) * .1;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

const petals: Draw = (ctx, time) => {
  ctx.lineWidth = .0045;
  ctx.strokeStyle = ink(ctx, .72);
  for (let ring = 0; ring < 4; ring++) {
    ctx.save();
    ctx.rotate(ring * .17 + time * (.14 - ring * .055));
    const radius = .9 - ring * .128;
    for (let blade = 0; blade < 12; blade++) {
      ctx.rotate(tau / 12);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(radius * .4, -radius * .7, radius * 1.12, -radius * .12, radius, 0);
      ctx.bezierCurveTo(radius * 1.12, radius * .12, radius * .4, radius * .7, 0, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
};

const current: Draw = (ctx, time) => {
  ctx.lineWidth = .004;
  ctx.lineCap = "round";
  ctx.strokeStyle = ink(ctx, .94);
  function place(index: number, phase: number): [number, number] {
    const lane = (index % 22) / 21;
    return [
      Math.sin(phase) * (.44 + lane * .56),
      Math.sin(phase * 2 + lane * 2.9) * (.15 + lane * .45),
    ];
  }
  for (let index = 0; index < 420; index++) {
    const phase = index * 2.39996 + time * (.14 + (index % 7) * .041);
    const [x, y] = place(index, phase);
    const [tailX, tailY] = place(index, phase - .06);
    ctx.globalAlpha = .25 + (index % 9) * .083;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
};

const interference: Draw = (ctx, time) => {
  ctx.lineWidth = .004;
  ctx.strokeStyle = ink(ctx, .72);
  for (const direction of [-1, 1]) {
    for (let ring = 0; ring < 13; ring++) {
      const radius = .12 + ring * .048 + Math.sin(time * .8 + ring * .33) * .028;
      ctx.beginPath();
      for (let point = 0; point <= 96; point++) {
        const angle = point / 96 * tau;
        const ripple = radius + Math.sin(angle * 5 - time * 1.6 + ring * .24) * radius * .12;
        const x = direction * (.31 + Math.sin(time) * .045) + Math.cos(angle) * ripple;
        const y = direction * .09 + Math.sin(angle) * ripple;
        if (point === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
};

const knot: Draw = (ctx, time) => {
  ctx.lineWidth = .0042;
  ctx.strokeStyle = ink(ctx, .73);
  for (let thread = 0; thread < 14; thread++) {
    const phase = thread * .056 + time * .38;
    ctx.beginPath();
    for (let point = 0; point <= 220; point++) {
      const angle = point / 220 * tau;
      const x = Math.sin(3 * angle + phase) * (.96 - thread * .009);
      const y = Math.sin(2 * angle - phase * .57) * (.63 - thread * .006);
      if (point === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

export const buildVisuals = [
  { title: "Ribbon field", file: "ribbons.ts", draw: ribbons, lines: [
    "for (let row = 0; row < 21; row++) {",
    "  trace(x => {",
    "    const wave = sin(x * 2.9 + t + row * .17);",
    "    return (row - 10) * .049 + wave * .31;",
    "  });",
    "}",
  ] },
  { title: "Prism bloom", file: "bloom.ts", draw: petals, lines: [
    "for (let blade = 0; blade < 12; blade++) {",
    "  ctx.rotate(Math.PI / 6);",
    "  ctx.moveTo(0, 0);",
    "  ctx.bezierCurveTo(.4, -.7, 1.12, -.12, 1, 0);",
    "  ctx.bezierCurveTo(1.12, .12, .4, .7, 0, 0);",
    "  ctx.stroke();",
    "}",
  ] },
  { title: "Particle current", file: "current.ts", draw: current, lines: [
    "function position(phase, lane) {",
    "  return [",
    "    sin(phase) * (.44 + lane * .56),",
    "    sin(phase * 2 + lane * 2.9)",
    "      * (.15 + lane * .45),",
    "  ];",
    "}",
  ] },
  { title: "Interference", file: "ripples.ts", draw: interference, lines: [
    "function ripple(angle, radius, time) {",
    "  const r = radius * (1 + .12",
    "    * sin(angle * 5 - time * 1.6));",
    "  return [cos(angle) * r, sin(angle) * r];",
    "}",
    "",
    "drawRipples(-.31, .31, ripple);",
  ] },
  { title: "Phase knot", file: "knot.ts", draw: knot, lines: [
    "for (let thread = 0; thread < 14; thread++) {",
    "  const phase = thread * .056 + t * .38;",
    "  trace(angle => [",
    "    sin(angle * 3 + phase) * .96,",
    "    sin(angle * 2 - phase * .57) * .63,",
    "  ]);",
    "}",
  ] },
] as const;
