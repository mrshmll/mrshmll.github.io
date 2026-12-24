import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { contacts, papers, projects, thoughts } from "./data/boardData";
type C = CanvasRenderingContext2D;
const ink = "#201f1d",
  red = "#c43323",
  mono = '"IBM Plex Mono", monospace',
  hand = "Caveat",
  sans = '"Manrope Variable"';
export function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return el.getContext("2d", { willReadFrequently: true })!;
}
export function texture(c: C) {
  const t = new CanvasTexture(c.canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 1;
  return t;
}
export function grain(c: C, amount: number) {
  const { width: w, height: h } = c.canvas,
    im = c.getImageData(0, 0, w, h),
    a = im.data;
  for (let i = 0; i < a.length; i += 4) {
    const d = (Math.random() + Math.random() - 1) * amount;
    for (let j = 0; j < 3; j++) a[i + j] += d;
  }
  c.putImageData(im, 0, 0);
}
export function surface(wood = false) {
  const c = canvas(1024, 1024);
  c.fillStyle = wood ? "#393532" : "#373634";
  c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 65000; i++) {
    c.fillStyle = Math.random() < 0.5 ? "#00000035" : "#ffffff11";
    c.fillRect(
      Math.random() * 1024,
      Math.random() * 1024,
      Math.random() * (wood ? 96 : 5),
      Math.random() * 2,
    );
  }
  grain(c, wood ? 13 : 35);
  if (!wood)
    for (let y = 16; y < 1024; y += 32)
      for (let x = 16; x < 1024; x += 32) {
        const g = c.createRadialGradient(x, y - 1, 0, x, y, 4);
        g.addColorStop(0, "#090909");
        g.addColorStop(0.59, "#11100f");
        g.addColorStop(0.8, "#787671");
        g.addColorStop(1, "#38363200");
        c.fillStyle = g;
        c.fillRect(x - 4, y - 4, 8, 8);
      }
  const t = texture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(wood ? 1 : 4, wood ? 2 : 3);
  return t;
}
function text(
  c: C,
  s: string,
  x: number,
  y: number,
  n: number,
  font = mono,
  color = ink,
  weight = 400,
  width = 2000,
) {
  c.fillStyle = color;
  c.font = `${weight} ${n}px ${font}`;
  c.fillText(s, x, y, width);
}
function path(c: C, d: string, w = 3, color = ink) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke(new Path2D(d));
}
function paper(w: number, h: number, color = "#f4f3ef") {
  const c = canvas(w, h);
  const g = c.createLinearGradient(0, 0, w * 0.45, h);
  g.addColorStop(0, "#ffffff28");
  g.addColorStop(0.62, "#ffffff00");
  g.addColorStop(1, "#2c201221");
  c.fillStyle = color;
  c.fillRect(0, 0, w, h);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  grain(c, 16);
  return c;
}
function star(c: C, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 4);
    c.fillStyle = red;
    c.fillRect(-r, -r * 0.15, r * 2, r * 0.3);
  }
  c.restore();
}
export function profile() {
  const c = paper(1200, 820, "#edeae1");
  star(c, 102, 100, 36);
  text(c, "PERSONAL FILE", 166, 112, 36);
  for (let i = 905; i < 1125;) {
    let w = 2 + Math.random() * 7;
    c.fillStyle = ink;
    c.fillRect(i, 71, w, 58);
    i += w + 2 + Math.random() * 5;
  }
  path(c, "M72 166H1128 M72 584H1128", 2, "#77746c");
  c.letterSpacing = "-14px";
  text(c, "mrshmll", 59, 386, 212, sans, ink, 800);
  const end = c.measureText("mrshmll").width + 72;
  c.letterSpacing = "0px";
  c.beginPath();
  c.arc(end + 21, 364, 23, 0, Math.PI * 2);
  c.fillStyle = red;
  c.fill();
  text(c, "Developer  /  ROM porter", 74, 475, 53, sans, ink, 600);
  text(c, "Linux & systems enthusiast", 74, 544, 53, sans, ink, 600);
  text(c, "CURRENT FOCUS", 74, 661, 36, mono, "#5b5954");
  text(c, "except.", 73, 742, 56, mono);
  path(c, "M567 630V755", 2, "#959288");
  text(c, "LOCAL TIME   UTC+7", 640, 661, 36, mono, "#5b5954");
  return c;
}
export function clock() {
  const c = canvas(400, 82),
    t = texture(c);
  function update() {
    c.clearRect(0, 0, 400, 82);
    text(
      c,
      new Date(Date.now() + 7 * 3600000).toISOString().slice(11, 19),
      0,
      64,
      57,
    );
    t.needsUpdate = true;
  }
  update();
  return { t, update };
}
export function photo(img: HTMLImageElement) {
  const c = paper(1040, 1270);
  c.drawImage(img, 46, 48, 948, 948);
  text(c, "mrshmll.", 90, 1161, 170, hand, ink, 600);
  path(c, "M96 1193Q326 1168 594 1191Q473 1188 376 1201", 8, red);
  text(c, "// building", 683, 1166, 39);
  grain(c, 6);
  return texture(c);
}
export function tape() {
  const c = paper(680, 155, "#e1cfab");
  for (let i = 0; i < 155; i++) {
    c.fillStyle = Math.random() < 0.45 ? "#fff5" : "#0001";
    c.fillRect(0, i, 680, Math.random());
    c.clearRect(0, i, Math.random() * 15, 1);
    c.clearRect(680 - Math.random() * 16, i, 16, 1);
  }
  grain(c, 31);
  return texture(c);
}
export function shadow(radius = 0) {
  const c = canvas(512, 512);
  c.beginPath();
  c.roundRect(48, 48, 416, 416, radius);
  for (const [blur, offset, alpha] of [
    [16, 2, 0.28],
    [5, 1, 0.64],
  ]) {
    c.shadowColor = `rgba(0,0,0,${alpha})`;
    c.shadowBlur = blur;
    c.shadowOffsetY = offset;
    c.fill();
  }
  return texture(c);
}
export function sketch(kind: string) {
  const c = canvas(600, 420);
  if (kind === "arrow") {
    c.rotate(-0.08);
    text(c, "that's me", 46, 170, 106, hand, "#ece8db", 500);
    path(c, "M157 220 Q213 395 521 289 M463 260L531 286L480 346", 8, "#ede9db");
  }
  if (kind === "smile") {
    c.drawImage(paper(600, 420, "#e5c982").canvas, 0, 0);
    path(
      c,
      "M182 212Q193 330 330 264 M205 152l-5 34 M302 161l-7 32 M121 185C144 17 422 62 397 222C371 410 93 367 122 179",
      11,
    );
  }
  if (kind === "plan") {
    c.drawImage(paper(600, 420, "#d1cdc0").canvas, 0, 0);
    for (let i = 0; i < 600; i += 20)
      path(c, `M${i} 0v420 M0 ${i}h600`, 1, "#a4a096");
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 5; j++) {
        c.strokeStyle = ink;
        c.lineWidth = 2;
        c.strokeRect(54 + i * 41, 100 + j * 42, 36, 36);
      }
    text(c, "FIG. 01    /    60%", 255, 368, 27);
    path(c, "M372 78L550 78V188H372Z", 6, red);
  }
  return texture(c);
}
export function note(i: number, portrait: boolean) {
  const h = portrait ? 774 : 620,
    step = portrait ? 92 : 80;
  const a = thoughts[i],
    c = paper(720, h, papers[i % papers.length]);
  if (i % 2) {
    for (let j = 0; j < 720; j++)
      c.clearRect(j, 0, 1, 8 + Math.sin(j * 0.06) * 4 + Math.random() * 6);
    for (let j = 224; j < h - 40; j += step)
      path(c, `M24 ${j}H694`, 2, "#75746a50");
  }
  text(c, a.date, 42, 90, portrait ? 44 : 34);
  text(c, "#" + a.tag, 434, 90, portrait ? 44 : 34, mono, ink, 400, 248);
  if (a.text.length <= 4) {
    c.textAlign = "center";
    text(c, a.text, 360, h / 2 + 118, 276, hand, ink, 500, 620);
    return texture(c);
  }
  let line = "",
    y = 210;
  const n = portrait ? 80 : a.text.length > 48 ? 62 : 78;
  c.font = `500 ${n}px ${hand}`;
  for (const word of a.text.split(" ")) {
    if (c.measureText(line + word).width > 630 && line) {
      text(c, line, 43, y, n, hand, ink, 500, 630);
      line = "";
      y += step;
    }
    if (y > h - 70) {
      text(c, "…", 43, h - 26, 50);
      break;
    }
    line += word + " ";
  }
  if (y <= h - 70) text(c, line, 43, y, n, hand, ink, 500, 630);
  if (y < h - 160) {
    if (i % 3 === 0)
      path(c, `M42 ${y + 32}q135 -16 267 -4q-82 2 -129 13`, 5, red);
    c.translate(0, h - 620);
    if (i % 3 === 1)
      path(c, "M492 498q42 43 112 4m-101 20q58 40 127 -12", 5, ink);
    if (i % 3 === 2)
      path(
        c,
        "M542 482c-22 5 -34 55 -5 53c28 -1 33 -43 65 -52c32 -8 29 54 -4 50c-24 -4 -28 -52 -56 -51",
        6,
        red,
      );
  }
  return texture(c);
}
export function dossier(i: number, portrait: boolean) {
  const p = projects[i],
    c = paper(860, portrait ? 776 : 570, "#eae6dc");
  text(
    c,
    `FILE / ${String(i + 1).padStart(2, "0")}`,
    50,
    103,
    portrait ? 52 : 36,
  );
  c.save();
  c.translate(673, 77);
  c.rotate(-0.08);
  c.strokeStyle = red;
  c.lineWidth = 4;
  c.strokeRect(-129, -44, 258, 84);
  c.textAlign = "center";
  text(c, p.status, 0, 17, portrait ? 52 : 44, mono, red, 400, 228);
  c.restore();
  if (portrait) {
    path(c, "M48 175H812 M48 478H812", 3);
    text(c, p.name, 42, 383, 156, sans, ink, 800, 762);
    const stack =
      p.stack.length > 19
        ? p.stack.replace(" + ", " +\n").split("\n")
        : [p.stack];
    stack.forEach((s, j) =>
      text(
        c,
        s,
        48,
        stack.length > 1 ? 599 + 72 * j : 647,
        58,
        mono,
        ink,
        400,
        635,
      ),
    );
    path(c, "M704 673l93 -93m-92 0h92v92", 10);
    return texture(c);
  }
  path(c, "M48 154H812 M48 398H812", 2);
  text(c, p.name, 42, 320, 124, sans, ink, 800, 762);
  text(c, p.stack, 48, 500, 39, mono, ink, 400, 664);
  path(c, "M740 510l62 -62m-60 0h60v60", 6);
  return texture(c);
}
export function directory(active = -1) {
  const c = paper(800, 720);
  star(c, 92, 90, 42);
  text(c, "Contacts.", 172, 125, 94, sans, ink, 800);
  contacts.forEach(({ name }, i) => {
    const y = 192 + i * 166;
    path(c, `M52 ${y}H748`, 2);
    const color = i === active ? red : ink;
    text(c, name, 63, y + 114, 78, mono, color);
    path(c, `M665 ${y + 115}l64 -64m-62 0h62v62`, 6, color);
  });
  return texture(c);
}
