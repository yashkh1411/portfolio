import { useLayoutEffect, useRef, useState, type RefObject } from "react";

type Route = { id: string; d: string; row?: number; delay: number };
type Geometry = { width: number; height: number; routes: Route[] };

/** Connections use the rendered ports, so data stays attached during the chart's move. */
export function FinDataFlow({ stage, active, selected, cumulative, reduced }: {
  stage: RefObject<HTMLDivElement | null>; active: boolean; selected: number;
  cumulative: boolean; reduced: boolean;
}) {
  const [geometry, setGeometry] = useState<Geometry>({ width: 1, height: 1, routes: [] });
  const [visible, setVisible] = useState(false);
  const last = useRef("");
  const inView = useRef(false);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el || !active || reduced) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (!inView.current) return;
      const bounds = el.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const box = (selector: string) => {
        const node = el.querySelector<HTMLElement>(selector);
        if (!node) return null;
        const r = node.getBoundingClientRect();
        return { x: r.left - bounds.left, y: r.top - bounds.top, w: r.width, h: r.height };
      };
      const source = box(".fp-source-node"), transform = box(".fp-transform-node"), state = box(".fp-state-node");
      if (!source || !transform || !state) return;
      const routes: Route[] = [];
      const curve = (id: string, a: number[], b: number[], delay: number, row?: number) => {
        const bend = Math.max(16, Math.abs(b[0] - a[0]) * .48);
        const fmt = (n: number) => n.toFixed(1);
        routes.push({ id, d: `M${fmt(a[0])},${fmt(a[1])} C${fmt(a[0] + bend)},${fmt(a[1])} ${fmt(b[0] - bend)},${fmt(b[1])} ${fmt(b[0])},${fmt(b[1])}`, delay, row });
      };
      curve("input", [source.x + source.w, source.y + source.h * .55], [transform.x, transform.y + transform.h * .55], 0);
      if (transform.y + transform.h < state.y) {
        const sx = transform.x + transform.w * .5, sy = transform.y + transform.h;
        const ex = state.x + state.w * .5, ey = state.y;
        routes.push({ id: "state", d: `M${sx},${sy} C${sx},${sy + 16} ${ex},${ey - 16} ${ex},${ey}`, delay: .55 });
      } else curve("state", [transform.x + transform.w, transform.y + transform.h * .55], [state.x, state.y + 38], .55);
      const rows = el.querySelectorAll<HTMLElement>(".fp-data-rows button");
      const bars = el.querySelectorAll<HTMLElement>(".fp-bar-body");
      rows.forEach((row, i) => {
        const bar = bars[i];
        if (!bar) return;
        const r = row.getBoundingClientRect(), b = bar.getBoundingClientRect();
        curve(`day-${i}`, [state.x + state.w, r.top - bounds.top + r.height / 2], [b.left - bounds.left + b.width / 2, b.top - bounds.top - 5], 1.05 + i * .11, i);
      });
      const total = box(".fp-total-node");
      if (total) curve("total", [state.x + state.w, state.y + state.h - 16], [total.x, total.y + total.h * .5], 1.6);
      const table = box(".fp-table-node");
      if (table && table.w > 0) {
        const x = state.x + state.w * .5;
        routes.push({ id: "ledger", d: `M${x},${state.y + state.h} V${table.y}`, delay: 1.8 });
      }
      const next = { width: bounds.width, height: bounds.height, routes };
      const signature = JSON.stringify(next);
      if (signature !== last.current) { last.current = signature; setGeometry(next); }
    };
    const schedule = () => { if (inView.current && !frame) frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    el.querySelectorAll(".fp-node, .fp-chart-shell, .fp-bar-body").forEach(node => observer.observe(node));
    const intersection = new IntersectionObserver(([entry]) => { inView.current = entry.isIntersecting; setVisible(entry.isIntersecting); if (entry.isIntersecting) schedule(); });
    intersection.observe(el);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule, { passive: true });
    el.addEventListener("transitionend", schedule);
    measure();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); intersection.disconnect(); inView.current = false;
      removeEventListener("scroll", schedule); removeEventListener("resize", schedule);
      el.removeEventListener("transitionend", schedule);
    };
  }, [stage, active, cumulative, reduced]);

  return <svg className="fp-live-flow" viewBox={`0 0 ${geometry.width} ${geometry.height}`} aria-hidden="true" data-running={active && visible && !reduced}>
    {active && geometry.routes.map(route => {
      const hot = route.row === selected;
      return <g key={route.id} className={"fp-route" + (hot ? " fp-route-selected" : "") + (route.row === undefined ? " fp-route-main" : "")}>
        <path d={route.d} className="fp-route-base" />
        {visible && !reduced && <>
          <path d={route.d} className="fp-route-dashes" pathLength="1" style={{ animationDelay: `${-route.delay}s` }} />
          {[0, 1, 2].map(packet => <circle key={`${packet}-${selected}-${cumulative}`} r={hot ? 3 : 2.1} className="fp-packet">
            <animateMotion path={route.d} dur={route.row === undefined ? "2.5s" : "3.4s"} begin={`${-route.delay - packet * 1.1}s`} repeatCount="indefinite" />
          </circle>)}
        </>}
      </g>;
    })}
  </svg>;
}
