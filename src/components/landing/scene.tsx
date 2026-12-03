"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export type Hotspot = { label: string; x: number; y: number; colour: string; href?: string };
export type FlowPath = { colour: string; points: [number, number][] };

/**
 * A 3D render that floats and tilts towards the pointer, with lights travelling along its glowing paths
 * (points in % of the image) and glass labels pinned to places in the scene.
 */
export function FloatingScene({
  src, alt, width, height, hotspots = [], flows = [], priority, className, sizes,
}: {
  src: string; alt: string; width: number; height: number; hotspots?: Hotspot[]; flows?: FlowPath[]; priority?: boolean; className?: string; sizes?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  // Tilt towards the pointer.
  useEffect(() => {
    const el = wrap.current;
    // Phones and tablets have no pointer to follow: no tilt loop at all.
    if (!el || reduced() || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      // Only lean while the pointer is near; -1 to 1 at most.
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2, ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      const near = Math.abs(nx) < 1.6 && Math.abs(ny) < 1.6;
      tx = near ? Math.max(-1, Math.min(1, nx)) : 0;
      ty = near ? Math.max(-1, Math.min(1, ny)) : 0;
      wake();
    };
    const leave = () => { tx = 0; ty = 0; wake(); };
    // Eases towards the pointer and stops once it has settled.
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--tx", x.toFixed(3));
      el.style.setProperty("--ty", y.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); };
  }, []);

  // Lights travelling along the scene's paths.
  useEffect(() => {
    const c = canvas.current;
    if (!c || !flows.length) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0, raf = 0, visible = true;
    // Size from the scene around the canvas (never from the canvas itself, which would feed back).
    const host = c.parentElement!;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.min(host.clientWidth, 2000); h = Math.min(host.clientHeight, 2000);
      c.style.width = `${w}px`; c.style.height = `${h}px`;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    };
    // Round the corners (Chaikin), keeping the ends, so lights glide around bends instead of snapping.
    const smooth = (pts: [number, number][]) => {
      let a = pts;
      for (let it = 0; it < 3; it++) {
        if (a.length < 3) break;
        const out: [number, number][] = [a[0]];
        for (let i = 0; i < a.length - 1; i++) {
          const [x0, y0] = a[i], [x1, y1] = a[i + 1];
          if (i > 0) out.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25]);
          if (i < a.length - 2) out.push([x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75]);
        }
        out.push(a[a.length - 1]);
        a = out;
      }
      return a;
    };
    const paths = flows.map((f) => ({ colour: f.colour, pts: smooth(f.points) }));
    // Pixel geometry for the current size: points, segment lengths and total length.
    type Geo = { colour: string; xy: [number, number][]; segs: number[]; len: number };
    let geo: Geo[] = [];
    const build = () => {
      geo = paths.map((p) => {
        const xy = p.pts.map(([x, y]) => [x / 100 * w, y / 100 * h] as [number, number]);
        const segs = xy.slice(1).map((q, i) => Math.hypot(q[0] - xy[i][0], q[1] - xy[i][1]));
        return { colour: p.colour, xy, segs, len: segs.reduce((a, b) => a + b, 0) };
      });
    };
    const at = (g: Geo, d: number): [number, number] => {
      d = Math.max(0, Math.min(g.len, d));
      for (let i = 0; i < g.segs.length; i++) {
        if (d <= g.segs[i] || i === g.segs.length - 1) {
          const k = g.segs[i] ? Math.min(1, d / g.segs[i]) : 0, a = g.xy[i], b = g.xy[i + 1];
          return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
        }
        d -= g.segs[i];
      }
      return g.xy[g.xy.length - 1];
    };
    const ease = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const sec = time / 1000;
      const speed = Math.max(40, w * 0.07); // px per second, the same on every path
      const breathe = 0.1 + 0.05 * Math.sin(sec * 1.2);
      geo.forEach((g, gi) => {
        if (g.len < 4) return;
        // The line itself glows softly, so the light always sits on a visible thread.
        ctx.globalAlpha = breathe;
        ctx.strokeStyle = g.colour;
        ctx.lineWidth = 3;
        ctx.beginPath();
        g.xy.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
        // Pulses flow along the thread at an even pace, fading in at the start and out at the end.
        const tail = Math.min(g.len * 0.45, Math.max(36, w * 0.1));
        const run = g.len + tail;
        const count = Math.max(1, Math.round(run / Math.max(160, w * 0.42)));
        for (let k = 0; k < count; k++) {
          const head = ((sec * speed + (k / count) * run + gi * 97) % run);
          const fade = ease(head / (tail * 0.8)) * ease((run - head) / (tail * 0.8));
          if (fade <= 0.01) continue;
          const N = 18;
          for (let s2 = 0; s2 < N; s2++) {
            const d0 = head - (s2 / N) * tail, d1 = head - ((s2 + 1) / N) * tail;
            if (d1 > g.len || d0 < 0) continue;
            const [x0, y0] = at(g, d0), [x1, y1] = at(g, d1);
            const f = 1 - s2 / N;
            ctx.globalAlpha = fade * f * f * 0.85;
            ctx.lineWidth = 0.6 + 2 * f;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.stroke();
          }
          if (head <= g.len) {
            const [hx, hy] = at(g, head);
            const r = 5;
            const grd = ctx.createRadialGradient(hx, hy, 0, hx, hy, r);
            grd.addColorStop(0, "rgba(225,255,246,0.9)");
            grd.addColorStop(1, "rgba(41,190,156,0)");
            ctx.globalAlpha = fade * 0.7;
            ctx.fillStyle = grd;
            ctx.beginPath();
            ctx.arc(hx, hy, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      if (visible && !reduced()) raf = requestAnimationFrame(draw);
    };
    size();
    if (!reduced()) raf = requestAnimationFrame(draw);
    const ro = new ResizeObserver(size);
    ro.observe(host);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible && !reduced()) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    });
    io.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [flows]);

  return (
    <div ref={wrap} className={`lp-scene w-full min-w-0 ${className ?? ""}`}>
      <div className="lp-scene-inner relative">
        <Image src={src} alt={alt} width={width} height={height} priority={priority} quality={90} sizes={sizes ?? "(min-width: 900px) 60vw, 100vw"} className="h-auto w-full select-none" draggable={false} />
        {flows.length ? <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute top-0 left-0" /> : null}
        {hotspots.map((h, i) => {
          const body = (
            <>
              <span className="lp-hot-dot" style={{ background: h.colour, boxShadow: `0 0 0 4px color-mix(in srgb, ${h.colour} 30%, transparent), 0 0 18px ${h.colour}` }} />
              <span className="lp-hot-label">{h.label}</span>
            </>
          );
          const style = { left: `${h.x}%`, top: `${h.y}%`, "--i": i } as React.CSSProperties;
          return h.href ? (
            <a key={h.label} href={h.href} className="lp-hot" style={style}>{body}</a>
          ) : (
            <span key={h.label} className="lp-hot" style={style}>{body}</span>
          );
        })}
      </div>
    </div>
  );
}

export type JourneyStep = { key: string; tab: string; kicker: string; title: string; body: string; cta?: { label: string; href: string }; colour: string; tint: string; cam: { x: number; y: number; s: number }; label: { x: number; y: number } };

/**
 * A pinned scroll story: the section holds still while scrolling moves a camera across one wide scene,
 * step by step, with tabs and a step card beside it.
 */
export function Journey({ src, width, height, steps, eyebrow, title }: { src: string; width: number; height: number; steps: JourneyStep[]; eyebrow: string; title: string }) {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const bar = useRef<HTMLDivElement>(null);

  // Which step the section is on (or heading to). Read by the input handlers without re-binding them.
  const stepRef = useRef(0);

  // Scroll to a step's resting point; one step per gesture is enforced below.
  const scrollToStep = (i: number) => {
    const el = section.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const y = el.getBoundingClientRect().top + window.scrollY + total * ((i + 0.5) / steps.length);
    stepRef.current = i;
    const lenis = window.__vwLenis;
    if (lenis) lenis.scrollTo(y, { duration: reduced() ? 0 : 0.95, force: true });
    else window.scrollTo({ top: y, behavior: reduced() ? "auto" : "smooth" });
  };

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const n = steps.length;
    let raf = 0;
    let busy = false; // a step move is running; further input is swallowed until it settles
    let busyFrom = 0;
    let lastInput = 0; // last wheel/touch/key event inside the section (to sit out trackpad momentum)
    let lastUser = 0; // last wheel/touch/key anywhere (so link jumps across the section are left alone)
    let prevTop = el.getBoundingClientRect().top;
    let releaseT: ReturnType<typeof setTimeout> | undefined;
    let lastAbs = 0; // size of the previous wheel delta: trackpad momentum shrinks, a mouse wheel's notches don't

    const total = () => el.offsetHeight - window.innerHeight;
    const pinned = () => { const t = el.getBoundingClientRect().top; return t <= 1 && t >= -total() - 1; };

    const release = () => {
      const now = performance.now();
      if (now - busyFrom > 900 && now - lastInput > 180) busy = false;
      else releaseT = setTimeout(release, 60);
    };
    const step = (to: number) => {
      busy = true;
      busyFrom = performance.now();
      scrollToStep(Math.max(0, Math.min(n - 1, to)));
      clearTimeout(releaseT);
      releaseT = setTimeout(release, 60);
    };
    // True when this gesture belongs to the section: pinned, and not leaving past the first or last step.
    const ours = (dir: number) => pinned() && !(dir < 0 && stepRef.current === 0) && !(dir > 0 && stepRef.current === n - 1);
    const handle = (dir: number) => {
      lastInput = performance.now();
      if (!busy) step(stepRef.current + dir);
    };

    const onWheel = (e: WheelEvent) => {
      lastUser = performance.now();
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const dir = Math.sign(e.deltaY);
      if (!dir) return;
      const abs = Math.abs(e.deltaY);
      const fading = abs < lastAbs * 0.95;
      lastAbs = abs;
      // Still scrolling once the camera has settled (a steady wheel or a fresh swipe, not momentum dying out): take the next step.
      if (busy && !fading && performance.now() - busyFrom > 1100) busy = false;
      if (busy && pinned()) { e.preventDefault(); e.stopImmediatePropagation(); lastInput = performance.now(); return; }
      if (!ours(dir)) return;
      e.preventDefault();
      e.stopImmediatePropagation(); // keep the smooth scroller from moving the page as well
      handle(dir);
    };

    let touchY = 0;
    let touchOurs = false;
    const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0].clientY; touchOurs = false; lastUser = performance.now(); };
    const onTouchMove = (e: TouchEvent) => {
      lastUser = performance.now();
      const dy = touchY - e.touches[0].clientY;
      if (!touchOurs && Math.abs(dy) < 6) return;
      if (touchOurs || busy && pinned() || ours(Math.sign(dy))) {
        touchOurs = true;
        if (e.cancelable) e.preventDefault();
      }
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!touchOurs) return;
      const dy = touchY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 30) handle(Math.sign(dy));
    };

    const onKey = (e: KeyboardEvent) => {
      const down = ["ArrowDown", "PageDown", " "].includes(e.key) && !e.shiftKey;
      const up = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (!down && !up) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      lastUser = performance.now();
      const dir = down ? 1 : -1;
      if (!ours(dir) && !(busy && pinned())) return;
      e.preventDefault();
      handle(dir);
    };

    const update = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total())));
      const idx = Math.min(n - 1, Math.floor(p * n * 0.999));
      setActive(idx);
      if (!busy) stepRef.current = idx;
      if (bar.current) bar.current.style.width = `${Math.round(((p * n) % 1) * 100)}%`;
      // A fast scroll that runs into the section stops at the first room (from above) or the last (from below).
      const user = performance.now() - lastUser < 400;
      if (user && !busy) {
        if (prevTop > 0 && r.top <= 0) step(0);
        else if (prevTop < -total() && r.top >= -total()) step(n - 1);
      }
      prevTop = r.top;
    };
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
      clearTimeout(releaseT);
    };
    // scrollToStep only reads refs and the step count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps.length]);

  const go = (i: number) => scrollToStep(i);

  const s = steps[active];

  return (
    <section ref={section} className="lp-journey relative" style={{ "--n": steps.length } as React.CSSProperties} aria-label={title}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-[1240px] items-center gap-4 px-5 pt-20 desk:gap-6 desk:pt-16 desk:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] desk:gap-12 desk:px-8">
          <div className="relative aspect-[16/11] overflow-hidden rounded-[22px] desk:rounded-[28px] border border-white/10 bg-[#100b22] shadow-[0_40px_100px_-40px_rgb(0_0_0/0.9)] desk:aspect-[5/4]">
            {/* The scene fills the frame's width; the camera moves the chosen point (image %) to the centre and zooms. */}
            <div
              className="lp-cam absolute top-1/2 left-1/2 w-full"
              style={{ aspectRatio: `${width} / ${height}`, transform: `translate(-50%, -50%) scale(${s.cam.s}) translate(${50 - s.cam.x}%, ${50 - s.cam.y}%)` }}
            >
              <Image src={src} alt="" fill quality={90} sizes="(min-width: 900px) 1900px, 260vw" className="object-cover" />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(5_13_14/0.75))]" />
            <span key={s.key} className="lp-pop-label absolute font-mono text-[12px] font-bold tracking-[.18em] uppercase" style={{ left: `${s.label.x}%`, top: `${s.label.y}%`, color: s.tint, borderColor: `color-mix(in srgb, ${s.colour} 60%, transparent)` }}>
              {s.tab}
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <p className="lp-eyebrow hidden desk:block">{eyebrow}</p>
            <h2 className="hidden font-display text-[28px] leading-[1.08] font-semibold desk:block desk:text-[40px]">{title}</h2>
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Steps">
              {steps.map((st, i) => (
                <button
                  key={st.key}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  onClick={() => go(i)}
                  className="h-8 cursor-pointer rounded-full border px-3 font-mono text-[11.5px] font-bold transition-colors"
                  style={i === active ? { background: st.colour, borderColor: st.colour, color: "#071112" } : { borderColor: "rgb(255 255 255 / 0.12)", color: "rgb(220 241 221 / 0.6)" }}
                >
                  0{i + 1} {st.tab}
                </button>
              ))}
            </div>
            <div key={s.key} className="lp-step lp-glass rounded-[22px] p-5 desk:p-6" role="tabpanel">
              <span className="font-mono text-[11px] font-bold tracking-[.16em] uppercase" style={{ color: s.tint }}>Step 0{active + 1} of 0{steps.length} · {s.kicker}</span>
              <h3 className="mt-2 font-display text-[24px] leading-tight font-semibold desk:text-[36px]">{s.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--lp-fg)]">{s.body}</p>
              {s.cta ? (
                <a href={s.cta.href} className="group mt-4 inline-flex items-center gap-2 text-[14px] font-bold" style={{ color: s.tint }}>
                  {s.cta.label} <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                </a>
              ) : null}
              <div className="mt-5 h-[3px] overflow-hidden rounded-full bg-white/10">
                <div ref={bar} className="h-full rounded-full transition-[width] duration-150" style={{ background: s.colour }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
