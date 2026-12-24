import { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Canvas } from "@react-three/fiber";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/caveat/latin-600.css";
import "@fontsource/caveat/latin-500.css";
import "@fontsource/caveat/cyrillic-500.css";
import "./style.css";
import { Scene, type Section } from "./Scene";
import { contacts, papers, projects, thoughts } from "./data/boardData";
const sections = ["Board", "Thoughts", "Work", "Desk"];
function Viewer({
  kind,
  index,
  close,
}: {
  kind: Section;
  index: number;
  close: () => void;
}) {
  const el = useRef<HTMLDialogElement>(null),
    swipe = useRef<{ x: number; y: number } | null>(null),
    [i, set] = useState(index),
    items = kind === "projects" ? projects : thoughts,
    item = items[i];
  function move(n: number) {
    set((i) => (i + n + items.length) % items.length);
  }
  useEffect(() => {
    const d = el.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <motion.dialog
      data-lenis-prevent
      aria-label={kind === "projects" ? "Карточки проектов" : "Заметки"}
      className={kind}
      style={{
        backgroundColor:
          kind === "thoughts" ? papers[i % papers.length] : "#f4f3ef",
      }}
      ref={el}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === el.current) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      <article
        onTouchStart={(e) => {
          const touch = e.touches[0];
          swipe.current =
            e.touches.length === 1
              ? { x: touch.clientX, y: touch.clientY }
              : null;
        }}
        onTouchEnd={(e) => {
          if (!swipe.current) return;
          const dx = e.changedTouches[0].clientX - swipe.current.x;
          const dy = e.changedTouches[0].clientY - swipe.current.y;
          swipe.current = null;
          if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.6))
            move(dx < 0 ? 1 : -1);
        }}
      >
        <header>
          {"tag" in item ? (
            `${item.date}  /  #${item.tag}`
          ) : (
            <>
              <strong>{item.status}</strong>
              <span>{item.stack}</span>
            </>
          )}
          <button onClick={close} aria-label="Закрыть">
            ×
          </button>
        </header>
        <motion.div aria-live="polite">
          <motion.section
            key={i}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
          >
            {"name" in item && <h2>{item.name}</h2>}
            <p>{item.text}</p>
            {"name" in item && (
              <a
                href={
                  item.url ||
                  contacts[1].url +
                    "?text=" +
                    encodeURIComponent(
                      `Привет! Расскажешь про ${item.name.replace(/\.$/, "")}?`,
                    )
                }
                target="_blank"
                rel="noopener"
              >
                {item.url ? "Открыть проект" : "Спросить в Telegram"} ↗
              </a>
            )}
          </motion.section>
        </motion.div>
        <footer>
          <button aria-label="Назад" onClick={() => move(-1)}>
            ←
          </button>
          {String(i + 1).padStart(2, "0")} /{" "}
          {String(items.length).padStart(2, "0")}
          <button aria-label="Далее" onClick={() => move(1)}>
            →
          </button>
        </footer>
      </article>
    </motion.dialog>
  );
}
function App() {
  const [img, image] = useState<HTMLImageElement>(),
    [loaded, load] = useState(0),
    [show, loading] = useState(true),
    [active, act] = useState(0),
    [hint, hints] = useState(true),
    [eco, quality] = useState(() => {
      try {
        return localStorage.getItem("board-quality") === "eco";
      } catch {
        return false;
      }
    }),
    [modal, view] = useState<{ kind: Section; index: number }>(),
    [full, fullscreen] = useState(false),
    lenis = useRef<Lenis | null>(null),
    reduced = !!useReducedMotion();
  useEffect(() => {
    const avatar = new Image();
    avatar.src = "./avatarka.png";
    const resources = [
      avatar.decode(),
      document.fonts.load('800 90px "Manrope Variable"'),
      document.fonts.load('400 24px "IBM Plex Mono"'),
      document.fonts.load("500 60px Caveat", "abcабв"),
      document.fonts.load("600 64px Caveat"),
      document.fonts.load("24px Kana", "も"),
    ];
    Promise.all(resources.map((p) => p.then(() => load((n) => n + 14))))
      .then(() => image(avatar))
      .catch(() => load(-1));
    const change = () => fullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  useEffect(() => {
    const l = new Lenis({ autoRaf: true, smoothWheel: !reduced, lerp: 0.115 });
    lenis.current = l;
    let width = innerWidth,
      progress = 0;
    function sync() {
      if (width !== innerWidth) return;
      const p = Math.min(
        1,
        Math.max(
          0,
          scrollY /
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        ),
      );
      act(Math.round(p * 3));
      progress = p;
      hints(scrollY < 8);
      document.documentElement.style.setProperty("--progress", String(p));
    }
    function resize() {
      const previous = progress;
      const rotated = width !== innerWidth;
      width = innerWidth;
      l.resize();
      if (rotated)
        l.scrollTo(l.limit * previous, { immediate: true, force: true });
      sync();
    }
    sync();
    l.on("scroll", sync);
    window.addEventListener("resize", resize);
    return () => {
      l.destroy();
      window.removeEventListener("resize", resize);
    };
  }, [reduced]);
  useEffect(() => {
    if (modal) lenis.current?.stop();
    else lenis.current?.start();
  }, [modal, reduced]);
  useEffect(() => {
    try {
      localStorage.setItem("board-quality", eco ? "eco" : "high");
    } catch {
      /* Private browsing */
    }
  }, [eco]);
  useEffect(() => {
    function jump(e: KeyboardEvent) {
      if (
        modal ||
        show ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.defaultPrevented
      )
        return;
      const anchors: Record<string, number> = {
        Home: 0,
        End: 3,
        PageUp: active - 1,
        PageDown: active + 1,
      };
      if (!(e.key in anchors)) return;
      e.preventDefault();
      go(Math.max(0, Math.min(3, anchors[e.key])));
    }
    window.addEventListener("keydown", jump);
    return () => window.removeEventListener("keydown", jump);
  }, [active, modal, show, reduced]);
  function go(i: number) {
    const l = lenis.current;
    if (l)
      l.scrollTo((l.limit * i) / 3, {
        duration: 0.68 + 0.23 * Math.abs(i - active),
        immediate: reduced,
        easing: (t) => t * t * (3 - 2 * t),
      });
  }
  function open(kind: Section, index: number) {
    view({ kind, index });
  }
  return (
    <MotionConfig reducedMotion="user">
      <main>
        <div className="stage">
          {img && (
            <Canvas
              flat
              frameloop="demand"
              dpr={eco ? 0.85 : [1, 2]}
              camera={{ fov: 40, far: 150 }}
            >
              <Scene
                img={img}
                reduced={reduced}
                open={open}
                ready={() => {
                  load(100);
                  setTimeout(() => loading(false), 155);
                }}
              />
            </Canvas>
          )}
        </div>
        <div className="light" />
        <button className="brand" onClick={() => go(0)}>
          mrshmll<span>.</span>
        </button>
        {document.fullscreenEnabled && (
          <button
            className="full"
            aria-label="Полноэкранный режим"
            aria-pressed={full}
            onClick={() =>
              full
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen()
            }
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="none"
            >
              <path
                d={
                  full
                    ? "M8 2v6H2m20 0h-6V2M2 16h6v6m8 0v-6h6"
                    : "M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"
                }
              />
            </svg>
          </button>
        )}
        <nav aria-label="Разделы">
          {sections.map((s, i) => (
            <button
              key={s}
              aria-label={`0${i + 1} / ${s}`}
              onClick={() => go(i)}
              aria-current={active === i ? "step" : undefined}
            >
              <span>
                0{i + 1} / {s}
              </span>
              <b />
            </button>
          ))}
        </nav>
        {active === 1 || active === 2 ? (
          <button
            className="reader"
            onClick={() => open(active === 1 ? "thoughts" : "projects", 0)}
          >
            {active === 1 ? "Read notes" : "View projects"} ↗
          </button>
        ) : null}
        <AnimatePresence>
          {hint && (
            <motion.button
              exit={{ opacity: 0 }}
              className="hint"
              onClick={() => go(1)}
            >
              <svg
                width="18"
                height="26"
                viewBox="0 0 18 26"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="1" y="1" width="16" height="24" rx="8" />
                <path d="M9 6v5" />
              </svg>
              Scroll to explore
            </motion.button>
          )}
          {active === 3 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="links"
            >
              {contacts.map((c) => (
                <a key={c.name} href={c.url} target="_blank" rel="noopener">
                  {c.name} ↗
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <button
          className="quality"
          aria-label="Качество графики"
          aria-pressed={!eco}
          onClick={() => quality(!eco)}
        >
          <svg width="18" height="16" strokeWidth="3" stroke="currentColor">
            <path d="M3 15V10M9 15V6" />
            <path opacity={eco ? 0.3 : 1} d="M15 15V1" />
          </svg>
          <span className={eco ? "dim" : ""}>High</span>
          <span className="dim">/</span>
          <span className={!eco ? "dim" : ""}>Eco</span>
        </button>
        <AnimatePresence>
          {modal && <Viewer {...modal} close={() => view(undefined)} />}
          {show && (
            <motion.div
              className="loader"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.32 }}
            >
              {loaded < 0
                ? "Не удалось загрузить ресурсы"
                : String(loaded).padStart(2, "0") + "%"}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
