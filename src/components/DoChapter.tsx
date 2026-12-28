import {useEffect,useRef,useState} from "react";
import {goto} from "../lib/smooth";
const stages=["Intent","Plan","Review","Approve"];
const notes=["Create a simple rental-search plan.","Break it into preferences, discovery and comparison.","Inspect the proposed steps before accepting.","Approve a local example, with no external action."];
export function DoChapter(){
 const ref=useRef<HTMLElement>(null),timer=useRef<number>(0);
 const [state,setState]=useState<"review"|"running"|"done">("review");
 const [progress,setProgress]=useState(0);
 const [step,setStep]=useState(2);
 useEffect(()=>{const el=ref.current;if(!el)return;let raf=0;const update=()=>{raf=0;const p=Math.min(1,Math.max(0,-el.getBoundingClientRect().top/Math.max(1,el.offsetHeight-innerHeight)));el.style.setProperty("--do-q",String(p));setProgress(p);};const schedule=()=>{if(!raf)raf=requestAnimationFrame(update)};addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});schedule();return()=>{cancelAnimationFrame(raf);clearTimeout(timer.current);removeEventListener("scroll",schedule);removeEventListener("resize",schedule)}},[]);
 const open=()=>{const el=ref.current;if(el)goto(el.offsetTop+(el.offsetHeight-innerHeight)*.84)};
 const approve=()=>{setStep(3);setState("running");timer.current=window.setTimeout(()=>setState("done"),950)};
 const staticView=matchMedia("(prefers-reduced-motion: reduce),(max-width:820px)").matches;
 const active=progress>.46||staticView;
 return <section id="do" className="action-exhibit atelier-action" ref={ref} data-nav-id="work" data-theme="paper" aria-label="DO, a conceptual task orchestration prototype">
  <div className="action-stage"><div className="atelier-portal" aria-hidden="true"><div className="portal-opening"/><div className="portal-D">D</div><div className="portal-O">O</div></div>
   <svg className="atelier-ribbon" viewBox="0 0 1440 820" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="ribbon-material"><stop offset="0%" stopColor="#b94b23"/><stop offset="65%" stopColor="#E75D2A"/><stop offset="100%" stopColor="#ff8d46"/></linearGradient></defs><path className="ribbon-shadow" d="M-70 550 C270 560 400 564 590 430 S1000 335 1510 290"/><path className="ribbon-move" pathLength="1" d="M-70 540 C270 550 400 554 590 420 S1000 325 1510 280"/></svg>
   <div className="action-intro" inert={active}><h2><span>AI can answer.</span><span className="hallmark-heading-accent">But can it build?</span></h2><p>An assistant makes its next move visible before it acts.</p><button onClick={open} type="button">Explore prototype ↗</button></div>
   <div className="action-proof atelier-workflow" inert={!active}>
    <header className="workflow-heading"><h3>Intent to<br/><span className="hallmark-heading-accent">outcome.</span></h3><p>A request becomes a plan you can inspect, revise and approve.</p></header>
    <div className="workflow-slab">
     {state==="done"?<div className="workflow-result" aria-live="polite"><span className="result-mark" aria-hidden="true">✓</span><div><h4>Simulation complete.</h4><p>Example checklist created: preferences, discovery, comparison. No external actions were taken.</p></div><button onClick={()=>{setStep(2);setState("review")}}>Replay ↺</button></div>:<>
     <div className="workflow-request"><span>Example intent</span><strong>Create a rental-search plan.</strong><span className="workflow-status">{state==="running"?"Simulating":"Needs review"}</span></div>
     <ol className="workflow-steps" aria-label="Prototype planning stages">{stages.map((s,i)=><li key={s}><button type="button" aria-current={step===i?"step":undefined} onClick={()=>setStep(i)} disabled={state==="running"}><span>{s}</span><i aria-hidden="true"/></button></li>)}</ol>
     <div className="workflow-detail" aria-live="polite"><div className="workflow-plan"><p>{notes[step]}</p><ol><li>Set location and budget</li><li>Compare example options</li><li>Prepare a local shortlist</li></ol></div><button className="workflow-approve" disabled={state==="running"} onClick={approve}>{state==="running"?"Working…":"Approve example ↗"}</button></div>
     </>}
    </div><p className="workflow-honesty">Concept demo · simulated actions only.</p>
   </div>
  </div>
 </section>
}
