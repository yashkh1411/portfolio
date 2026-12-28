// Shared, framework-free state: pointer (smoothed) + capability flags.
export const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const coarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
export const isMobile = () => window.innerWidth < 820;

export const pointer = { x: 0, y: 0, nx: 0, ny: 0, sx: 0, sy: 0, snx: 0, sny: 0, moved: false };

if (typeof window !== "undefined") {
  pointer.x = window.innerWidth / 2; pointer.y = window.innerHeight / 2;
  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX; pointer.y = e.clientY;
    pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ny = (e.clientY / window.innerHeight) * 2 - 1;
    pointer.moved = true;
  }, { passive: true });
}

/** Called once per frame by the GSAP ticker so every consumer reads one smoothed value. */
export function stepPointer(k = 0.085) {
  pointer.sx += (pointer.x - pointer.sx) * k;
  pointer.sy += (pointer.y - pointer.sy) * k;
  pointer.snx += (pointer.nx - pointer.snx) * k;
  pointer.sny += (pointer.ny - pointer.sny) * k;
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
