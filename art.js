"use strict";
// Original pixel art. The skyline is cached at half resolution and sampled without smoothing.
const Art = (() => {
  const palette = {
    k: "#100e27",
    n: "#25204a",
    v: "#534890",
    p: "#a98aff",
    l: "#c5bbff",
    c: "#86fae2",
    g: "#26c4b2",
    w: "#fff8e2",
    o: "#ffb25d",
    r: "#f87674",
    m: "#ff92b2",
    b: "#65beff",
    d: "#7366c4",
    a: "#f9dc81",
  };
  const cat = [
    "     kkkkkkkkkk     ",
    "   kkppppppppppkk   ",
    "  kppkkkkkkkkkkppk  ",
    "  kkkk        kkkk  ",
    "  kwkwkkkkkkkkwkwk  ",
    "  kwowwwwwwwwwwowk  ",
    " kwwwwwwwwwwwwwwwwk ",
    "kkwwwwwwwwwwwwwwwwkk",
    "kpkwkkkwwwwwwkkkwkpk",
    "klkwkckwwwwwwkckwklk",
    "kpkwkkkwwrwwwkkkwkpk",
    "kdkwmmwwkkkwwwmmwkdk",
    " kkwwwwwwwwwwwwwwkk ",
    "   kkowwwwwwwwwkk   ",
    "    kggccccccggk    ",
    "    kgkkggggkkgk    ",
    "   kwwoooooooowwk   ",
    "   kwwkkwwwwkkwwk   ",
    "    kk  kkkk  kk    ",
  ];
  const icons = {
    step: [
      "  kkkkk       ",
      " kccccckkkkkk ",
      " kcgccccccccck",
      " kgggggggggggk",
      " kwwwwwwwwwwwk",
      " kccccccccccck",
      " kccccccckccck",
      " kcccccckcccck",
      " kcckcckccccck",
      " kccckkcccccck",
      " kgggggggggggk",
      "  kkkkkkkkkkk ",
    ],
    ping: [
      "  kkkkkkkkkk  ",
      " kmmmmmmmmmmk ",
      " krrrrrrrrrrk ",
      " krkrrkrrkrrk ",
      " krkrrkrrkrrk ",
      " krrrrrrrrrrk ",
      " krrrrrrrrrrk ",
      "  kkrrrkkkkk  ",
      "   krrk       ",
      "   krk        ",
      "   kk         ",
    ],
    shield: [
      "      kk      ",
      "    kkbbkk    ",
      "  kkbbbbbbkk  ",
      " kbbwwbbbbbbk ",
      " kbwbbbbbbpbk ",
      " kbwbbbkbbpbk ",
      " kbbbbbkkbpbk ",
      "  kbbbbbbppk  ",
      "  kbbbbbbppk  ",
      "   kbbbbppk   ",
      "    kbbppk    ",
      "     kbpk     ",
      "      kk      ",
    ],
  };
  const letters = {
    F: [31, 31, 24, 30, 24, 24, 24],
    O: [14, 31, 27, 27, 27, 31, 14],
    C: [15, 31, 24, 24, 24, 31, 15],
    U: [27, 27, 27, 27, 27, 31, 14],
    S: [15, 31, 24, 14, 3, 31, 30],
    I: [15, 15, 6, 6, 6, 15, 15],
    R: [30, 31, 27, 30, 30, 27, 27],
    E: [31, 31, 24, 30, 24, 31, 31],
    W: [99, 99, 99, 107, 127, 119, 99],
    A: [14, 31, 27, 27, 31, 27, 27],
    L: [24, 24, 24, 24, 24, 31, 31],
  };
  function box(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function sprite(ctx, rows, cx, cy, s, blink = false) {
    const l = Math.round(cx - (rows[0].length * s) / 2),
      t = Math.round(cy - (rows.length * s) / 2);
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        let col = palette[row[x]];
        if (
          blink &&
          y >= 8 &&
          y <= 10 &&
          ((x >= 4 && x <= 6) || (x >= 13 && x <= 15))
        )
          col = y === 10 ? palette.k : palette.w;
        if (col) box(ctx, l + x * s, t + y * s, s, s, col);
      }
    });
  }
  function icon(ctx, name, cx, cy, s) {
    sprite(ctx, icons[name] || cat, cx, cy, s);
  }
  function kitty(ctx, cx, cy, s, t, running = false, desk = false) {
    const bob = running ? Math.round(Math.sin(t * 20) * s) : 0;
    cx = Math.round(cx);
    cy = Math.round(cy);
    const tail = Math.round(Math.sin(t * 3) * s);
    box(ctx, cx + 6 * s, cy + 5 * s, 7 * s, 3 * s, palette.k);
    box(ctx, cx + 10 * s, cy + s + tail, 3 * s, 5 * s - tail, palette.k);
    box(ctx, cx + 7 * s, cy + 6 * s, 5 * s, s, palette.o);
    box(ctx, cx + 11 * s, cy + 2 * s + tail, s, 4 * s - tail, palette.w);
    sprite(ctx, cat, cx, cy + bob, s, t % 4 > 3.8);
    if (desk) {
      box(ctx, cx - 9 * s, cy + 3 * s, 18 * s, 8 * s, palette.k);
      box(ctx, cx - 8 * s, cy + 4 * s, 16 * s, 6 * s, palette.v);
      box(ctx, cx - 8 * s, cy + 4 * s, 16 * s, s, palette.p);
      box(ctx, cx - 10 * s, cy + 10 * s, 20 * s, s, palette.l);
      box(ctx, cx - s, cy + 6 * s, 2 * s, 2 * s, palette.c);
    }
  }
  function star(ctx, x, y, s, c) {
    box(ctx, x - s, y - 3 * s, 2 * s, 6 * s, c);
    box(ctx, x - 3 * s, y - s, 6 * s, 2 * s, c);
  }
  function word(ctx, txt, cx, y, size, top, low) {
    let cells = [],
      len = 0;
    for (const ch of txt) {
      const width = ch === "W" ? 7 : ch === "I" ? 4 : 5;
      letters[ch].forEach((row, r) => {
        for (let col = 0; col < width; col++)
          if (row & (1 << (width - col - 1))) cells.push([len + col, r]);
      });
      len += width + 1;
    }
    const left = Math.round(cx - ((len - 1) * size) / 2);
    for (const [offset, pad, col] of [
      [size + 3, 4, "#100e28"],
      [0, 4, "#100e28"],
      [size, 0, "#5e489e"],
      [0, 0, null],
    ]) {
      for (const [x, r] of cells)
        box(
          ctx,
          left + x * size - pad,
          y + r * size + offset - pad,
          size + pad * 2,
          size + pad * 2,
          col || (r < 4 ? top : low),
        );
    }
  }
  function logo(ctx, W) {
    const sm = W === 480,
      mid = W / 2,
      k = sm ? 9 : 12;
    word(ctx, "FOCUS", mid, sm ? 70 : 42, k, "#fffdef", "#ffdfae");
    word(ctx, "FIREWALL", mid, sm ? 154 : 153, k, "#a1ffea", "#50e6ce");
    for (const sign of [-1, 1]) {
      star(ctx, mid + sign * 18 * k, sm ? 104 : 85, 3, "#ffdb89");
      star(ctx, mid + sign * 16 * k, sm ? 91 : 65, 1, "#fff5d0");
    }
  }
  const scenery = new Map();
  function backdrop(quiet, compact = false) {
    const key = Number(quiet) * 2 + Number(compact);
    if (scenery.has(key)) return scenery.get(key);
    const layer = document.createElement("canvas");
    layer.width = 480;
    layer.height = 260;
    const g = layer.getContext("2d");
    let seed = 106;
    const rnd = (n) => {
      seed = (seed * 16807) % 2147483647;
      return Math.floor((seed / 2147483647) * n);
    };
    const rect = (...a) => box(g, ...a);
    const sky = g.createLinearGradient(0, 0, 0, 232);
    (quiet
      ? ["#0b1937", "#173663", "#397595", "#5fd3cd", "#b5f3da"]
      : ["#100e33", "#27225b", "#61418a", "#e07899", "#ffc485"]
    ).forEach((col, i) => sky.addColorStop([0, 0.38, 0.65, 0.87, 1][i], col));
    g.fillStyle = sky;
    g.fillRect(0, 0, 480, 260);
    for (let i = 0; i < 240; i++)
      rect(
        rnd(480),
        rnd(166),
        1,
        1,
        ["#ffffff7a", "#ffecb7", "#b89cf9", "#6d6eab"][rnd(4)],
      );
    const moon = (cx, cy, r, col) => {
      for (let i = -r; i <= r; i++) {
        const h = Math.round(Math.sqrt(r * r - i * i));
        rect(cx - h, cy + i, h * 2, 1, col);
      }
    };
    for (let r = 43; r > 20; r -= 6)
      moon(402, compact ? 24 : 52, r, "#f8dc9e0a");
    moon(
      402,
      compact ? 24 : 52,
      compact ? 13 : 20,
      quiet ? "#d6fff7" : "#ffe8b2",
    );
    for (const [x, y, w] of [
      [390, 47, 5],
      [393, 45, 3],
      [409, 62, 6],
      [405, 65, 5],
      [398, 56, 4],
    ])
      if (!compact) rect(x, y, w, 2, "#eea28963");
    for (let i = 0; i < 28; i++) {
      let x = rnd(520) - 20,
        y = 76 + rnd(100);
      for (let j = 0; j < 6; j++) {
        const w = 6 + rnd(32);
        rect(x + rnd(25), y - j * 2, w, 2, quiet ? "#84e4ee13" : "#ffc6d21b");
      }
    }
    for (let i = 0; i < 3; i++) {
      const cols = quiet
        ? ["#316081", "#1b3559", "#101c3a"]
        : ["#714680", "#3b2a65", "#201b45"];
      for (let x = -8; x < 480;) {
        let w = 10 + rnd(11 + i * 9),
          y =
            147 +
            i * 28 +
            rnd(34) -
            Math.floor(Math.pow(Math.abs(x - 240) / 240, 2) * 48);
        const col = cols[i];
        rect(x, y, w, 246 - y, col);
        rect(x + 1, y, w - 2, 1, quiet ? "#6accd4" : "#fba799");
        rect(x + w - 5, y, 5, 246 - y, "#0e133338");
        if (rnd(2)) {
          rect(x + 2, y - 4, (w / 2) | 0, 4, col);
          rect(x + 4, y - 13, 1, 13, col);
          rect(x + 4, y - 13, 1, 1, "#ff8e9f");
        }
        for (let v = y + 4; v < 242; v += 5)
          for (let u = x + 2; u < x + w - 4; u += 4) {
            if (rnd(4))
              rect(
                u,
                v,
                2,
                2,
                [
                  quiet ? "#68c5d6" : "#e3939b",
                  "#ffc685",
                  "#a6a1ff",
                  "#fff3cc45",
                  "#17143980",
                  "#17143980",
                  "#17143980",
                  "#17143980",
                ][rnd(8)],
              );
          }
        x += w + 1;
      }
    }
    // Communications mast, overhead cables and rooftop vents.
    for (const [x, y] of [
      [30, 85],
      [442, 113],
      [76, 147],
      [389, 154],
    ]) {
      rect(x - 2, y, 4, 240 - y, "#171531");
      rect(x - 8, y + 9, 16, 2, "#171531");
      rect(x - 10, y + 16, 20, 2, "#171531");
      rect(x - 1, y - 2, 2, 3, "#ff797e");
      for (let d = 0; d < 110; d++) {
        const h =
          y + 16 + Math.round((d / 110) * (1 - d / 110) * 72 + d * 0.11);
        rect(x + (x < 240 ? d : -d), h, 1, 1, "#181638");
      }
    }
    for (const [x, y, w] of [
      [-6, 175, 45],
      [48, 203, 49],
      [410, 190, 46],
      [448, 171, 40],
    ]) {
      rect(x, y, w, 260 - y, "#12122f");
      rect(x, y, w, 2, "#8d639b");
      rect(x + 4, y + 6, w - 10, 9, "#353361");
      for (let i = 0; i < 4; i++)
        rect(x + 5, y + 7 + i * 2, w - 12, 1, "#161732");
      for (let i = 0; i < 5; i++)
        rect(x + 4 + i * 6, y + 19, 3, 5, i % 2 ? "#6f6dba" : "#f2958a");
    }
    rect(0, 243, 480, 17, "#101029");
    rect(0, 243, 480, 2, "#ac87d3");
    rect(0, 246, 480, 2, "#493e78");
    for (let i = 0; i < 480; i += 28) {
      rect(i, 243, 1, 5, "#282353");
      rect(i + 2, 250, 23, 3, "#252249");
      rect(i + 4, 250, 6, 1, "#514584");
    }
    scenery.set(key, layer);
    return layer;
  }
  function scene(ctx, W, t, quiet, play) {
    ctx.imageSmoothingEnabled = false;
    if (W === 480)
      ctx.drawImage(backdrop(quiet, true), 192, 0, 240, 260, 0, 0, 480, 520);
    else ctx.drawImage(backdrop(quiet), 0, 0, 960, 520);
    if (play) box(ctx, 0, 0, W, 520, quiet ? "#05152e94" : "#0b0b29a6");
    for (let i = 0; i < 18; i++) {
      const px = (i * 167 + 47) % W,
        py = 18 + ((i * 73) % 269);
      ctx.globalAlpha = 0.46 + 0.39 * Math.sin(t * 2.3 + i * 7);
      star(ctx, px, py, i % 5 === 0 ? 2 : 1, "#fff5c9");
    }
    ctx.globalAlpha = 1;
  }
  return { scene, logo, icon, kitty, box, star };
})();
