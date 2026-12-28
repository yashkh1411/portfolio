// Procedural paper-clouds, drawn once to canvas (no image assets). Soft, alpha-faded puffs in three passes
// (underside shade, body, lit top) over a solid body so the layer fully covers once translated up.
function rng(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

export type CloudTint = { top: string; mid: string; shade: string; hi: string };
export const TINTS: Record<string, CloudTint> = {
  bone:  { top: "#fbf7ee", mid: "#efe6d4", shade: "#bfae93", hi: "#ffffff" },
  amber: { top: "#fde8c8", mid: "#f4cf9b", shade: "#c4622d", hi: "#fff6e6" },
};

export function drawCloudLayer(c: HTMLCanvasElement, seed: number, tint: CloudTint, puff = 1, w = 1800, h = 560, s = 1) {
  c.width = Math.round(w * s); c.height = Math.round(h * s);
  const g = c.getContext("2d")!; const r = rng(seed); g.scale(s, s);
  g.clearRect(0, 0, w, h);
  const base = h * 0.5;
  const body = g.createLinearGradient(0, base, 0, h);
  body.addColorStop(0, tint.mid); body.addColorStop(1, tint.top);
  g.fillStyle = body; g.fillRect(0, base + 70, w, h);
  const soft = (x: number, y: number, rad: number, hex: string, a: number) => {
    const [R, G, B] = rgb(hex); const gr = g.createRadialGradient(x, y, rad * 0.04, x, y, rad);
    gr.addColorStop(0, `rgba(${R},${G},${B},${a})`); gr.addColorStop(0.5, `rgba(${R},${G},${B},${a * 0.6})`); gr.addColorStop(1, `rgba(${R},${G},${B},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 6.2832); g.fill();
  };
  const n = Math.round(46 * puff);
  const pts = Array.from({ length: n }, (_, i) => ({ x: (i / (n - 1)) * (w + 300) - 150 + (r() - 0.5) * 60, y: base + 20 - r() * 70 + (r() - 0.3) * 50, rad: (120 + r() * 150) * (0.75 + puff * 0.3) }));
  pts.forEach((p) => soft(p.x, p.y + p.rad * 0.34, p.rad * 1.02, tint.shade, 0.30));          // underside shade
  pts.forEach((p) => soft(p.x, p.y, p.rad, tint.mid, 0.95));                                  // body
  pts.forEach((p) => soft(p.x - p.rad * 0.1, p.y - p.rad * 0.3, p.rad * 0.78, tint.top, 0.9)); // lit top
  for (let i = 0; i < n * 2; i++) { const x = r() * w, rad = 40 + r() * 90; soft(x, base - 60 + r() * 110, rad, tint.hi, 0.55); } // highlights
  for (let i = 0; i < n; i++) { const x = r() * w, rad = 30 + r() * 60; soft(x, base + 30 + r() * 60, rad, tint.shade, 0.12); } // inner folds
}
