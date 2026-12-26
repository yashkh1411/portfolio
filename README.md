# Yash Khairwal — Portfolio

**Live recruiter portfolio: [portfolio-iota-lovat-25.vercel.app](https://portfolio-iota-lovat-25.vercel.app/)**

A motion-led, AI-assisted product portfolio. Real project captures are distinguished from simulated and illustrative experiences. PromptForge's 52→64 is the extension's own score on a historical local test; not a model-accuracy claim. SteadyNest uses historical rental app screenshots. DO and FinPulse X are browser simulations or illustrative studies, not live connected services.

## Run locally

No npm build is needed. From the repository root, run:

```bash
python -m http.server 8000
```

Open http://localhost:8000/. Do not double-click index.html because browser modules require HTTP. When WebGL is unavailable, the page uses a photographic fallback. Reduced-motion settings disable animation while keeping content usable.

## Project structure

- `index.html` — accessible recruiter-facing content and project evidence.
- `css/` — design system, cream/ivory editorial treatment, responsive layout and transitions.
- `js/` — Three.js water hero, zoom chapter portals, interactive examples and scroll-driven scenes.
- `assets/` — historical product captures, imagery, fonts and credits.
- `vendor/` — local browser libraries.

## Verification

Local browser checks on December 26, 2026 passed at 1440×900 desktop and 390×844 mobile, with reduced-motion fallback. Checked scene initialization, chapter zoom including project captures, PromptForge sample comparison, DO plan ready state, no horizontal overflow and no browser JS exceptions or failed local assets. Latest app release functionality and historical test counts are not asserted.
