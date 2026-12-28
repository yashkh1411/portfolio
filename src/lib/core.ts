// Shared geometry of the 3D core, in CSS px relative to the stage centre, so the SVG data-flow lines
// plug into the sphere's actual (cursor-offset) position.
export const core = { ox: 0, oy: 0, r: 120, pulse: 0 };
export const pulseCore = () => { core.pulse = 1; };
