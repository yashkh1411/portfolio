import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { capabilities, site, stack } from "../lib/content";
import { goto } from "../lib/smooth";
import { reduced, isMobile, clamp } from "../lib/bus";

type WId = "profile" | "caps" | "term" | "proc" | "now";
type WState = { open: boolean; min: boolean; max: boolean };
const SW = 1280, SH = 740;
const geo: Record<WId, { x: number; y: number; w: number; h: number; title: string }> = {
  profile: { x: 26, y: 62, w: 416, h: 610, title: "profile.card" },
  caps: { x: 462, y: 62, w: 426, h: 332, title: "capabilities.app" },
  term: { x: 462, y: 418, w: 426, h: 226, title: "terminal — zsh" },
  proc: { x: 916, y: 62, w: 328, h: 300, title: "process.log" },
  now: { x: 916, y: 386, w: 328, h: 258, title: "status" },
};
const order: WId[] = ["profile", "caps", "term", "proc", "now"];
const icons: Record<WId, React.ReactElement> = {
  profile: <svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="3.6" /><path d="M5 20c.8-4 3.6-6 7-6s6.2 2 7 6" /></svg>,
  caps: <svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.6" /><rect x="13" y="4" width="7" height="7" rx="1.6" /><rect x="4" y="13" width="7" height="7" rx="1.6" /><rect x="13" y="13" width="7" height="7" rx="1.6" /></svg>,
  term: <svg viewBox="0 0 24 24"><path d="M5 8l5 4-5 4M12 17h7" /></svg>,
  proc: <svg viewBox="0 0 24 24"><path d="M5 18V8M12 18V5M19 18v-7" /><circle cx="5" cy="6" r="1.4" /><circle cx="12" cy="3.4" r="1.4" /><circle cx="19" cy="9" r="1.4" /></svg>,
  now: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></svg>,
};
const label: Record<WId, string> = { profile: "Profile", caps: "Capabilities", term: "Terminal", proc: "Process", now: "Status" };

const termHelp = ["help · whoami · where · projects · stack · thesis · contact · clear"];
function runCmd(cmd: string): string[] | "clear" {
  const c = cmd.trim().toLowerCase();
  switch (c) {
    case "": return [];
    case "help": return termHelp;
    case "whoami": return [`${site.name.toLowerCase()} — AI-assisted product development`, site.education];
    case "where": return [site.location.toLowerCase()];
    case "projects": return ["PromptForge    historical local capture", "DO             concept demo - simulated approval", "FinPulse X     sample data concept", "SteadyNest     historical local prototype"];
    case "stack": return [stack.join(" · ").toLowerCase()];
    case "thesis": return [site.thesis.toLowerCase()];
    case "contact": return [`github   ${site.github.replace("https://", "")}`, `linkedin ${site.linkedin.replace("https://", "")}`];
    case "clear": return "clear";
    default: return [`Unknown sample command: ${c}  (try: help)`];
  }
}

export function Terminal({ active }: { active: boolean }) {
  const [lines, setLines] = useState<{ t: string; c?: boolean }[]>([]);
  const [val, setVal] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (active) box.current?.scrollTo({ top: box.current.scrollHeight }); }, [lines, active]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const command = val.trim().slice(0, 120);
    if (!command) return;
    const r = runCmd(command);
    setHistory(h => [...h, command].slice(-30));
    setCursor(null);
    if (r === "clear") setLines([]);
    else setLines(l => [...l, { t: "$ " + command, c: true }, ...r.map(t => ({ t }))].slice(-100));
    setVal("");
  };
  return (
    <div className="term" ref={box}>
      <p className="tl dim">Portfolio terminal. Local simulation. Type <b>help</b>. No shell or network access.</p>
      <div role="log" aria-label="Terminal output" aria-live="polite" aria-relevant="additions">
        {lines.map((l, i) => <p key={i} className={"tl"+(l.c?" cmd":"")}>{l.t}</p>)}
      </div>
      <form onSubmit={submit} className="tl cmd"><span aria-hidden="true">$&nbsp;</span><input aria-label="Terminal input" maxLength={120} value={val} onChange={e=>{setVal(e.target.value);setCursor(null)}} spellCheck={false} autoComplete="off" onKeyDown={e=>{
        if(!history.length)return;
        if(e.key==="ArrowUp"){e.preventDefault();const next=cursor===null?history.length-1:Math.max(0,cursor-1);setCursor(next);setVal(history[next])}
        else if(e.key==="ArrowDown"&&cursor!==null){e.preventDefault();const next=cursor+1;setCursor(next>=history.length?null:next);setVal(next>=history.length?"":history[next])}
      }}/><button className="terminal-run" type="submit">Run</button></form>
    </div>
  );
}
function useIST(root: React.RefObject<HTMLElement | null>) {
  const [t, setT] = useState(() => new Date());
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let visible = false, interval: number | undefined;
    const update = () => { if (visible && !document.hidden) setT(new Date()); };
    const sync = () => {
      if (visible && !document.hidden) {
        if (interval !== undefined) return;
        update();
        interval = window.setInterval(update, 1000);
      } else if (interval !== undefined) {
        window.clearInterval(interval);
        interval = undefined;
      }
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.clearInterval(interval);
    };
  }, [root]);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", ...o }).format(t);
  return { time: f({ hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }), date: f({ weekday: "long", day: "numeric", month: "long" }) };
}

export function Desk() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const wins = useRef<Partial<Record<WId, HTMLElement>>>({});
  const dockBtns = useRef<Partial<Record<WId, HTMLElement>>>({});
  const zTop = useRef(10);
  const scale = useRef(1);
  const [st, setSt] = useState<Record<WId, WState>>({ profile: { open: false, min: false, max: false }, caps: { open: false, min: false, max: false }, term: { open: false, min: false, max: false }, proc: { open: false, min: false, max: false }, now: { open: false, min: false, max: false } });
  const stRef = useRef(st); stRef.current = st;
  const [focus, setFocus] = useState<WId>("caps");
  const [tab, setTab] = useState(2);
  const [mobile, setMobile] = useState(false);
  const ist = useIST(root);
  const [shown, setShown] = useState(false);

  const patch = (id: WId, p: Partial<WState>) => setSt((s) => ({ ...s, [id]: { ...s[id], ...p } }));
  const front = useCallback((id: WId) => { const w = wins.current[id]; if (w) w.style.zIndex = String(++zTop.current); setFocus(id); }, []);

  // dock point in the window's local coordinates, used as the genie origin
  const dockOrigin = (id: WId) => {
    const w = wins.current[id], b = dockBtns.current[id], s = stage.current; if (!w || !b || !s) return { ox: 0, oy: 0, dx: 0, dy: 0 };
    const sr = s.getBoundingClientRect(), br = b.getBoundingClientRect(); const k = scale.current;
    const bx = (br.left + br.width / 2 - sr.left) / k, by = (br.top + br.height / 2 - sr.top) / k;
    const g = geo[id]; const x = Number(gsap.getProperty(w, "x")), y = Number(gsap.getProperty(w, "y")); const ww = w.offsetWidth, hh = w.offsetHeight;
    return { ox: clamp(bx - x, 0, ww), oy: clamp(by - y, 0, hh), dx: bx - x - ww / 2 + 0 * g.x, dy: by - y - hh / 2 };
  };

  const openWin = useCallback((id: WId, first = false) => {
    const w = wins.current[id]; if (!w) return;
    patch(id, { open: true, min: false }); front(id);
    if (mobile) { gsap.fromTo(w, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }); return; }
    const { dx, dy } = dockOrigin(id);
    gsap.killTweensOf(w, "scale,scaleX,scaleY,opacity,xPercent,yPercent,skewX");
    gsap.set(w, { display: "flex", xPercent: 0, yPercent: 0 });
    const from = { scale: 0.12, opacity: 0, x: "+=" + dx, y: "+=" + dy, skewX: 0 };
    const cx = Number(gsap.getProperty(w, "x")), cy = Number(gsap.getProperty(w, "y"));
    gsap.fromTo(w, { scale: from.scale, opacity: 0, x: cx + dx, y: cy + dy }, { scale: 1, opacity: 1, x: cx, y: cy, duration: reduced ? 0 : 0.85, delay: first ? 0 : 0, ease: "elastic.out(1,0.62)", overwrite: "auto" });
    gsap.to(w, { opacity: 1, duration: 0.2 });
  }, [front, mobile]);

  const closeWin = useCallback((id: WId, how: "close" | "min") => {
    const w = wins.current[id]; if (!w) return;
    const done = () => { patch(id, how === "close" ? { open: false, max: false } : { min: true }); gsap.set(w, { display: "none" }); if (how === "close") { const g=geo[id]; gsap.set(w,{x:g.x,y:g.y,width:g.w,height:g.h,rotate:0}); } };
    if (mobile || reduced) { done(); return; }
    if (how === "close") {
      gsap.to(w, { scale: 0.88, opacity: 0, duration: 0.32, ease: "power2.in", onComplete: () => { done(); gsap.set(w, { scale: 1 }); } });
    } else {
      const { dx, dy } = dockOrigin(id); const cx = Number(gsap.getProperty(w, "x")), cy = Number(gsap.getProperty(w, "y"));
      gsap.to(w, { scaleX: 0.06, scaleY: 0.04, skewX: -14, x: cx + dx, y: cy + dy, opacity: 0, duration: 0.6, ease: "power3.in", onComplete: () => { done(); gsap.set(w, { scaleX: 1, scaleY: 1, skewX: 0, scale: 1, x: cx, y: cy }); } });
    }
  }, [mobile]);

  const toggleMax = (id: WId) => {
    const w = wins.current[id]; if (!w || mobile) return; const s = stRef.current[id];
    front(id);
    if (!s.max) {
      w.dataset.rx = String(gsap.getProperty(w, "x")); w.dataset.ry = String(gsap.getProperty(w, "y")); w.dataset.rw = String(w.offsetWidth); w.dataset.rh = String(w.offsetHeight);
      gsap.to(w, { x: 14, y: 54, width: SW - 28, height: SH - 128, duration: reduced ? 0 : 0.7, ease: "elastic.out(1,0.8)" });
      patch(id, { max: true });
    } else {
      gsap.to(w, { x: Number(w.dataset.rx), y: Number(w.dataset.ry), width: Number(w.dataset.rw), height: Number(w.dataset.rh), duration: reduced ? 0 : 0.7, ease: "elastic.out(1,0.8)" });
      patch(id, { max: false });
    }
  };

  // layout + entrance
  useEffect(() => {
    const el = root.current!; const s = stage.current!;
    const lay = () => {
      const m = window.innerWidth < 1040; setMobile(m);
      const avail = (s.parentElement as HTMLElement).clientWidth;
      scale.current = m ? 1 : clamp(avail / SW, 0.55, 1.12);
      s.style.setProperty("--k", String(scale.current));
      (s.parentElement as HTMLElement).style.height = m ? "auto" : `${SH * scale.current}px`;
    };
    lay(); addEventListener("resize", lay);
    order.forEach((id) => { const w = wins.current[id]!; const g = geo[id]; gsap.set(w, { x: g.x, y: g.y, width: g.w, height: g.h, display: "none", opacity: 0 }); });
    const timers: number[] = [];
    const open = () => { if (shown) return; setShown(true); order.forEach((id, i) => timers.push(window.setTimeout(() => openWin(id, true), reduced ? 0 : 160 + i * 190))); };
    const trig = ScrollTrigger.create({ trigger: el, start: "top 55%", once: true, onEnter: open });
    return () => { removeEventListener("resize", lay); trig.kill(); timers.forEach(clearTimeout); };
    // eslint-disable-next-line
  }, []);

  // drag
  const startDrag = (id: WId, e: React.PointerEvent) => {
    if (mobile || (e.target as HTMLElement).closest("button")) return;
    const w = wins.current[id]!; front(id); if (stRef.current[id].max) return;
    const k = scale.current; const sx = e.clientX, sy = e.clientY; const x0 = Number(gsap.getProperty(w, "x")), y0 = Number(gsap.getProperty(w, "y"));
    let lx = sx, ly = sy, vx = 0, vy = 0, lt = performance.now();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); w.classList.add("drag");
    const mv = (ev: PointerEvent) => {
      const nx = clamp(x0 + (ev.clientX - sx) / k, -w.offsetWidth * 0.6, SW - w.offsetWidth * 0.4), ny = clamp(y0 + (ev.clientY - sy) / k, 40, SH - 60);
      gsap.set(w, { x: nx, y: ny });
      const now = performance.now(); const dt = Math.max(1, now - lt); vx = (ev.clientX - lx) / dt; vy = (ev.clientY - ly) / dt; lx = ev.clientX; ly = ev.clientY; lt = now;
      gsap.set(w, { rotate: clamp(vx * 3, -3, 3) });
    };
    const up = () => {
      removeEventListener("pointermove", mv); removeEventListener("pointerup", up); w.classList.remove("drag");
      const cx = Number(gsap.getProperty(w, "x")), cy = Number(gsap.getProperty(w, "y"));
      gsap.to(w, { x: clamp(cx + vx * 180 / k, 0, SW - w.offsetWidth), y: clamp(cy + vy * 180 / k, 44, SH - w.offsetHeight - 70), rotate: 0, duration: reduced ? 0 : 0.9, ease: "power3.out" });
    };
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
  };

  const arrange = () => { if (mobile) return; order.forEach((id, i) => { const w = wins.current[id]!; const g = geo[id]; gsap.to(w, { x: g.x, y: g.y, width: g.w, height: g.h, duration: reduced ? 0 : 0.9, delay: i * 0.05, ease: "elastic.out(1,0.7)" }); patch(id, { max: false }); }); };
  const openAll = () => order.forEach((id, i) => { if (!stRef.current[id].open || stRef.current[id].min) window.setTimeout(() => openWin(id), i * 120); });
  const closeAll = () => order.forEach((id, i) => { if (stRef.current[id].open && !stRef.current[id].min) window.setTimeout(() => closeWin(id, "close"), i * 90); });

  // dock magnification
  const dockMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mobile) return; const d = e.currentTarget; const r = d.getBoundingClientRect();
    d.querySelectorAll<HTMLElement>("button").forEach((b) => { const br = b.getBoundingClientRect(); const dist = Math.abs(e.clientX - (br.left + br.width / 2)); b.style.setProperty("--m", String(1 + Math.max(0, 1 - dist / 110) * 0.55)); });
    void r;
  };
  const dockLeave = (e: React.PointerEvent<HTMLDivElement>) => e.currentTarget.querySelectorAll<HTMLElement>("button").forEach((b) => b.style.setProperty("--m", "1"));

  const body = (id: WId) => {
    switch (id) {
      case "profile": return (
        <div className="pf">
          <picture>
            <source type="image/webp" srcSet="/img/hero-800.webp 800w, /img/hero-1600.webp 1600w" sizes="372px" />
            <img src="/img/hero-800.webp" width={800} height={1067} alt="Yash Khairwal in a denim jacket, looking to the side, with green hills behind" loading="lazy" decoding="async" />
          </picture>
          <div className="pf-txt">
            <h3>Yash Khairwal.<br /><span className="hallmark-heading-accent">AI &amp; full-stack.</span></h3>
            <p className="pf-meta">{site.location}<br />{site.education}</p>
            <p className="pf-links"><a href={site.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></p>
          </div>
        </div>);
      case "caps": return (
        <div className="w-caps">
          <div className="tabs" role="group" aria-label="Capabilities view">{["Build", "Stack", "Work", "Now"].map((t, i) => <button key={t} aria-pressed={tab === i} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>{t}</button>)}<i style={{ transform: `translateX(${tab * 100}%)` }} /></div>
          <div className="tabbody" key={tab}>
            {tab === 0 && <ol>{capabilities.map((c) => <li key={c.n}><b>{c.n}</b><span>{c.name}</span><em>{c.project}</em></li>)}</ol>}
            {tab === 1 && <div className="chips">{stack.map((s) => <span key={s}>{s}</span>)}</div>}
            {tab === 2 && <div className="studio-proof-links"><button onClick={()=>goto("#trial-anchor")}><img src="/trial/pf-final-2x.jpg" alt="Actual PromptForge local composer"/><span>PromptForge</span></button><button onClick={()=>goto("#steadynest")}><img src="/trial/sn-04-listing-detail.jpg" alt="Actual SteadyNest rental listing"/><span>SteadyNest</span></button></div>}
            {tab === 3 && <ul className="now"><li><b>Building</b><span>AI-assisted product prototypes</span></li><li><b>Open to</b><span>Project conversations</span></li><li><b>Based in</b><span>{site.location}</span></li></ul>}
          </div>
        </div>);
      case "term": return <Terminal active={st.term.open && !st.term.min} />;
      case "proc": return (
        <div className="w-proc">
          <p className="pk">From brief to build.</p>
          <ol>{["Scope the job", "Design the system", "Build the product", "Hand it over"].map((s, i) => <li key={s} style={{ ["--i" as never]: i }}><b>0{i + 1}</b><span>{s}</span><i /></li>)}</ol>
          <p className="pp">One connected product</p>
        </div>);
      case "now": return (
        <div className="w-now">
          <p className="nk">New Delhi · IST</p>
          <p className="nt">{ist.time}</p>
          <p className="nd">{ist.date}</p>
          <p className="nl"><i />Prototype · sample content only</p>
        </div>);
    }
  };

  return (
    <section className="desk" id="about" tabIndex={-1} ref={root} data-theme="paper" data-nav-id="about" aria-labelledby="about-h">
      <div className="desk-backdrop studio-desk-backdrop" aria-hidden="true"/>
      <header className="desk-head">

        <h2 id="about-h" className="display md"><span className="ln" data-rise-wrap><span>Yash Khairwal.</span></span><span className="ln" data-rise-wrap><span><span className="hallmark-heading-accent">AI &amp; full-stack.</span></span></span></h2>
        <p className="lede">Product thinking, engineering practice and actual work. Explore the windows.</p>
      </header>
      <div className="desk-fit">
        <div className="desk-stage" ref={stage}>
          <div className="menubar">
            <span className="mb-brand"><i />Yash OS</span>
            <button type="button" onClick={arrange}>Arrange</button><button type="button" onClick={openAll}>Open all</button><button type="button" onClick={closeAll}>Close all</button>
            <span className="mb-sp" /><span className="mb-time">New Delhi · {ist.time} IST</span>
          </div>
          {order.map((id) => (
            <article key={id} ref={(n) => { if (n) wins.current[id] = n; }} className={`win w-${id}${focus === id ? " focus" : ""}${st[id].max ? " max" : ""}${!st[id].open ? " off" : ""}`}
              onPointerDown={() => front(id)} aria-label={label[id]} hidden={mobile && (!st[id].open || st[id].min) ? true : undefined}>
              <header className="wbar" onPointerDown={(e) => startDrag(id, e)} onDoubleClick={() => toggleMax(id)}>
                <span className="wctl">
                  <button type="button" className="c1" aria-label={`Close ${label[id]}`} onClick={() => closeWin(id, "close")} />
                  <button type="button" className="c2" aria-label={`Minimise ${label[id]}`} onClick={() => closeWin(id, "min")} />
                  <button type="button" className="c3" aria-label={`${st[id].max ? "Restore" : "Maximise"} ${label[id]}`} onClick={() => toggleMax(id)} />
                </span>
                <span className="wtitle">{geo[id].title}</span>
              </header>
              <div className="wbody">{body(id)}</div>
            </article>
          ))}
          <div className="dock" onPointerMove={dockMove} onPointerLeave={dockLeave} role="toolbar" aria-label="Windows">
            {order.map((id) => (
              <button key={id} type="button" ref={(n) => { if (n) dockBtns.current[id] = n; }} className={`${st[id].open && !st[id].min ? "open" : ""}`} aria-label={`${label[id]}${st[id].open && !st[id].min ? " (open)" : ""}`}
                onClick={() => { if (st[id].open && !st[id].min) front(id); else openWin(id); }}>
                {icons[id]}<em>{label[id]}</em><i />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
