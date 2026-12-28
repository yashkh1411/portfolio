import {goto} from "../lib/smooth";
import {site} from "../lib/content";
import {RoseCase} from "./RoseSkills";

function InternalLink({href,children}:{href:string,children:React.ReactNode}) {
 return <a href={href} onClick={e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();goto(href)}}>{children}</a>;
}
export function Index(){
 return <section className="work-index recruiter-work" id="work" data-theme="paper" data-nav-id="work" aria-labelledby="work-title">
   <header className="recruiter-heading"><span className="recruiter-kicker">Three local prototypes</span><h2 id="work-title">Selected work<span className="hallmark-heading-accent">.</span></h2><p>AI-assisted product development, from problem framing through interface iteration and local verification. I'm seeking a paid internship in applied AI or software development.</p><nav className="case-jumps" aria-label="Local prototype chapters"><InternalLink href="#promptforge">PromptForge</InternalLink><InternalLink href="#steadynest">SteadyNest</InternalLink><InternalLink href="#rose">ROSE / FRIDAY</InternalLink><a className="cv-download" href="/Yash-Khairwal-Resume-Website.pdf" download>Download CV <span aria-hidden="true">↓</span></a></nav></header>
   <div className="recruiter-cases">
     <article className="recruiter-case" aria-labelledby="pf-case">
       <span className="case-status">Historical local extension</span><h3 id="pf-case">PromptForge<span>.</span></h3><p className="case-summary">Make a weak prompt clearer without sending it for the user.</p>
       <figure className="case-proof"><img src="/trial/pf-final-2x.jpg" width={2000} height={1120} loading="lazy" decoding="async" alt="Actual local PromptForge composer shows an improved prompt and a score of 64."/><figcaption>Cropped local test capture: its own score rose from 52 to 64.</figcaption></figure>
       <dl><dt>My work</dt><dd>Framed the workflow, iterated on the composer with AI-assisted development, and reviewed the local before/after capture.</dd><dt>Interaction</dt><dd>Draft → local score → optional rewrite → user review before sending.</dd><dt>Technical evidence</dt><dd>Historical WXT Chrome MV3 build and typecheck passed; Nov 11 local commit records 484/486 tests passing with two score regressions (not rerun for this portfolio). Local fixture captured no Send action.</dd><dt>Limit</dt><dd>One local example; not an external quality benchmark or a shipped-product claim.</dd></dl>
       <InternalLink href="#promptforge">Inspect the original capture <span aria-hidden="true">↗</span></InternalLink>
     </article>
     <article className="recruiter-case" aria-labelledby="sn-case">
       <span className="case-status">Historical Android prototype</span><h3 id="sn-case">SteadyNest<span>.</span></h3><p className="case-summary">Help renters discover and inspect available homes.</p>
       <figure className="case-proof case-phone"><img src="/trial/sn-04-listing-detail.jpg" width={1080} height={2400} loading="lazy" decoding="async" alt="Actual historical Android rental listing screen with sample property details."/><figcaption>Cropped listing preview; inspect the full local emulator capture.</figcaption></figure>
       <dl><dt>My work</dt><dd>Framed the rental flow, iterated the interface with AI-assisted development, and inspected the historical emulator screens.</dd><dt>Interaction</dt><dd>Discovery → listing details → general guidance. The portfolio map is illustrative.</dd><dt>Technical evidence</dt><dd>Historical Expo Android development build, Metro/API/Postgres workflow, and local emulator captures. The local Tira API returned 200 after a schema fix, following a prior 502.</dd><dt>Limit</dt><dd>Prototype evidence, not live listings, verified transactions, or deployed production infrastructure. Google/OTP and other integrations were incomplete or unverified in the historical emulator environment.</dd></dl>
       <InternalLink href="#steadynest">Inspect the emulator captures <span aria-hidden="true">↗</span></InternalLink>
     </article>
   </div>
   <RoseCase/><aside className="recruiter-concepts" aria-label="Additional concept demonstrations"><span className="recruiter-kicker">Concept studies, not deployed products</span><div><InternalLink href="#do">DO · simulated human approval</InternalLink><InternalLink href="#finpulse">FinPulse · sample data flow</InternalLink></div></aside>
   <div className="recruiter-contact"><p>Want to discuss a project or an internship?</p><a className="cv-download" href="/Yash-Khairwal-Resume-Website.pdf" download>Download CV <span aria-hidden="true">↓</span></a><a href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a><a href={site.github} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a></div>
 </section>;
}
