import { useEffect, useRef } from "react";
import gsap from "gsap";
import { drawCloudLayer, TINTS } from "../lib/clouds";
import { reduced, isMobile } from "../lib/bus";

type Props = {
  id: string; from: "dark" | "paper"; to: "dark" | "paper"; tint: "bone" | "amber";
  num: string; title: string; line: string; pops: string[]; fromLabel: string;
};

/** Coffee-Roaster-style scene change: layered clouds rise and white-out the scene, the next chapter title
 * pops out of them, clouds dissolve. Clouds are procedural canvas (no assets), transform/opacity only. */
export function Gate({ id, from, to, tint, num, title, line, pops, fromLabel }: Props) {
  const root = useRef<HTMLElement>(null);
  const cntRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!;
    const layers = [...el.querySelectorAll<HTMLCanvasElement>("canvas")];
    // Paint lazily: only when the gate is within ~2 screens of the viewport, one canvas per task, half-res on small screens.
    const sc = isMobile() ? 0.5 : 0.7;
    let painted = false;
    const paintOne = (i: number) => {
      if (i >= layers.length) return;
      drawCloudLayer(layers[i], 7 + i * 31 + (id === "g2" ? 100 : 0), TINTS[tint], 1 - i * 0.12, 1800, 560, sc);
      window.setTimeout(() => paintOne(i + 1), 60);
    };
    const io = new IntersectionObserver((es) => { if (!painted && es.some((e) => e.isIntersecting)) { painted = true; io.disconnect(); paintOne(0); } }, { rootMargin: "200% 0px 200% 0px" });
    // observe only after layout/pins have settled and the page has been idle for a moment (keeps first-load TBT low)
    const obs = window.setTimeout(() => io.observe(el), 3200);
    if (reduced) { el.classList.add("static"); return () => { clearTimeout(obs); io.disconnect(); }; }
    const mobile = isMobile();
    const ctx = gsap.context(() => {
      const vh = () => innerHeight;
      const cl = gsap.utils.toArray<HTMLElement>(".cl", el);
      const speeds = [0.0, 0.1, 0.2];
      cl.forEach((l, i) => gsap.set(l, { y: () => vh() * 1.05 }));
      gsap.set(".gate-b", { opacity: 0 });
      gsap.set(".gate-t > span", { yPercent: 115, scale: 0.94 });
      gsap.set(".gate-sub, .gate-num", { opacity: 0, y: 24 });
      gsap.set(".gpop", { scale: 0, opacity: 0 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el, start: "top top", end: mobile ? "+=150%" : "+=190%", scrub: 0.7, pin: ".gate-pin", anticipatePin: 1,
          onUpdate: (s) => { const p = s.progress; const cnt = cntRef.current; if (cnt) { const k = Math.min(1, Math.max(0, (p - 0.08) / 0.4)); cnt.textContent = String(Math.round(k * 100)).padStart(3, "0"); cnt.parentElement!.style.opacity = String(Math.max(0, Math.min(1, (p - 0.1) * 8, (0.54 - p) * 12))); } document.body.dataset.nav = p > 0.62 ? to : p > 0.2 ? "paper" : from; },
        },
      });
      cl.forEach((l, i) => {
        tl.to(l, { y: () => -vh() * (0.55 + (2 - i) * 0.08), duration: 0.38 - speeds[i], ease: "power1.inOut" }, speeds[i] * 0.4);
      });
      tl.set(".gate-a", { opacity: 0 }, 0.4).set(".gate-b", { opacity: 1 }, 0.4)
        .to(".gate-a .gate-hint", { opacity: 0, duration: 0.1 }, 0.1)
        .to(el.querySelector(".clouds"), { opacity: 0, duration: 0.26, ease: "power1.in" }, 0.5)
        .to(cl, { y: "-=140", duration: 0.5, stagger: 0.04 }, 0.4)
        .to(".gate-num", { opacity: 1, y: 0, duration: 0.12, ease: "power3.out" }, 0.42)
        .to(".gate-t > span", { yPercent: 0, scale: 1, duration: 0.22, ease: "back.out(1.5)", stagger: 0.04 }, 0.44)
        .to(".gate-sub", { opacity: 1, y: 0, duration: 0.14, ease: "power3.out" }, 0.6)
        .to(".gpop", { scale: 1, opacity: 1, duration: 0.14, ease: "back.out(2.4)", stagger: 0.05 }, 0.52);
    }, el);
    return () => { ctx.revert(); clearTimeout(obs); io.disconnect(); };
  }, [from, to, tint, id]);

  return (
    <section className={`gate gate-${id}`} ref={root} aria-label={`Next chapter: ${num} ${title}`}>
      <div className="gate-pin">
        <div className={`gate-a bgs bgs-${from}`}>
          {from === "dark" ? (<><img className="do-bgimg" src="/img/hills-amber.webp" alt="" loading="lazy" decoding="async" /><div className="do-bloom" style={{ opacity: 1 }} /><div className="grain" /><div className="vig" /></>) : <div className="grain light" />}
          <p className="gate-hint">{fromLabel}<i /></p>
        </div>
        <div className={`gate-b bgs bgs-${to}`}>
          {to === "dark" ? (<><div className="do-bloom amber2" style={{ opacity: 1 }} /><div className="grain" /><div className="vig" /></>) : <div className="grain light" />}
          <p className="gate-num">{num}</p>
          <h2 className="gate-t"><span>{title}</span></h2>
          <p className="gate-sub">{line}</p>
          {pops.map((p, i) => <span key={p} className={`gpop gpop-${i}`}>{p}</span>)}
        </div>
        <div className="clouds" aria-hidden="true">
          <p className="gate-cnt"><span>{fromLabel.includes("→") ? "" : "Scene change"} {num.slice(0, 2)}</span><b ref={cntRef}>000</b><span>%</span></p>
          {[0, 1, 2].map((i) => <div className={`cl cl-${i}`} key={i} style={{ ["--fill" as never]: TINTS[tint].top }}><canvas /><i className="fill" /></div>)}
        </div>
      </div>
    </section>
  );
}
