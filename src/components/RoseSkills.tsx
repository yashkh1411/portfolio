import {useState} from "react";
import {goto} from "../lib/smooth";

const tracks=[
 {name:"Interfaces",tools:"React, TypeScript, WXT, Expo",proof:"PromptForge’s extension composer and SteadyNest’s Android screens.",href:"#promptforge"},
 {name:"Application data",tools:"Node.js, PostgreSQL, APIs",proof:"SteadyNest’s historical local API and database workflow.",href:"#steadynest"},
 {name:"Local AI",tools:"Python, Qwen, Whisper",proof:"ROSE’s local model and speech pipeline; FRIDAY uses a different role of the same model.",href:"#rose"},
 {name:"Versioning",tools:"Git, GitHub",proof:"This portfolio’s source, release history and documented changes.",href:"#about"}
];
export function RoseCase(){
 const [stage,setStage]=useState(0);
 const stages=[
  {name:"Request",body:"A typed request enters the native local desktop interface. Only one request is accepted at a time."},
  {name:"Route",body:"The engine separates ordinary requests from personal-data and action requests. Unsupported personal-data requests return an explicit limitation."},
  {name:"Respond",body:"Simple arithmetic can use deterministic code. An ordinary question can use local Qwen; ROSE and FRIDAY are roles of the same model."},
  {name:"Control",body:"The desktop bridge supports cancellation of its owned child process. External actions and inbox access are not enabled in this desktop prototype."}
 ];
 return <article className="rose-case" id="rose" aria-labelledby="rose-title" data-nav-id="work" data-theme="paper">
  <div className="rose-story"><p className="portfolio-status">Active local assistant prototype</p><h3 id="rose-title">ROSE /<br/>FRIDAY<span>.</span></h3><p>A private-first desktop assistant, designed to make conversational software accountable rather than mysterious.</p><p>My role: shaping the assistant's workflow, interface and permission boundaries with AI-assisted development; reviewing controlled local tests and the resulting limitations.</p>
  <div className="rose-proof"><h4>Recorded local test outcomes</h4><dl><dt>ROSE: arithmetic</dt><dd>Returned 12 for 7 + 5.</dd><dt>FRIDAY: technical explanation</dt><dd>Answered a general compiler question using local Qwen.</dd><dt>Personal inbox request</dt><dd>Reported unavailable, without reading an inbox.</dd><dt>Cancellation</dt><dd>Owned child stopped; no stale reply.</dd></dl><p>Earlier controlled desktop and bridge tests, not a live demo or a full current regression run.</p></div></div>
  <figure className="rose-exhibit" aria-labelledby="rose-diagram-label">
   <div className="rose-model" aria-hidden="true"><div className="rose-orbit rose-orbit-outer"/><div className="rose-orbit rose-orbit-inner"/><div className="rose-core"><span>ROSE</span><i/><span>FRIDAY</span></div><div className="rose-floor"/></div>
   <figcaption id="rose-diagram-label">Illustrated architecture, not actual app UI</figcaption>
   <div className="rose-stages" aria-label="Architecture stages">{stages.map((s,i)=><button key={s.name} type="button" aria-pressed={stage===i} onClick={()=>setStage(i)}>{s.name}</button>)}</div>
   <div className="rose-stage-detail" aria-live="polite"><h4>{stages[stage].name}</h4><p>{stages[stage].body}</p></div>
  </figure>
  <div className="rose-limits"><h4>Built and still developing</h4><p>Python, native Windows WebView2, local Qwen, Whisper transcription and optional offline Kokoro speech. Text desktop interaction and bounded bridge controls were tested; full voice integration and authorized connectors remain incomplete. No production service or autonomous account access.</p></div>
 </article>
}
export function Skills(){
 const [active,setActive]=useState(0);const track=tracks[active];
 return <section className="skills-exhibit" id="skills" data-theme="paper" data-nav-id="skills" aria-labelledby="skills-title">
 <header><h2 id="skills-title">Skills in practice<span>.</span></h2><p>Tools I have used in AI-assisted prototypes, and the foundations I am actively strengthening. Exposure is not independent mastery.</p></header>
 <div className="skills-layout">
  <div className="skills-plates"><h3>Used in AI-assisted projects</h3><div className="skills-buttons" aria-label="Explore technologies by project">{tracks.map((t,i)=><button key={t.name} type="button" aria-pressed={active===i} onClick={()=>setActive(i)}><strong>{t.name}</strong><span>{t.tools}</span></button>)}</div></div>
  <div className="skills-detail" aria-live="polite"><div className="skills-object" aria-hidden="true">{tracks.map((t,i)=><i key={t.name} data-active={active===i}/>)}</div><h3>{track.name}</h3><p className="skills-tools">{track.tools}</p><p>{track.proof}</p><a href={track.href} onClick={e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();goto(track.href)}}>Explore the project</a></div>
 </div>
 <div className="skills-learning"><h3>Currently strengthening</h3><ul><li>JavaScript and Python programming</li><li>SQL and API fundamentals</li><li>Independent debugging and testing</li><li>Git workflow and code explanation</li></ul></div>
 </section>
}