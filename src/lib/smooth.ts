import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

export let lenis: Lenis | null = null;
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const allowedIds = new Set(["top", "home", "work", "promptforge", "prompt-proof", "steadynest", "rental-gallery", "do", "finpulse", "fin-chart", "process", "skills", "rose", "about", "contact"]);
export function safeFragment(fragment: string): string | null {
  if (!fragment.startsWith("#")) return null;
  try {
    const raw = decodeURIComponent(fragment.slice(1));
    const id = raw === "trial-anchor" ? "promptforge" : raw;
    return allowedIds.has(id) ? id : null;
  } catch { return null; }
}

export function initSmooth() {
  if (reducedMotion() || window.matchMedia("(pointer: coarse)").matches) return null;
  lenis = new Lenis({ duration: .62, easing: t => 1 - Math.pow(1-t,4), smoothWheel: true, wheelMultiplier: 1 });
  (window as unknown as { __lenis: Lenis }).__lenis = lenis;
  lenis.on("scroll", ScrollTrigger.update);
  const instance = lenis, raf = (t: number) => instance.raf(t*1000);
  gsap.ticker.add(raf);
  const destroy = instance.destroy.bind(instance);
  instance.destroy = () => {
    gsap.ticker.remove(raf); destroy();
    if (lenis === instance) {
      lenis = null;
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    }
  };
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function goto(target: string | number | HTMLElement, offset = 0, immediate = false) {
  let dest: number | HTMLElement;
  let focusTarget: HTMLElement | null = null;
  let direct = false;
  const staticView = window.matchMedia("(max-width:820px),(prefers-reduced-motion: reduce)").matches;
  if (typeof target === "string") {
    const id = safeFragment(target);
    if (!id) return false;
    direct = ["work","process","skills","rose","about","contact","top","home"].includes(id);
    const element = document.getElementById(id);
    if (!element) return false;
    if (!immediate) {
      const hash = id === "top" || id === "home" ? "" : "#" + id;
      if (location.hash !== hash) history.pushState(null, "", location.pathname + location.search + hash);
    }
    if (id === "top" || id === "home") { dest = 0; focusTarget = document.querySelector(".aperture-cta"); }
    else if (id === "promptforge" || id === "steadynest") {
      const scene = document.querySelector<HTMLElement>(".trial-scene");
      focusTarget = document.querySelector(id === "promptforge" ? ".trial-prompt-heading h2" : ".trial-rental h2");
      const staticElement = document.getElementById(id === "promptforge" ? "prompt-proof" : "rental-gallery");
      if (staticView && staticElement) { dest = staticElement; offset = id === "steadynest" ? 78 : -80; direct = true; }
      else if (scene) { dest = scene.offsetTop + (scene.offsetHeight - innerHeight) * (id === "promptforge" ? .37 : .97); offset = 0; }
      else dest = element;
    } else {
      dest = element;
      focusTarget = element.querySelector<HTMLElement>("h2, h1, h3") || element.querySelector<HTMLElement>("header") || element;
      if (offset === 0 && id !== "work") offset = -82;
    }
  } else dest = target;

  const finish = () => {
    if (!focusTarget || immediate) return;
    if (!focusTarget.hasAttribute("tabindex")) focusTarget.setAttribute("tabindex", "-1");
    focusTarget.focus({preventScroll:true});
  };
  if (lenis && !reducedMotion()) {
    lenis.scrollTo(dest, { offset, duration: .62, immediate: immediate || direct, force: true, easing: t => 1-Math.pow(1-t,4), onComplete: finish });
    if(direct&&!immediate)requestAnimationFrame(finish);
  } else {
    const top = typeof dest === "number" ? dest + offset : dest.getBoundingClientRect().top + scrollY + offset;
    window.scrollTo({ top, behavior: reducedMotion() || immediate || direct ? "instant" : "smooth" });
    if (!immediate) window.setTimeout(finish, reducedMotion() || direct ? 0 : 600);
  }
  return true;
}
