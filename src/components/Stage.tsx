import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { core, pulseCore } from "../lib/core";
import { goto } from "../lib/smooth";
import { pointer, reduced, isMobile } from "../lib/bus";

type N = { id: string; label: string; sub: string; x: number; y: number; kind: "project" | "stack"; n?: string; depth: number };
const nodes: N[] = [
  { id: "do", label: "DO", sub: "AI that acts", x: 21, y: 17, kind: "project", n: "01", depth: 10 },
  { id: "fin", label: "FinPulse X", sub: "Spend, explained", x: 20, y: 40, kind: "project", n: "02", depth: 14 },
  { id: "steadynest", label: "SteadyNest", sub: "Find a home", x: 22, y: 63, kind: "project", n: "03", depth: 8 },
  { id: "react", label: "React", sub: "", x: 78, y: 18, kind: "stack", depth: 3 },
  { id: "ts", label: "TypeScript", sub: "", x: 85, y: 35, kind: "stack", depth: 3 },
  { id: "py", label: "Python", sub: "", x: 84, y: 53, kind: "stack", depth: 3 },
];
const rows = [
  { k: "DO", v: "Approve paying the electricity bill.", s: "needs you" },
  { k: "FinPulse X", v: "One number first, then the shape behind it.", s: "sample" },
  { k: "SteadyNest", v: "Rental discovery and listings.", s: "local prototype" },
];

const bez = (p: number[], t: number) => { const u = 1 - t; return [u*u*u*p[0] + 3*u*u*t*p[2] + 3*u*t*t*p[4] + t*t*t*p[6], u*u*u*p[1] + 3*u*u*t*p[3] + 3*u*t*t*p[5] + t*t*t*p[7]]; };

/** Data-flow around the 3D core: projects + stack plug into the sphere, a working system flows out. */
export function Stage({ children }: { children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [selected, setSelected] = useState('do');
  const [hot, setHot] = useState<string | null>(null);
  const hotRef = useRef<string | null>(null);
  hotRef.current = hot || selected;
  const output = rows[selected === 'do' ? 0 : selected === 'fin' ? 1 : 2];

  useEffect(() => {
    const el = wrap.current!, s = svg.current!;
    const chips = [...el.querySelectorAll<HTMLElement>("[data-node]")];
    const out = el.querySelector<HTMLElement>("[data-out]");
    const paths = new Map<string, SVGPathElement>(); const flow = new Map<string, SVGPathElement>();
    const dots = new Map<string, SVGCircleElement[]>();
    s.querySelectorAll<SVGPathElement>("[data-base]").forEach((p) => paths.set(p.dataset.base!, p));
    s.querySelectorAll<SVGPathElement>("[data-flow]").forEach((p) => flow.set(p.dataset.flow!, p));
    s.querySelectorAll<SVGCircleElement>("[data-dot]").forEach((c) => { const k = c.dataset.dot!; dots.set(k, [...(dots.get(k) || []), c]); });
    let W = 1, H = 1; let anchors: Record<string, { x: number; y: number }> = {};
    const measure = () => {
      const r = el.getBoundingClientRect(); W = r.width; H = r.height;
      s.setAttribute("viewBox", `0 0 ${W} ${H}`);
      anchors = {};
      chips.forEach((c) => { const cr = c.getBoundingClientRect(); anchors[c.dataset.node!] = { x: cr.left - r.left + cr.width / 2 - (Number(c.dataset.dx) || 0), y: cr.top - r.top + cr.height / 2 - (Number(c.dataset.dy) || 0) }; });
      if (out) { const cr = out.getBoundingClientRect(); anchors.out = { x: cr.left - r.left + cr.width * 0.5, y: cr.top - r.top + 10 }; }
    };
    const ro = new ResizeObserver(measure); ro.observe(el); if (out) ro.observe(out); chips.forEach(chip => ro.observe(chip)); measure();
    let visible = true; const io = new IntersectionObserver(([e]) => { visible=e.isIntersecting; }); io.observe(el);
    let lastPulse = 0; const t0 = performance.now();
    const tick = () => {
      if (!visible || document.hidden) return;
      const t = reduced ? 0 : (performance.now() - t0) / 1000;
      const cx = W / 2 + core.ox, cy = H / 2 + core.oy, R = core.r * 1.02;
      chips.forEach((c) => {
        const d = Math.min(3, Number(c.dataset.depth) || 3); const dx = reduced ? 0 : -pointer.snx * d, dy = reduced ? 0 : -pointer.sny * d * 0.7;
        c.dataset.dx = String(dx); c.dataset.dy = String(dy);
        c.style.transform = `translate(-50%,-50%) translate(${dx.toFixed(2)}px,${dy.toFixed(2)}px)`;
        const id = c.dataset.node!; const a = anchors[id]; if (!a) return;
        const px = a.x + dx, py = a.y + dy;
        const vx = cx - px, vy = cy - py, L = Math.hypot(vx, vy) || 1;
        const sx = cx - (vx / L) * R, sy = cy - (vy / L) * R;
        const bend = (id.length % 3 - 1) * 26;
        const P = [px, py, px + (sx - px) * 0.55, py + bend, sx - (sx - px) * 0.25, sy - bend * 0.4, sx, sy];
        const d_ = `M${P[0].toFixed(1)} ${P[1].toFixed(1)} C${P[2].toFixed(1)} ${P[3].toFixed(1)} ${P[4].toFixed(1)} ${P[5].toFixed(1)} ${P[6].toFixed(1)} ${P[7].toFixed(1)}`;
        paths.get(id)?.setAttribute("d", d_); flow.get(id)?.setAttribute("d", d_);
        const isHot = hotRef.current === id; const proj = c.dataset.kind === "project";
        const sp = (isHot ? 0.5 : proj ? 0.2 : 0.13);
        (dots.get(id) || []).forEach((dot, i) => {
          const ph = (t * sp + i * 0.5 + id.length * 0.13) % 1; const [x, y] = bez(P, ph);
          dot.setAttribute("cx", x.toFixed(1)); dot.setAttribute("cy", y.toFixed(1)); dot.setAttribute("r", (isHot ? 4.2 : proj ? 3.2 : 2.4).toString());
          dot.style.opacity = String((isHot ? .75 : .08) * Math.min(1, ph * 6, (1 - ph) * 3));
          if (ph > 0.97 && t - lastPulse > (isHot ? 0.35 : 1.1) && proj) { lastPulse = t; pulseCore(); }
        });
        const fp = flow.get(id); if (fp) fp.style.strokeDashoffset = String(-(t * (isHot ? 90 : 26)));
      });
      // output: leaves the core toward the output card
      if (anchors.out) {
        const a = anchors.out; const vx = a.x - cx, vy = a.y - cy, L = Math.hypot(vx, vy) || 1;
        const sx = cx + (vx / L) * R, sy = cy + (vy / L) * R;
        const P = [sx, sy, sx + (a.x - sx) * 0.1, sy + (a.y - sy) * 0.6, a.x - (a.x - sx) * 0.05, a.y - 60, a.x, a.y];
        const d_ = `M${P[0].toFixed(1)} ${P[1].toFixed(1)} C${P[2].toFixed(1)} ${P[3].toFixed(1)} ${P[4].toFixed(1)} ${P[5].toFixed(1)} ${P[6].toFixed(1)} ${P[7].toFixed(1)}`;
        paths.get("out")?.setAttribute("d", d_); flow.get("out")?.setAttribute("d", d_);
        (dots.get("out") || []).forEach((dot, i) => { const ph = (t * 0.22 + i * 0.5) % 1; const [x, y] = bez(P, ph); dot.setAttribute("cx", x.toFixed(1)); dot.setAttribute("cy", y.toFixed(1)); dot.style.opacity = String(Math.min(1, ph * 6, (1 - ph) * 3)); });
        const fp = flow.get("out"); if (fp) fp.style.strokeDashoffset = String(-(t * 30));
      }
    };
    if (!reduced) gsap.ticker.add(tick); tick();
    return () => { gsap.ticker.remove(tick); ro.disconnect(); io.disconnect(); };
  }, []);

  const mobile = typeof window !== "undefined" && isMobile();
  return (
    <div className="stage" ref={wrap} data-project={selected}>
      <div className="stage-frame" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="stage-meta stage-meta-l" aria-hidden="true">N 00° · CORE</div>
      <div className="stage-meta stage-meta-r" aria-hidden="true">FORGE · 3D</div>
      {children}
      <svg className="flow" ref={svg} aria-hidden="true">
        {[...nodes.map((n) => n.id), "out"].map((id) => (
          <g key={id} className={(hot || selected) === id || id === 'out' ? "is-hot" : ""}>
            <path data-base={id} className="fl-base" />
            <path data-flow={id} className={`fl-flow ${id === "out" ? "out" : nodes.find((n) => n.id === id)?.kind}`} />
            <circle data-dot={id} className={`fl-dot ${id === "out" ? "out" : nodes.find((n) => n.id === id)?.kind}`} r="3" />
            <circle data-dot={id} className={`fl-dot ${id === "out" ? "out" : nodes.find((n) => n.id === id)?.kind}`} r="3" />
          </g>
        ))}
      </svg>
      {nodes.map((n) => (
        <button key={n.id} type="button" data-node={n.id} data-kind={n.kind} data-depth={n.depth}
          className={`node node-${n.kind}`} title={n.kind === 'project' ? `Select ${n.label} and inspect its output` : `${n.label} · select a connected project`} style={{ left: `${n.x}%`, top: `${n.y}%` }}
          aria-pressed={n.kind === 'project' ? selected === n.id : undefined}
          onPointerEnter={() => setHot(n.id)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(n.id)} onBlur={() => setHot(null)}
          onClick={() => { setSelected(n.kind === 'project' ? n.id : n.id === 'py' ? 'do' : 'fin'); pulseCore(); }}>
          <span>{n.label}</span>{n.sub && !mobile && <em>{n.sub}</em>}
        </button>
      ))}
      <aside className="out" data-out>
        <p className="out-k"><i />{output.k} / intent → working system</p>
        <p className="out-result" aria-live="polite">{output.v}</p>
        <button type="button" className="out-open" onClick={() => goto(selected === 'fin' ? '#finpulse' : '#' + selected)}>Explore {output.k} <span aria-hidden="true">↗</span></button>
      </aside>
    </div>
  );
}
