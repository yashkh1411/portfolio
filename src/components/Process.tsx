import {useEffect,useRef} from "react";
import {goto} from "../lib/smooth";
export function Process(){
 const root=useRef<HTMLElement>(null);
 useEffect(()=>{const el=root.current;if(!el)return;let raf=0;const update=()=>{raf=0;const q=Math.min(1,Math.max(0,-el.getBoundingClientRect().top/Math.max(1,el.offsetHeight-innerHeight)));el.style.setProperty("--process-q",String(q));};const schedule=()=>{if(!raf)raf=requestAnimationFrame(update)};addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});schedule();return()=>{cancelAnimationFrame(raf);removeEventListener("scroll",schedule);removeEventListener("resize",schedule)}},[]);
 return <section className="atelier-process" id="process" ref={root} data-theme="paper" data-nav-id="process" aria-labelledby="proc-h">
  <div className="process-gallery-stage"><div className="process-luminous-wall" aria-hidden="true"/>
   <header><h2 id="proc-h">From brief to build.<br/><span className="hallmark-heading-accent">A product, end to end.</span></h2><p>A real example from PromptForge: defining the question, designing the interaction, checking the result.</p></header>
   <div className="process-flow">
    <article className="material-step step-brief"><div className="material-sheet"><b>Brief.</b><p>Make weak prompts clearer without sending them automatically.</p><i/><i/><i/></div><h3>Brief</h3><p>Define the problem.</p></article>
    <article className="material-step step-prototype"><div className="material-sheet"><img width={2000} height={1120} loading="lazy" decoding="async" src="/trial/pf-weak-2x.jpg" alt="Actual local PromptForge before screenshot"/><b>Before · 52</b></div><h3>Prototype</h3><p>Inspect the original composer.</p></article>
    <article className="material-step step-test"><div className="material-sheet"><b>Review.</b><ul><li>✓ Compare the same prompt.</li><li>✓ Review before sending.</li><li>✓ Capture the result.</li></ul></div><h3>Test</h3><p>Local comparison, not a benchmark.</p></article>
    <article className="material-step step-proof"><button className="material-proof" onClick={()=>goto("#promptforge")}><img width={2000} height={1120} loading="lazy" decoding="async" src="/trial/pf-final-2x.jpg" alt="Actual local PromptForge after screenshot, score 64"/><span>Inspect real capture ↗</span></button><h3>Proof</h3><p>64 on its own local score.</p></article>
   </div><p className="process-source">Reconstructed workflow from historical local product evidence.</p>
  </div>
 </section>
}
