import { useMemo } from "react";
import { ExtrudeGeometry, Shape } from "three";
import { canvas, grain, texture } from "./print";

// 13-inch Air: millimetres, at the same scale as a 19.05 mm key pitch.
const scale = 0.35 / 19.05,
  width = 304.1 * scale,
  depth = 212.4 * scale;
function aluminium() {
  const c = canvas(1520, 1062);
  const metal = c.createLinearGradient(0, 0, 1390, 926);
  ["#89898b", "#bcbdbf", "#a6a7aa", "#929396", "#78797b"].forEach((col, i) =>
    metal.addColorStop(i / 4, col),
  );
  c.fillStyle = metal;
  c.fillRect(0, 0, 1520, 1062);
  const logo = c.createLinearGradient(645, 430, 851, 657);
  logo.addColorStop(0, "#38383a");
  logo.addColorStop(0.36, "#111113");
  logo.addColorStop(0.58, "#262629");
  logo.addColorStop(1, "#0a0a0b");
  c.fillStyle = logo;
  c.fill(
    new Path2D(
      "M760 459C758 430 778 398 811 394C813 428 785 460 760 459 M760 473 C779 473 816 442 849 486 C810 509 815 562 856 577 C846 603 823 642 802 640 C785 638 781 630 761 630 C743 630 731 643 715 641 C678 639 632 540 663 490 C698 438 736 474 760 473Z",
    ),
  );
  // A silk-screened terminal decal and a small die-cut mountain.
  c.save();
  c.translate(284, 251);
  c.rotate(-0.16);
  c.shadowColor = "#20202199";
  c.shadowBlur = 6;
  c.shadowOffsetY = 5;
  c.fillStyle = "#f8f6e8";
  c.beginPath();
  c.roundRect(-155, -95, 310, 190, 34);
  c.fill();
  c.shadowColor = "transparent";
  c.fillStyle = "#212124";
  c.beginPath();
  c.roundRect(-144, -84, 288, 168, 24);
  c.fill();
  c.lineWidth = 19;
  c.strokeStyle = "#eeeae1";
  c.stroke(new Path2D("M-87 -42L-31 0L-87 42M-6 44H82"));
  c.restore();
  c.save();
  c.translate(1263, 788);
  c.rotate(0.19);
  c.beginPath();
  c.arc(0, 0, 141, 0, 2 * Math.PI);
  c.fillStyle = "#f5efde";
  c.fill();
  c.beginPath();
  c.arc(0, 0, 129, 0, 2 * Math.PI);
  c.fillStyle = "#232326";
  c.fill();
  c.fillStyle = "#ec4931";
  c.beginPath();
  c.arc(45, -38, 47, 0, 2 * Math.PI);
  c.fill();
  c.fillStyle = "#efe8d5";
  c.fill(new Path2D("M-112 51L-28 -83L24 0L49 -31L107 51Z"));
  c.fillStyle = "#232326";
  c.fill(new Path2D("M-76 51L-28 -42L-35 -7L12 51Z"));
  c.fillStyle = "#efe8d5";
  c.fillRect(-66, 65, 132, 5);
  c.fillRect(-37, 79, 74, 4);
  c.restore();
  c.save();
  c.translate(304, 878);
  c.rotate(0.085);
  c.fillStyle = "#e7e3d6";
  c.fillRect(-174, -54, 348, 108);
  c.fillStyle = "#1b1b1a";
  for (let i = -159; i < 153; i += 7) c.fillRect(i, -42, 2 + ((i * i) % 5), 43);
  c.font = '30px "IBM Plex Mono"';
  c.fillText("MRSHMLL / 001", -158, 35);
  c.fillStyle = "#bd3327";
  c.fillRect(125, 10, 31, 26);
  c.restore();
  grain(c, 12);
  const map = texture(c);
  map.anisotropy = 4;
  return map;
}
function shell(layer: number) {
  const r = 0.205,
    b = layer === 1 ? 0.003 : 0.014,
    x = width / 2 - b,
    z = depth / 2 - b;
  const outline = new Shape();
  outline.moveTo(-x + r, -z);
  outline.lineTo(x - r, -z);
  outline.quadraticCurveTo(x, -z, x, -z + r);
  outline.lineTo(x, z - r);
  outline.quadraticCurveTo(x, z, x - r, z);
  outline.lineTo(-x + r, z);
  outline.quadraticCurveTo(-x, z, -x, z - r);
  outline.lineTo(-x, -z + r);
  outline.quadraticCurveTo(-x, -z, -x + r, -z);
  const geo = new ExtrudeGeometry(outline, {
    depth: 1,
    bevelThickness: 0.11,
    bevelSize: b,
    bevelSegments: 4,
    curveSegments: 10,
  });
  const { position, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i),
      v = position.getY(i),
      f = (position.getZ(i) + 0.11) / 1.22;
    const t = Math.max(0, Math.min(1, 0.5 + v / depth));
    const height = scale * (4.1 + 12 * Math.pow(t, 0.77));
    const notch =
      Math.max(0, 1 - Math.max(0, Math.abs(u) - 0.49) * 8) *
      Math.max(0, 1 - (v + depth / 2) * 15);
    const edge = height - 0.056 + notch * 0.019;
    const bounds = [0, edge - 0.009, edge, height];
    position.setXYZ(
      i,
      u,
      bounds[layer] + f * (bounds[layer + 1] - bounds[layer]),
      -v,
    );
    uv.setXY(i, 0.5 + u / width, 0.5 + v / depth);
  }
  geo.computeVertexNormals();
  return geo;
}
export function Laptop() {
  const { parts, map } = useMemo(
    () => ({ parts: [0, 1, 2].map(shell), map: aluminium() }),
    [],
  );
  return (
    <group position-y={0.001}>
      {parts.map((geometry, i) => (
        <mesh key={i} geometry={geometry}>
          <meshStandardMaterial
            map={i === 2 ? map : null}
            color={["#67676a", "#17171a", "#ffffff"][i]}
            metalness={0.15}
            roughness={0.48}
          />
        </mesh>
      ))}
      {[0, 0.32].map((d) => (
        <mesh key={d} position={[width / 2 + 0.001, 0.123, -1.47 + d]}>
          <boxGeometry args={[0.006, 0.052, 0.17]} />
          <meshStandardMaterial color="#151517" />
        </mesh>
      ))}
    </group>
  );
}
