import {useState} from "react";
import {site} from "../lib/content";
import {Terminal} from "./Desk";
type Mode="Profile"|"Terminal";
export function StudioWorkspace(){
 const [mode,setMode]=useState<Mode>("Profile");
 return <section className="studio-workspace atelier-workspace" id="about" data-theme="paper" data-nav-id="about" aria-labelledby="studio-workspace-title">
 <div className="atelier-workspace-light" aria-hidden="true"/>
 <div className="atelier-library">
  <aside className="library-sidebar">
    <h2 id="studio-workspace-title">About<span className="hallmark-heading-accent">.</span></h2>
    <p>AI-assisted product development and engineering practice.</p>
    <div role="tablist" aria-label="Workspace view">
    {(["Profile","Terminal"] as Mode[]).map(m=><button role="tab" key={m} id={"library-tab-"+m} aria-controls="library-panel" tabIndex={mode===m?0:-1} type="button" aria-selected={mode===m} onClick={()=>setMode(m)} onKeyDown={e=>{
      const next=(e.key==="ArrowRight"||e.key==="ArrowLeft")?(m==="Profile"?"Terminal":"Profile"):e.key==="Home"?"Profile":e.key==="End"?"Terminal":null;
      if(next){e.preventDefault();setMode(next);requestAnimationFrame(()=>document.getElementById("library-tab-"+next)?.focus())}
    }}>{m}</button>)}
    </div>
  </aside>
  <div className="library-main" id="library-panel" role="tabpanel" aria-labelledby={"library-tab-"+mode}>
   {mode==="Profile"?<div className="library-mode studio-detail-panel studio-profile-panel">
     <h3>I'm Yash<span className="hallmark-heading-accent">.</span></h3>
     <figure><img src="/img/hero-800.webp" srcSet="/img/hero-800.webp 800w, /img/hero-1600.webp 1600w" sizes="(min-width:1100px) 440px, (min-width:821px) 35vw, 88vw" width={800} height={1067} alt="Photograph of Yash Khairwal" loading="eager" decoding="async" fetchPriority="low" onError={e=>{const img=e.currentTarget;if(img.getAttribute("srcset")){img.removeAttribute("srcset");img.src="/img/hero-800.webp"}else if(!img.src.endsWith("/img/yash-studio-1122.webp"))img.src="/img/yash-studio-1122.webp"}}/></figure>
     <div><p>My background is B.Tech AI &amp; Data Science at GTBIT / GGSIPU. I work on AI-assisted product experiments, from problem briefs and interface iteration to local test captures and documented limitations.</p><p>I'm currently strengthening programming, debugging, APIs and testing fundamentals and looking for a paid internship in applied AI or software development.</p><div className="studio-profile-links"><a className="cv-download" href="/Yash-Khairwal-Resume-Website.pdf" download>Download CV <span aria-hidden="true">↓</span></a><a href={site.github} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a><a href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a></div></div>
   </div>:<div className="library-mode studio-terminal"><h3>Explore the workspace.</h3><Terminal active={true}/></div>}
  </div>
 </div>
 </section>;
}
