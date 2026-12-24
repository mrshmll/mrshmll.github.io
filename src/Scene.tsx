import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Group,
  MeshBasicMaterial,
  CatmullRomCurve3,
  MathUtils,
  PlaneGeometry,
  QuadraticBezierCurve3,
  Vector3,
  type Texture,
} from "three";
import * as print from "./print";
import { projects, thoughts } from "./data/boardData";
import { Desk } from "./Desk";
export type Section = "thoughts" | "projects";
type XY = [number, number];
function Sheet({
  map,
  w,
  h,
  x = 0,
  y = 0,
  z = 0.01,
  a = 0,
  opacity = 1,
}: {
  map: Texture;
  w: number;
  h: number;
  x?: number;
  y?: number;
  z?: number;
  a?: number;
  opacity?: number;
}) {
  return (
    <mesh position={[x, y, z]} rotation-z={a}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial
        map={map}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
}
const shade = print.shadow(),
  tape = print.tape();
function Pin({
  x = 0,
  y = 0,
  red = false,
}: {
  x?: number;
  y?: number;
  red?: boolean;
}) {
  return (
    <group position={[x, y, 0.04]}>
      <mesh position={[0.044, -0.066, 0.001]} scale={[1, 1.3, 1]}>
        <circleGeometry args={[0.123, 24]} />
        <meshBasicMaterial transparent opacity={0.38} color="black" />
      </mesh>
      <mesh position-z={0.07} scale-z={0.67}>
        <sphereGeometry args={[0.113, 32, 20]} />
        <meshPhongMaterial
          color={red ? "#b11b10" : "#86827a"}
          specular="#fff9e9"
          shininess={22}
        />
      </mesh>
      <mesh position-z={0.138}>
        <circleGeometry args={[0.082, 32]} />
        <meshPhongMaterial color={red ? "#dd3625" : "#dedbd3"} />
      </mesh>
    </group>
  );
}
function Clip({ y }: { y: number }) {
  const wire = useMemo(
    () =>
      new CatmullRomCurve3(
        [
          [-0.09, -0.18],
          [-0.09, 0.04],
          [-0.065, 0.105],
          [0, 0.126],
          [0.07, 0.1],
          [0.09, 0.04],
          [0.09, -0.34],
          [0.06, -0.4],
          [0, -0.415],
          [-0.05, -0.38],
          [-0.052, -0.28],
          [-0.05, -0.04],
          [-0.018, -0.003],
          [0.034, -0.025],
          [0.04, -0.23],
        ].map(([x, y]) => new Vector3(x, y, 0)),
      ),
    [],
  );
  return (
    <group position={[0, y, 0.045]} rotation-z={-0.14}>
      {[0, 1].map((i) => (
        <mesh key={i} position={[i * 0.014, -i * 0.017, -i * 0.024]}>
          <tubeGeometry args={[wire, 72, 0.015, 8, false]} />
          {i ? (
            <meshBasicMaterial transparent opacity={0.32} color="#181410" />
          ) : (
            <meshPhongMaterial
              color="#a6a39d"
              specular="#ffffff"
              shininess={15}
            />
          )}
        </mesh>
      ))}
    </group>
  );
}
function Thread({ from, to, sag = 0.27 }: { from: XY; to: XY; sag?: number }) {
  const curve = useMemo(
    () =>
      new QuadraticBezierCurve3(
        new Vector3(...from, 0.037),
        new Vector3((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - sag, 0.023),
        new Vector3(...to, 0.037),
      ),
    [...from, ...to, sag],
  );
  return (
    <group>
      {[0, 1].map((k) => (
        <mesh key={k} position={[0, -k * 0.042, -k * 0.02]}>
          <tubeGeometry args={[curve, 28, 0.014, 6, false]} />
          <meshBasicMaterial color={k ? "#161413" : "#bb3625"} />
        </mesh>
      ))}
    </group>
  );
}
function Paper({
  x,
  y,
  w,
  h,
  a,
  map,
  open,
  children,
  curl = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  a: number;
  map: Texture;
  open?: () => void;
  children?: ReactNode;
  curl?: boolean;
}) {
  const outline = useRef<MeshBasicMaterial>(null),
    hover = useRef(false),
    invalidate = useThree((s) => s.invalidate);
  const shape = useMemo(() => {
    const g = new PlaneGeometry(w, h, 24, 24),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / w + 0.5,
        v = 0.5 - p.getY(i) / h;
      p.setZ(i, (curl ? 0.1 : 0.025) * v ** 4 * u ** 4);
    }
    g.computeVertexNormals();
    return g;
  }, [w, h, curl]);
  useEffect(() => () => shape.dispose(), [shape]);
  useFrame((_, dt) => {
    const material = outline.current;
    if (!material) return;
    const target = hover.current ? 0.46 : 0;
    if (material.opacity === target) return;
    material.opacity = MathUtils.damp(
      material.opacity,
      target,
      23,
      Math.min(dt, 0.04),
    );
    if (Math.abs(material.opacity - target) < 0.002) material.opacity = target;
    else invalidate();
  });
  function over(on: boolean) {
    if (!open) return;
    hover.current = on;
    document.body.style.cursor = on ? "pointer" : "";
    invalidate();
  }
  return (
    <group position={[x, y, 0]} rotation-z={a}>
      <Sheet
        map={shade}
        w={(w * 512) / 416}
        h={((curl ? h * 0.985 : h) * 512) / 416}
        x={0.011}
        y={curl ? -0.035 : -0.014}
        z={0.052}
      />
      <group position-z={0.07}>
        {open && (
          <mesh
            geometry={shape}
            scale={[1 + 0.034 / w, 1 + 0.034 / h, 1]}
            position-z={-0.005}
          >
            <meshBasicMaterial
              ref={outline}
              transparent
              opacity={0}
              depthWrite={false}
              map={map}
            />
          </mesh>
        )}
        <mesh
          geometry={shape}
          onPointerOver={(e) => {
            if (e.pointerType !== "touch") over(true);
          }}
          onPointerOut={() => over(false)}
          onClick={(e) => {
            if (open && e.delta < 6) {
              over(false);
              open();
            }
          }}
        >
          <meshLambertMaterial map={map} alphaTest={0.5} />
        </mesh>
        {children}
      </group>
    </group>
  );
}
function Identity({ img, mobile }: { img: HTMLImageElement; mobile: boolean }) {
  const maps = useMemo(
    () => ({
      avatar: print.photo(img),
      card: print.texture(print.profile()),
      clock: print.clock(),
      arrow: print.sketch("arrow"),
      smile: print.sketch("smile"),
      plan: print.sketch("plan"),
    }),
    [img],
  );
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const id = setInterval(() => {
      maps.clock.update();
      invalidate();
    }, 1000);
    return () => clearInterval(id);
  }, [maps, invalidate]);
  return (
    <>
      <Thread from={[-10, -2.8]} to={[-5.48, 2.1]} />
      <Thread from={[-5.48, 2.1]} to={mobile ? [0, 3.98] : [-2.8, 2.48]} />
      <Pin x={-5.48} y={2.1} red />
      <Thread from={mobile ? [0, -0.8] : [2.34, 1.6]} to={[5.6, -2.52]} />
      <Thread from={[5.6, -2.52]} to={[9, -1.8]} />
      {!mobile && <Thread from={[5.6, -2.52]} to={[5.97, -4.76]} />}
      <Pin x={5.6} y={-2.52} red />
      <Paper map={maps.plan} w={3.86} h={2.7} x={-8.17} y={-2.25} a={0.21}>
        <Sheet
          map={tape}
          w={1.44}
          h={0.38}
          x={0.75}
          y={1.33}
          a={-0.07}
          opacity={0.77}
        />
      </Paper>
      <Paper
        map={maps.smile}
        w={2.98}
        h={2.09}
        x={7.94}
        y={3.23}
        a={-0.21}
        curl
      >
        <Pin x={-0.54} y={0.87} />
      </Paper>
      {!mobile && (
        <Sheet
          map={maps.arrow}
          x={-5.94}
          y={0.43}
          w={1.93}
          h={1.35}
          z={0.064}
          a={0.11}
        />
      )}
      <Paper
        map={maps.avatar}
        w={4.12}
        h={5.03}
        x={mobile ? -0.04 : -2.69}
        y={mobile ? 2.24 : 0.13}
        a={0.108}
      >
        <Sheet
          map={tape}
          x={-1.6}
          y={2.13}
          w={1.92}
          h={0.51}
          z={0.023}
          a={0.585}
          opacity={0.82}
        />
        <Pin y={2.38} />
      </Paper>
      <Paper
        map={maps.card}
        w={5.24}
        h={3.58}
        x={mobile ? 0 : 2.46}
        y={mobile ? -2.72 : -0.08}
        a={-0.048}
      >
        <Pin y={1.62} red />
        <Sheet
          map={maps.clock.t}
          x={1.045}
          y={-1.35}
          z={0.036}
          w={1.746}
          h={0.358}
        />
      </Paper>
    </>
  );
}
function Collection({
  kind,
  cx,
  cy,
  cols,
  open,
}: {
  kind: Section;
  cx: number;
  cy: number;
  cols: number;
  open: (s: Section, i: number) => void;
}) {
  const notes = kind === "thoughts",
    items = notes ? thoughts : projects;
  const portrait = cols === 2;
  const height = portrait ? (notes ? 3.51 : 3.24) : notes ? 2.82 : 2.38;
  const pin = height / 2 - 0.17;
  const maps = useMemo(
    () =>
      items.map((_, i) =>
        notes ? print.note(i, portrait) : print.dossier(i, portrait),
      ),
    [items, notes, portrait],
  );
  useEffect(() => () => maps.forEach((map) => map.dispose()), [maps]);
  const positions = maps.map((_, i): XY => [
    cx + ((i % cols) - (cols - 1) / 2) * (notes ? 3.77 : 3.98),
    cy +
      ((Math.ceil(items.length / cols) - 1) / 2 - Math.floor(i / cols)) *
        rowSpacing(notes, portrait) +
      (notes ? (portrait ? 0.08 : 0.17) * Math.sin(i * 4) : 0),
  ]);
  return (
    <>
      {maps.map((map, i) => {
        const [x, y] = positions[i];
        const next = positions[i + 1];
        return (
          <group key={i}>
            {notes && next && (
              <Thread
                from={[x, y + pin]}
                to={[next[0], next[1] + pin]}
                sag={i % cols === cols - 1 ? 0.14 : 1.04}
              />
            )}
            <Paper
              x={x}
              y={y}
              w={notes ? 3.27 : 3.59}
              h={height}
              a={
                (portrait ? 0.052 : notes ? 0.104 : 0.043) *
                Math.cos(i * 4 + 0.4)
              }
              map={map}
              curl={notes}
              open={() => open(kind, i)}
            >
              {!notes && i % 3 === 1 ? (
                <Clip y={height / 2} />
              ) : (
                <Pin y={pin} red={i % 3 === 0} />
              )}
              {notes && !portrait && i % 3 === 1 && (
                <Sheet
                  map={tape}
                  x={1.32}
                  y={1.16}
                  w={1.2}
                  h={0.34}
                  z={0.025}
                  a={-0.67}
                  opacity={0.76}
                />
              )}
            </Paper>
          </group>
        );
      })}
    </>
  );
}
function rowSpacing(notes: boolean, portrait: boolean) {
  return portrait ? (notes ? 4.04 : 3.82) : notes ? 3.53 : 3.1;
}
export function Scene({
  img,
  open,
  ready,
  reduced,
}: {
  img: HTMLImageElement;
  open: (s: Section, i: number) => void;
  ready: () => void;
  reduced: boolean;
}) {
  const { width, height } = useThree((s) => s.size),
    aspect = width / height,
    mobile = aspect < 0.94,
    cols = mobile ? 2 : 3;
  const nh = Math.ceil(thoughts.length / cols) * rowSpacing(true, mobile),
    ph = Math.ceil(projects.length / cols) * rowSpacing(false, mobile);
  const identitySpan = Math.max(
    mobile ? 12.9 : 9.12,
    (mobile ? 6.14 : 14.38) / aspect,
  );
  const notesSpan = Math.max(
    nh + (mobile ? 3 : 2.26),
    (mobile ? 8.06 : 15.5) / aspect,
  );
  const workSpan = Math.max(
    ph + (mobile ? 3 : 1.85),
    (mobile ? 8.5 : 16) / aspect,
  );
  // Keep the neighbouring papers outside the portrait viewport at each stop.
  const ny = mobile
      ? -Math.max(identitySpan / 2 + nh / 2, notesSpan / 2 + 5.25)
      : -4.08 - nh / 2,
    py =
      ny -
      nh / 2 -
      (mobile ? Math.max(notesSpan - nh, workSpan - ph) / 2 + 0.45 : 1.85) -
      ph / 2,
    desk = py - (mobile ? workSpan / 2 + 3.1 : ph / 2 + 3.1),
    top = mobile ? identitySpan / 2 + 1 : 5.48,
    bottom = desk + 1.32;
  const board = useMemo(() => print.surface(), []),
    pos = useRef([0, 0]),
    deskGroup = useRef<Group>(null!),
    done = useRef(false),
    invalidate = useThree((s) => s.invalidate),
    events = useThree((s) => s.events);
  useEffect(() => {
    let timer: number;
    function scroll() {
      invalidate();
      window.clearTimeout(timer);
      timer = window.setTimeout(() => events.update?.(), 100);
    }
    window.addEventListener("scroll", scroll);
    window.addEventListener("pointermove", invalidateScene);
    function invalidateScene() {
      invalidate();
    }
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointermove", invalidateScene);
    };
  }, [invalidate, events]);
  useFrame(({ camera, pointer }, dt) => {
    const p = MathUtils.clamp(
        (3 * scrollY) /
          Math.max(1, document.documentElement.scrollHeight - innerHeight),
        0,
        3,
      ),
      i = Math.min(2, Math.floor(p)),
      t = MathUtils.lerp(p - i, MathUtils.smoothstep(p - i, 0, 1), 0.76),
      mix = (...n: number[]) => MathUtils.lerp(n[i], n[i + 1], t);
    const x = mix(0, mobile ? 0.8 : 2.2, -0.25, 0),
      y = mix(0, ny, py, desk + 0.24),
      z = mix(0, 0, 0, mobile ? 5.7 : 3.47),
      angle = mix(0, 0, 0, mobile ? 1.19 : 0.92);
    const span = mix(
      identitySpan,
      notesSpan,
      workSpan,
      mobile ? Math.max(14.35, 6.65 / aspect) : Math.max(7.4, 13.4 / aspect),
    );
    const d = span / (2 * Math.tan(Math.PI / 9));
    const targetX = mobile || reduced ? 0 : pointer.x * 0.48,
      targetY = mobile || reduced ? 0 : pointer.y * 0.32;
    const v = pos.current;
    v[0] = MathUtils.damp(v[0], targetX, 6, dt);
    v[1] = MathUtils.damp(v[1], targetY, 6, dt);
    if (Math.abs(targetX - v[0]) + Math.abs(targetY - v[1]) > 0.001)
      invalidate();
    deskGroup.current.visible = p > 1.65;
    camera.position.set(
      x + v[0],
      y + Math.sin(angle) * d + v[1],
      z + Math.cos(angle) * d,
    );
    camera.lookAt(x + v[0] * 0.1, y + v[1] * 0.1, z);
    if (!done.current) {
      done.current = true;
      requestAnimationFrame(ready);
    }
  });
  return (
    <>
      <color attach="background" args={["#0e0e10"]} />
      <ambientLight intensity={1.64} />
      <directionalLight
        position={[-4, 7, 6]}
        intensity={2.34}
        color="#fff9f1"
      />
      <mesh position={[0, -7, -0.29]}>
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial color="#151516" />
      </mesh>
      <mesh position={[0, (top + bottom) / 2, 0]}>
        <planeGeometry args={[32, top - bottom]} />
        <meshBasicMaterial map={board} />
      </mesh>
      {[top, bottom].map((y) => (
        <group key={y} position-y={y}>
          {["#151515", "#676663", "#373634", "#969591", "#1f1f1e"].map(
            (col, i) => (
              <mesh key={col} position={[0, i * 0.04 - 0.08, 0.03]}>
                <boxGeometry args={[32, 0.041, 0.14]} />
                <meshBasicMaterial color={col} />
              </mesh>
            ),
          )}
        </group>
      ))}
      <Identity img={img} mobile={mobile} />
      <Collection
        kind="thoughts"
        cx={mobile ? 0.8 : 2.2}
        cy={ny}
        cols={cols}
        open={open}
      />
      <Collection kind="projects" cx={-0.25} cy={py} cols={cols} open={open} />
      <group ref={deskGroup}>
        <Desk y={desk} mobile={mobile} />
      </group>
    </>
  );
}
