import { useEffect, useRef, useState } from 'react';
import { Stage } from './Stage';
import { goto } from '../lib/smooth';
import { site } from '../lib/content';
import type { HeroMode, HeroWorldController } from './HeroWorld';
import '../hero-world.css';

export function Hero() {
  const intro = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HeroWorldController | null>(null);
  const requestedMode = useRef<HeroMode>('core');
  const [mode, setMode] = useState<HeroMode>('core');
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let dead = false;
    const timer = window.setTimeout(async () => {
      try {
        const { mountHeroWorld } = await import('./HeroWorld');
        const host = stage.current?.querySelector<HTMLElement>('.stage');
        if (!dead && canvas.current && host) {
          world.current = mountHeroWorld(canvas.current, host, () => { if (!dead) setFailed(true); });
          world.current.setMode(requestedMode.current);
          setReady(true);
        }
      } catch { if (!dead) setFailed(true); }
    }, 220);
    return () => { dead = true; clearTimeout(timer); world.current?.dispose(); world.current = null; };
  }, []);
  useEffect(() => {
    stage.current?.querySelectorAll<HTMLElement>('.node, .out').forEach(element => {
      element.inert = mode === 'orbit';
      if (mode === 'orbit') element.setAttribute('aria-hidden', 'true');
      else element.removeAttribute('aria-hidden');
    });
  }, [mode]);
  const chooseMode = (next: HeroMode) => {
    requestedMode.current = next; setMode(next); world.current?.setMode(next);
  };
  return <section id="top" className="intro" ref={intro} data-theme="paper" data-nav-id="top">
    <div className="intro-topline" aria-hidden="true"/>
    <div className="intro-grid"><div className="intro-copy">
      <p className="eyebrow" aria-hidden="true"/>
      <h1 aria-label="Yash Khairwal — Making systems feel human."><span data-rise-wrap><span data-rise>I’m Yash.</span></span><span data-rise-wrap><span data-rise>Making systems</span></span><span data-rise-wrap><span data-rise>feel <span className="hallmark-heading-accent">human.</span></span></span></h1>
      <p className="intro-description" data-fade>I turn ideas into tested product experiences, using AI as a tool while building my engineering skill.</p>
      <div className="intro-actions" data-fade><button className="btn btn-ink" onClick={() => goto('#trial-anchor')}>Explore selected work <i>↘</i></button><a href={site.github} target="_blank" rel="noreferrer" className="text-link">On GitHub ↗</a></div>
    </div>
    <div className={'core-study hero-world '+mode+(ready&&!failed?' is-ready':'')+(failed?' has-fallback':'')} ref={stage} data-fade>
      <div className="study-top" aria-hidden="true"/>
      <div className="hw-fallback" aria-hidden="true"><img src="/assets/solar/earth.webp" alt="" /></div>
      <Stage><canvas ref={canvas} className="sphere-canvas" aria-hidden="true" /></Stage>
      <p className="sr-only" aria-live="polite">{failed ? 'Select a project to inspect its output.' : mode==='core' ? 'An idea at the core. Select a project to follow its connections and output.' : 'The same core unfolds into three connected tracks for DO, FinPulse X and SteadyNest.'}</p>
      <div className="hw-orbit-key" aria-hidden="true"/>
      <div className="study-bottom"><div role="group" aria-label="Hero visual"><button type="button" aria-pressed={mode==='core'} onClick={()=>chooseMode('core')}>Core</button><button type="button" aria-pressed={mode==='orbit'} onClick={()=>chooseMode('orbit')}>Orbit</button></div></div>
    </div></div>
  </section>;
}
