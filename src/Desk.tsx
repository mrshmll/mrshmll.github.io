import { useMemo, useState, useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import {
  CatmullRomCurve3,
  Float32BufferAttribute,
  Object3D,
  MathUtils,
  Mesh,
  SpotLight,
  Vector3,
} from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { Laptop } from "./Laptop";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { canvas, directory, grain, shadow, surface, texture } from "./print";
import { contacts } from "./data/boardData";
const flat = -Math.PI / 2,
  shade = shadow(10),
  paperShade = shadow();
function Shadow({
  w,
  h,
  paper = false,
}: {
  w: number;
  h: number;
  paper?: boolean;
}) {
  return (
    <mesh rotation-x={flat} position={[0, 0.002, 0]}>
      <planeGeometry args={[(w * 512) / 416, (h * 512) / 416]} />
      <meshBasicMaterial
        transparent
        map={paper ? paperShade : shade}
        opacity={paper ? 0.63 : 0.9}
        depthWrite={false}
      />
    </mesh>
  );
}
const layout: [string, number][][] = [
  [["Esc", 1], ...letters("1234567890-="), ["Backspace", 2]],
  [["Tab", 1.5], ...letters("QWERTYUIOP[]"), ["\\", 1.5]],
  [["Caps Lock", 1.75], ...letters("ASDFGHJKL;'"), ["Enter", 2.25]],
  [["Shift", 2.25], ...letters("ZXCVBNM,./"), ["Shift", 2.75]],
  [
    ["Ctrl", 1.25],
    ["Super", 1.25],
    ["Alt", 1.25],
    ["", 6.25],
    ["Alt", 1.25],
    ["Fn", 1.25],
    ["Menu", 1.25],
    ["Ctrl", 1.25],
  ],
];
function letters(s: string): [string, number][] {
  return [...s].map((ch) => [ch, 1]);
}

const kana = [
  " ぬふあうえおやゆよわほへ",
  " たていすかんなにらせ゛゜む",
  " ちとしはきくまのりれけ",
  " つさそひこみもねるめ",
  "",
];
function makeKeycaps() {
  const unit = 0.35,
    tile = 160,
    c = canvas(tile * 15, tile * 5);
  const keys = layout.flatMap((row, r) => {
    let left = 0;
    return row.map(([label, units], col) => {
      const center = left + units / 2,
        width = unit * units - 0.018;
      const red = label === "Esc" || label === "Enter";
      const dark = label.length > 1;
      const color = red
        ? "#da3423"
        : dark
          ? "#59594e"
          : label
            ? ["#9b9880", "#a4a088", "#a29e85"][(col + r) % 3]
            : "#918e77";
      c.fillStyle = color;
      c.fillRect(left * tile, r * tile, units * tile, tile);
      c.fillStyle = dark ? "#eee8d2" : "#1d1c18";
      c.font = `bold ${dark ? 26 : 72}px Arial,sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(
        label.toLowerCase(),
        (center - (dark ? 0 : 0.08)) * tile,
        (r + (dark ? 0.5 : 0.414)) * tile,
        (units - 0.38) * tile,
      );
      c.font = "39px Kana";
      c.fillText(
        kana[r][col] || "",
        (center + 0.205) * tile,
        (r + 0.719) * tile,
      );
      if (label === "F" || label === "J") {
        c.fillStyle = "#504e41";
        c.fillRect(center * tile - 35, (r + 0.78) * tile, 38, 5);
        c.fillStyle = "#e2d9be";
        c.fillRect(center * tile - 35, (r + 0.76) * tile, 38, 3);
      }
      left += units;
      const base = new RoundedBoxGeometry(width, 0.19, unit - 0.018, 4, 0.038);
      base.deleteAttribute("normal");
      base.deleteAttribute("uv");
      const geo = mergeVertices(base);
      geo.setAttribute(
        "uv",
        new Float32BufferAttribute(
          new Float32Array(geo.attributes.position.count * 2),
          2,
        ),
      );
      const { position, uv } = geo.attributes,
        shades = [];
      for (let j = 0; j < position.count; j++) {
        const x = position.getX(j),
          y = position.getY(j),
          z = position.getZ(j);
        const t = y / 0.19 + 0.5;
        // Taper the skirt, then dish the typing surface across its width.
        const dish = label
          ? 0.019 * (1 - ((2 * x) / width) ** 2)
          : -0.009 * (1 - (z / 0.17) ** 2);
        position.setXYZ(
          j,
          x * (1 - (0.065 * t) / width),
          y - dish * t ** 5,
          z * (1 - 0.19 * t),
        );
        uv.setXY(j, (center + x / unit) / 15, 1 - (r + 0.5 + z / unit) / 5);
        const light = 0.08 + 0.92 * t ** 2;
        shades.push(light, light, light);
      }
      geo.setAttribute("color", new Float32BufferAttribute(shades, 3));
      geo.computeVertexNormals();
      return {
        label,
        geo,
        x: (center - 7.5) * unit,
        z: (r - 2) * unit,
        y: [0.355, 0.339, 0.327, 0.325, 0.331][r],
        tilt: [0.11, 0.07, 0.015, -0.05, -0.09][r],
      };
    });
  });
  grain(c, 19);
  const map = texture(c);
  map.anisotropy = 4;
  return { keys, map };
}
function Switch() {
  return (
    <group>
      <Shadow w={0.305} h={0.305} />
      <RoundedBox
        args={[0.272, 0.084, 0.272]}
        radius={0.018}
        smoothness={1}
        position-y={0.044}
      >
        <meshStandardMaterial color="#891207" roughness={0.3} />
      </RoundedBox>
      <RoundedBox
        args={[0.246, 0.073, 0.234]}
        radius={0.019}
        smoothness={1}
        position-y={0.109}
      >
        <meshStandardMaterial color="#e72d13" roughness={0.23} />
      </RoundedBox>
      <mesh position-y={0.147}>
        <boxGeometry args={[0.156, 0.009, 0.139]} />
        <meshStandardMaterial color="#780c05" />
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} position-y={0.166} rotation-y={(i * Math.PI) / 2}>
          <boxGeometry args={[0.119, 0.09, 0.037]} />
          <meshStandardMaterial color="#ff5830" roughness={0.33} />
        </mesh>
      ))}
      {[-1, 1].map((i) => (
        <group key={i}>
          <mesh position={[i * 0.125, 0.094, 0]}>
            <boxGeometry args={[0.041, 0.083, 0.162]} />
            <meshStandardMaterial color="#ff3720" roughness={0.16} />
          </mesh>
          <mesh position={[0, 0.123, i * 0.108]}>
            <boxGeometry args={[0.198, 0.044, 0.026]} />
            <meshStandardMaterial color="#ff4524" roughness={0.23} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
function Cable() {
  const curve = useMemo(() => {
    const points = [
      new Vector3(2.26, 0.136, -1.2),
      new Vector3(2.45, 0.09, -1.44),
      new Vector3(3.12, 0.06, -1.47),
    ];
    for (let i = 0; i <= 168; i++) {
      const a = (i * Math.PI) / 6;
      points.push(
        new Vector3(
          3.4 + i * 0.007,
          0.174 - 0.124 * Math.cos(a),
          -1.42 + 0.124 * Math.sin(a),
        ),
      );
    }
    points.push(
      new Vector3(4.87, 0.05, -1.42),
      new Vector3(5.58, 0.05, -1.8),
      new Vector3(6.6, 0.05, -2.86),
      new Vector3(9, 0.05, -3.3),
    );
    return new CatmullRomCurve3(points);
  }, []);
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 540, 0.038, 9, false]} />
        <meshStandardMaterial color="#242224" roughness={0.68} />
      </mesh>
      <RoundedBox
        args={[0.19, 0.114, 0.28]}
        radius={0.025}
        smoothness={1}
        position={[2.26, 0.135, -1.124]}
      >
        <meshStandardMaterial color="#151415" />
      </RoundedBox>
      <mesh rotation-z={Math.PI / 2} position={[3.04, 0.074, -1.47]}>
        <cylinderGeometry args={[0.07, 0.07, 0.35, 22]} />
        <meshStandardMaterial color="#817d76" metalness={0.42} />
      </mesh>
      {[2.91, 2.95, 3.14].map((x) => (
        <mesh key={x} rotation-z={Math.PI / 2} position={[x, 0.074, -1.47]}>
          <cylinderGeometry args={[0.074, 0.074, 0.025, 22]} />
          <meshStandardMaterial color="#201f1e" />
        </mesh>
      ))}
    </group>
  );
}
function Keyboard({ mobile }: { mobile: boolean }) {
  const hot = useRef(-1),
    pressed = useRef(new Set<string>()),
    caps = useRef<(Mesh | null)[]>([]);
  const invalidate = useThree((s) => s.invalidate);
  const { keys, map } = useMemo(makeKeycaps, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.repeat || scrollY < innerHeight * 2.7) return;
      if (e.type === "keydown") pressed.current.add(e.code);
      else pressed.current.delete(e.code);
      invalidate();
    }
    function clear() {
      pressed.current.clear();
      hot.current = -1;
      invalidate();
    }
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", clear);
    window.addEventListener("scroll", clear);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", clear);
      window.removeEventListener("scroll", clear);
    };
  }, [invalidate]);
  useFrame((_, dt) => {
    let moving = false;
    keys.forEach(({ y }, i) => {
      const mesh = caps.current[i];
      if (!mesh) return;
      const target =
        y -
        (pressed.current.has(codes[i]) ? 0.068 : hot.current === i ? 0.038 : 0);
      if (Math.abs(mesh.position.y - target) > 0.00025) {
        mesh.position.y = MathUtils.damp(
          mesh.position.y,
          target,
          38,
          Math.min(0.035, dt),
        );
        moving = true;
      }
    });
    if (moving) invalidate();
  });
  return (
    <group position={[0, 0, mobile ? 9.13 : 5.5]} rotation-y={-0.032}>
      <Shadow w={5.56} h={2.07} />
      <RoundedBox
        args={[5.56, 0.225, 2.07]}
        radius={0.07}
        position-y={0.113}
        smoothness={2}
      >
        <meshStandardMaterial
          color="#383837"
          metalness={0.3}
          roughness={0.48}
        />
      </RoundedBox>
      <RoundedBox
        args={[5.39, 0.035, 1.88]}
        radius={0.017}
        position-y={0.224}
        smoothness={1}
      >
        <meshStandardMaterial color="#101012" />
      </RoundedBox>
      <group scale-x={mobile ? -1 : 1}>
        <Cable />
      </group>
      {keys.map(({ geo, x, y, z, tilt, label }, k) =>
        label === "Fn" || label === "-" ? (
          <group key={k} position={[x, 0.239, z]}>
            <Switch />
          </group>
        ) : (
          <mesh
            key={k}
            ref={(m) => {
              caps.current[k] = m;
            }}
            geometry={geo}
            rotation-x={tilt}
            position={[x, y, z]}
            onPointerOver={() => {
              hot.current = k;
              invalidate();
            }}
            onPointerOut={() => {
              if (hot.current === k) hot.current = -1;
              invalidate();
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              hot.current = k;
              caps.current[k]!.position.y = y - 0.069;
              invalidate();
            }}
            onPointerUp={() => {
              hot.current = -1;
              invalidate();
            }}
          >
            <meshStandardMaterial map={map} vertexColors roughness={0.54} />
          </mesh>
        ),
      )}
      <group position={mobile ? [-5.58, 0, -3.04] : [0, 0, 0]}>
        <group position={[3.56, 0, 0.1]} rotation-y={0.46}>
          <Switch />
        </group>
        <group position={[3.97, 0, -0.23]} rotation-y={-0.37}>
          <Switch />
        </group>
        <group position={[3.25, 0.102, -0.36]} rotation-y={-0.32}>
          <mesh geometry={keys.find((k) => k.label === "Fn")!.geo}>
            <meshStandardMaterial map={map} vertexColors />
          </mesh>
        </group>
        <group position={[3.92, 0.1, 0.3]} rotation-y={0.32}>
          <mesh geometry={keys.find((k) => k.label === "-")!.geo}>
            <meshStandardMaterial map={map} vertexColors />
          </mesh>
        </group>
      </group>
    </group>
  );
}
const codes = [
  "Escape",
  ...Array.from("1234567890", (n) => "Digit" + n),
  "Minus",
  "Equal",
  "Backspace",
  "Tab",
  ...Array.from("QWERTYUIOP", (s) => "Key" + s),
  "BracketLeft",
  "BracketRight",
  "Backslash",
  "CapsLock",
  ...Array.from("ASDFGHJKL", (s) => "Key" + s),
  "Semicolon",
  "Quote",
  "Enter",
  "ShiftLeft",
  ...Array.from("ZXCVBNM", (s) => "Key" + s),
  "Comma",
  "Period",
  "Slash",
  "ShiftRight",
  "ControlLeft",
  "MetaLeft",
  "AltLeft",
  "Space",
  "AltRight",
  "Fn",
  "ContextMenu",
  "ControlRight",
];
export function Desk({ y, mobile }: { y: number; mobile: boolean }) {
  const [active, setActive] = useState(-1);
  const [lit, toggle] = useState(true);
  const lamp = useRef<SpotLight>(null!);
  const { wood, cards, target } = useMemo(() => {
    const target = new Object3D();
    target.position.set(0.9, 0, 2.6);
    return {
      wood: surface(true),
      cards: [directory(), ...contacts.map((_, i) => directory(i))],
      target,
    };
  }, []);
  useFrame(({ invalidate }, dt) => {
    const power = lit ? (mobile ? 10 : 56) : 0;
    if (Math.abs(lamp.current.intensity - power) > 0.01) {
      lamp.current.intensity = MathUtils.damp(
        lamp.current.intensity,
        power,
        18,
        Math.min(dt, 0.04),
      );
      invalidate();
    }
  });
  return (
    <group position-y={y}>
      <mesh position={[0, -0.18, mobile ? 5.4 : 3.54]}>
        <boxGeometry args={[26, 0.36, mobile ? 11.08 : 7.36]} />
        <meshStandardMaterial map={wood} />
      </mesh>
      <group
        position={mobile ? [-0.43, 0, 2.4] : [-2.83, 0, 2.12]}
        rotation-y={0.09}
      >
        <Shadow w={5.59} h={3.9} />
        <Laptop />
      </group>
      <Keyboard mobile={mobile} />
      <group
        position={mobile ? [0.94, 0, 6.21] : [2.68, 0, 2.23]}
        rotation-y={mobile ? -0.08 : -0.13}
      >
        <Shadow w={3.3} h={2.97} paper />
        <RoundedBox position-y={0.009} args={[3.3, 0.018, 2.97]} radius={0.006}>
          <meshStandardMaterial color="#bbb6a8" />
        </RoundedBox>
        <mesh rotation-x={flat} position-y={0.019}>
          <planeGeometry args={[3.3, 2.97]} />
          <meshBasicMaterial
            map={cards[active + 1]}
            color={lit ? "#ffffff" : "#b9bdc2"}
          />
        </mesh>
        {contacts.map(({ url }, i) => (
          <mesh
            key={url}
            rotation-x={flat}
            position={[0, 0.022, (i - 1) * 0.685 + 0.31]}
            onClick={(e) => {
              if (e.delta < 6) window.open(url, "_blank", "noopener");
            }}
            onPointerOver={() => {
              setActive(i);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setActive(-1);
              document.body.style.cursor = "";
            }}
          >
            <planeGeometry args={[3.25, 0.68]} />
            <meshBasicMaterial visible={false} />
          </mesh>
        ))}
      </group>
      <group
        position={[mobile ? 3.03 : 5, 0, 0.68]}
        onClick={(e) => {
          if (e.delta < 6) toggle((v) => !v);
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <Shadow w={1.04} h={1.04} />
        <mesh position={[0, 0.19, 0.35]}>
          <cylinderGeometry args={[0.092, 0.1, 0.036, 24]} />
          <meshStandardMaterial color={lit ? "#b14027" : "#686765"} />
        </mesh>
        <mesh position-y={0.09}>
          <cylinderGeometry args={[0.56, 0.64, 0.18, 40]} />
          <meshStandardMaterial color="#242422" />
        </mesh>
        <mesh position-y={1.31}>
          <cylinderGeometry args={[0.05, 0.05, 2.6]} />
          <meshStandardMaterial color="#494948" />
        </mesh>
        <mesh rotation-z={Math.PI / 2} position={[-0.77, 2.56, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 1.58]} />
          <meshStandardMaterial color="#494948" />
        </mesh>
        <mesh rotation-x={Math.PI / 2} position={[0, 2.56, 0]}>
          <cylinderGeometry args={[0.118, 0.118, 0.18, 32]} />
          <meshStandardMaterial color="#656462" metalness={0.3} />
        </mesh>
        <group position={[-1.54, 2.3, 0]} rotation-x={-0.57} rotation-z={-0.25}>
          <mesh>
            <cylinderGeometry args={[0.29, 0.72, 0.72, 48]} />
            <meshStandardMaterial color="#242424" />
          </mesh>
          <mesh position-y={-0.37}>
            <cylinderGeometry args={[0.71, 0.67, 0.06, 48]} />
            <meshBasicMaterial color={lit ? "#ffe5ac" : "#4e4b46"} />
          </mesh>
          <mesh position-y={-0.405} scale-y={0.12}>
            <sphereGeometry args={[0.64, 40, 16]} />
            <meshBasicMaterial color={lit ? "#fff7dd" : "#aaa8a1"} />
          </mesh>
        </group>
      </group>
      <primitive object={target} />
      <spotLight
        ref={lamp}
        position={[mobile ? 1.49 : 3.46, 2, 0.8]}
        target={target}
        intensity={mobile ? 10 : 56}
        color="#ffdeb0"
        angle={0.96}
        penumbra={0.83}
      />
    </group>
  );
}
