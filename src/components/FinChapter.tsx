import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { week, money } from "../lib/content";
import { lenis } from "../lib/smooth";
import { FinDataFlow } from "./FinDataFlow";
import "../finpulse.css";

gsap.registerPlugin(ScrollTrigger);
const total = week.reduce((sum, day) => sum + day.amount, 0);
const running = week.map((_, i) => week.slice(0, i + 1).reduce((sum, day) => sum + day.amount, 0));
const glyphs = Array.from(money(total));
const beatNames = ["The number", "The pattern", "The system"];
const beatCopy = [
  "One week. One question. What did it cost?",
  "The same amount, unfolded into seven days.",
  "Follow one entry. Every view stays in agreement.",
];

export function FinChapter() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scroll = useRef<ScrollTrigger | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const [beat, setBeat] = useState(0);
  const [selected, setSelected] = useState(5);
  const [cumulative, setCumulative] = useState(false);
  const [ledger, setLedger] = useState(false);
  const [isStatic, setStatic] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce),(max-width:760px)").matches);
  const values = cumulative ? running : week.map(d => d.amount);
  const current = week[selected];
  const currentValue = values[selected];
  const ceiling = cumulative ? 5000 : 1600;

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add({
      wide: "(min-width: 761px)",
      narrow: "(max-width: 760px)",
      reduced: "(prefers-reduced-motion: reduce)",
      short: "(max-height: 620px)",
    }, context => {
      const compact = Boolean(context.conditions?.narrow);
      const reduced = Boolean(context.conditions?.reduced || context.conditions?.short || compact);
      setStatic(reduced);
      if (reduced) { setBeat(1); return; }
      const el = root.current!;
      const inner = stage.current!;
      const digits = Array.from(el.querySelectorAll<HTMLElement>(".fp-glyph"));
      const bars = Array.from(el.querySelectorAll<HTMLElement>(".fp-bar-body"));
      const cells = Array.from(el.querySelectorAll<HTMLElement>(".fp-bar"));
      const chart = el.querySelector<HTMLElement>(".fp-chart-shell")!;
      const number = el.querySelector<HTMLElement>(".fp-number")!;
      const target = (i: number) => {
        const cell = cells[[0, 1, 2, 3, 5, 6][i]];
        const body = bars[[0, 1, 2, 3, 5, 6][i]];
        const digit = digits[i];
        return {
          x: chart.offsetLeft + cell.parentElement!.offsetLeft + cell.offsetLeft + cell.offsetWidth / 2 - number.offsetLeft - digit.offsetLeft - digit.offsetWidth / 2,
          y: chart.offsetTop + cell.parentElement!.offsetTop + cell.offsetTop + body.parentElement!.offsetTop + body.offsetHeight / 2 - number.offsetTop - digit.offsetTop - digit.offsetHeight / 2,
        };
      };
      gsap.set(".fp-step-chart, .fp-step-system, .fp-diagram, .fp-proof-strip, .fp-readout, .fp-view-controls, .fp-chart-cap, .fp-axis, .fp-bar-day, .fp-bar-value", { opacity: 0 });
      gsap.set(bars, { scaleY: .005, transformOrigin: "50% 100%" });
      gsap.set(digits, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotateX: 0, rotateY: 0, opacity: 1 });
      gsap.set(".fp-glyph-track", { y: 0, yPercent: 0 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el, start: "top top", end: "bottom bottom", scrub: true,
          invalidateOnRefresh: true,
          onUpdate: self => {
            const next = self.progress < .31 ? 0 : self.progress < .71 ? 1 : 2;
            setBeat(old => old === next ? old : next);
          },
        },
      });
      scroll.current = tl.scrollTrigger!;
      tl.fromTo(digits, { rotateX: 60, rotateY: -14, y: 25, opacity: 0 }, { rotateX: 0, rotateY: 0, y: 0, opacity: 1, duration: .10, stagger: .009, ease: "power3.out" }, 0)
        .fromTo(".fp-glyph-track", { y: 0, yPercent: 0 }, { y: 0, yPercent: -75, stagger: .009, duration: .12, ease: "power3.out" }, .025)
        .to(".fp-intro-note", { opacity: 0, y: -12, duration: .07 }, .20)
        .to(".fp-step-intro", { opacity: 0, y: -35, duration: .08 }, .23);
      digits.forEach((digit, i) => {
        const at = .24 + i * .012;
        tl.to(digit, {
          x: () => target(i).x,
          y: () => target(i).y,
          rotateX: -84,
          rotateY: i % 2 ? 12 : -12,
          scaleX: .42,
          scaleY: .16,
          duration: .155,
          ease: "power2.inOut",
        }, at)
        .to(digit, { opacity: 0, duration: .035 }, at + .12);
      });
      tl.to(bars, { scaleY: 1, duration: .17, stagger: .012, ease: "power3.inOut" }, .32)
        .to(".fp-step-chart", { opacity: 1, y: 0, duration: .08 }, .35)
        .to(".fp-axis, .fp-bar-day, .fp-bar-value", { opacity: 1, duration: .08 }, .39)
        .to(".fp-view-controls", { opacity: 1, duration: .07 }, .43)
        .to(".fp-readout", { opacity: 1, duration: .08 }, .46)
        .to(".fp-step-chart", { opacity: 0, y: -28, duration: .08 }, .65)
        .to(".fp-readout", { opacity: 0, duration: .06 }, .67)
        // This is the original chart, repositioned into the shared system.
        .to(chart, {
          left: compact ? "60%" : "4%", top: compact ? "47%" : "66%",
          width: compact ? "40%" : "92%", height: compact ? "29%" : "33%",
          duration: .18, ease: "power3.inOut",
        }, .68)
        .to(".fp-bar-value", { opacity: 0, duration: .06 }, .70)
        .to(".fp-chart-cap", { opacity: 1, duration: .06 }, .76)
        .to(".fp-axis", { opacity: .3, duration: .08 }, .72)
        .to(".fp-step-system", { opacity: 1, y: 0, duration: .09 }, .73)
        .to(".fp-diagram", { opacity: 1, duration: .10 }, .75)
        .fromTo(".fp-source-node", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .045 }, .75)
        .fromTo(".fp-transform-node", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .045 }, .79)
        .fromTo(".fp-state-node", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .045 }, .83)
        .fromTo(".fp-total-node, .fp-table-node", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .045 }, .88)
        .to(".fp-proof-strip", { opacity: 1, y: 0, duration: .08 }, .89)
        .to({}, { duration: .03 }, .97);
      const onResize = () => ScrollTrigger.refresh();
      const observer = new ResizeObserver(onResize);
      observer.observe(inner);
      return () => { scroll.current = null; observer.disconnect(); };
    }, root);
    return () => mm.revert();
  }, []);

  useEffect(() => {
    const dialog = modal.current;
    if (!dialog) return;
    if (ledger && !dialog.open) { dialog.showModal(); lenis?.stop(); }
    if (!ledger && dialog.open) { dialog.close(); lenis?.start(); }
    return () => { if (dialog.open) { dialog.close(); lenis?.start(); } };
  }, [ledger]);

  const jump = (i: number) => {
    const s = scroll.current;
    if (s) {
      const top = s.start + [.19, .52, .955][i] * (s.end - s.start);
      if (lenis) lenis.scrollTo(top, { duration: 1, force: true });
      else window.scrollTo({ top, behavior: "smooth" });
    } else {
      root.current?.querySelector<HTMLElement>(["#fin-number", "#fin-chart", "#fin-flow"][i])?.scrollIntoView({ behavior: "auto", block: "center" });
    }
  };
  const activeChart = isStatic || beat >= 1;
  const activeSystem = isStatic || beat === 2;
  return <section ref={root} id="finpulse" className={"fp-chapter" + (isStatic ? " fp-static" : "")} data-theme="paper" data-nav-id="work" data-beat={beat} tabIndex={-1} aria-labelledby="fp-title">
    <div className="fp-sticky">
      <div className="fp-ambient" aria-hidden="true" />
      <header className="fp-mast" aria-hidden="true"/>
      <div className="fp-stage" ref={stage}>
        <div className="fp-step-heading fp-step-intro" id="fin-number"><h2 id="fp-title">What did<br /><span className="hallmark-heading-accent">this week cost?</span></h2></div>
        <div className="fp-step-heading fp-step-chart" aria-hidden={beat !== 1 && !isStatic}><h3>The shape<br /><span className="hallmark-heading-accent">of your week.</span></h3></div>
        <div className="fp-step-heading fp-step-system" aria-hidden={beat !== 2 && !isStatic}><h3>FinPulse X.<br /><span className="hallmark-heading-accent">From data to decisions.</span></h3></div>
        <div className="fp-number" aria-label={money(total) + " in illustrative weekly spending"}>
          {glyphs.map((char, i) => <span className={"fp-glyph" + (char === "₹" ? " fp-rupee" : "") + (char === "," ? " fp-comma" : "")} key={i} aria-hidden="true"><span className="fp-glyph-window"><span className="fp-glyph-track">{[0, 1, 2, 3].map((n) => <span className="fp-digit-face" key={n}>{/\d/.test(char) ? n === 3 ? char : ["2", "6", "0"][n] : char}</span>)}</span></span></span>)}
        </div>
        <p className="fp-intro-note"><span>₹4,840</span> isn’t the whole story.<br />Scroll to see what it’s made of. <i>↓</i></p>
        <div className="fp-view-controls" inert={!isStatic && beat === 0 ? true : undefined}>
          <div className="fp-toggle" role="group" aria-label="Spending chart view"><button aria-pressed={!cumulative} onClick={() => setCumulative(false)}>Daily</button><button aria-pressed={cumulative} onClick={() => setCumulative(true)}>Cumulative</button></div>
          <label className="fp-day-select"><span>Inspect</span><select aria-label="Inspect a sample day" value={selected} onChange={e => setSelected(Number(e.target.value))}>{week.map((d, i) => <option value={i} key={d.day}>{d.day}</option>)}</select></label>
        </div>
        <div className="fp-chart-shell" id="fin-chart" inert={!activeChart ? true : undefined} aria-label="Interactive weekly spending chart">
          <span className="fp-chart-cap">Illustrative weekly values</span>
          <div className="fp-axis" aria-hidden="true"><span>{money(ceiling)}</span><span>{money(ceiling / 2)}</span><span>0</span></div>
          <div className="fp-bars">{week.map((day, i) => <button type="button" className={"fp-bar" + (selected === i ? " fp-selected" : "")} key={day.day} aria-label={day.day + ", " + money(values[i])} aria-pressed={selected === i} onClick={() => setSelected(i)} onFocus={() => setSelected(i)}>
            <span className="fp-bar-slot" style={{ height: values[i] / ceiling * 100 + "%" }}><span className="fp-bar-value">{money(values[i])}</span><span className="fp-bar-body"><i className="fp-bar-front" /><i className="fp-bar-top" /><i className="fp-bar-side" /></span></span><span className="fp-bar-day">{day.day.slice(0, 3)}</span>
          </button>)}</div>
        </div>
        <div className="fp-diagram" id="fin-flow" inert={!activeSystem ? true : undefined}>
          <FinDataFlow stage={stage} active={activeSystem} selected={selected} cumulative={cumulative} reduced={isStatic} />
          <div className="fp-node fp-source-node"><span className="fp-node-label">Input</span><strong>Ledger entries</strong><span className="fp-code">[day, amount]</span><small>7 entries · illustrative data</small></div>
          <div className="fp-node fp-transform-node"><span className="fp-node-label">Transform</span><strong>{cumulative ? "Accumulate" : "Sum & select"}</strong><span className="fp-code">{cumulative ? "prefixSum(entries)" : "sum(entries.amount)"}</span><small>No duplicated totals</small></div>
          <div className="fp-node fp-state-node"><span className="fp-node-label">Selected day</span><strong>Shared state</strong><p className="fp-selected-day">{current.day} · {money(currentValue)}</p><div className="fp-data-rows" role="group" aria-label="Select an entry in the shared dataset">{week.map((d, i) => <button type="button" key={d.day} className={selected === i ? "fp-data-selected" : ""} onClick={() => setSelected(i)} aria-pressed={selected === i} aria-label={"Follow " + d.day + ", " + money(d.amount)}><span>{d.day.slice(0, 3).toUpperCase()}</span><b>{money(d.amount)}</b><i style={{ width: 7 + d.amount / 1480 * 23 }} /></button>)}</div></div>
          <div className="fp-node fp-total-node"><span className="fp-node-label">Output</span><strong>{money(total)}</strong><small>7 sample entries · reconciled total</small><button className="fp-mobile-ledger" onClick={() => setLedger(true)}>Open ledger ↗</button></div>
          <button type="button" className="fp-node fp-table-node" onClick={() => setLedger(true)}><span className="fp-node-label">Readable output</span><strong>Readable ledger <i>↗</i></strong></button>
        </div>
      </div>
      <div className="fp-readout" inert={!isStatic && beat !== 1 ? true : undefined}>
        <div><span className="fp-node-label">{current.day.toUpperCase()} / {cumulative ? "WEEK TO DATE" : "A CLOSER LOOK"}</span><strong>{money(currentValue)}</strong></div>
        <p>{cumulative ? "Monday through " + current.day + "." : (current.amount / total * 100).toFixed(1) + "% of this sample week."}<br /><span>Select a bar. See the same data differently.</span></p>
        <button type="button" onClick={() => setLedger(true)}>Inspect the ledger <span>↗</span></button>
      </div>
      <div className="fp-proof-strip" inert={!activeSystem ? true : undefined}>
        <article><span>THE QUESTION</span><p>What did this week cost?</p></article><article><span>THE BUILD</span><p>One dataset. Three reading modes.</p></article><article><span>THE PROOF</span><p><b>{money(currentValue)}</b> {cumulative ? 'through' : 'on'} {current.day.toLowerCase()} — chart & ledger agree.</p></article><article><span>THE PRINCIPLE</span><p>Every view should reconcile.</p></article>
      </div>
      <footer className="fp-footer"><nav aria-label="FinPulse story chapters">{beatNames.map((name, i) => <button type="button" key={name} onClick={() => jump(i)} aria-pressed={beat === i}>{name}<i /></button>)}</nav><span>Illustrative data / no bank connection</span></footer>
      <p className="fp-sr" aria-live="polite">{beatCopy[beat]} {current.day}: {money(currentValue)}.</p>
    </div>
    <dialog ref={modal} className="fp-ledger" onCancel={() => setLedger(false)} onClose={() => setLedger(false)} aria-labelledby="fp-ledger-title" data-lenis-prevent>
      <header><div><span>FINPULSE X / THE UNDERLYING VALUES</span><h3 id="fp-ledger-title">A week, in full.</h3></div><button type="button" aria-label="Close sample ledger" onClick={() => setLedger(false)}>×</button></header>
      <table><caption>Illustrative sample. No bank connection.</caption><thead><tr><th scope="col">Day</th><th scope="col">Amount</th><th scope="col">Cumulative</th></tr></thead><tbody>{week.map((d, i) => <tr key={d.day} className={selected === i ? "fp-ledger-selected" : ""}><th scope="row">{d.day}</th><td>{money(d.amount)}</td><td>{money(running[i])}</td></tr>)}</tbody><tfoot><tr><th scope="row">Week total</th><td>{money(total)}</td><td>{money(total)}</td></tr></tfoot></table>
      <p>These exact seven values also drive the total, chart and shared dataset.</p>
    </dialog>
  </section>;
}
