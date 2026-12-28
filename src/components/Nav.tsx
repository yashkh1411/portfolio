import {useEffect,useRef,useState} from "react";
import {goto} from "../lib/smooth";
import {site} from "../lib/content";
const links=[{id:"work",label:"Work"},{id:"process",label:"Process"},{id:"skills",label:"Skills"},{id:"about",label:"About"},{id:"contact",label:"Contact"}];
export function Nav(){
 const [active,setActive]=useState("top"),[open,setOpen]=useState(false);
 const header=useRef<HTMLElement>(null),toggle=useRef<HTMLButtonElement>(null),nav=useRef<HTMLElement>(null);
 useEffect(()=>{
   let raf=0;
   const update=()=>{raf=0;const y=innerHeight*.45,sections=[...document.querySelectorAll<HTMLElement>("[data-nav-id]")];const hit=sections.find(e=>{const r=e.getBoundingClientRect();return r.top<=y&&r.bottom>y});const proof=document.querySelector<HTMLElement>(".trial-scene");const pr=proof?.getBoundingClientRect();const withinProof=pr&&pr.top<=y&&pr.bottom>y;const id=withinProof?((!proof?.dataset.phase||proof?.dataset.phase==="origin")?"top":"work"):(hit?.dataset.navId||"top");setActive(id);document.body.dataset.nav=hit?.dataset.theme||"paper"};
   const schedule=()=>{if(!raf)raf=requestAnimationFrame(update)};
   const media=matchMedia("(max-width:760px)");
   const closeWide=()=>{if(!media.matches)setOpen(false)};
   addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});media.addEventListener("change",closeWide);schedule();
   return()=>{cancelAnimationFrame(raf);removeEventListener("scroll",schedule);removeEventListener("resize",schedule);media.removeEventListener("change",closeWide)};
 },[]);
 useEffect(()=>{
   if(!open)return;
   const first=nav.current?.querySelector<HTMLElement>("a");
   const frame=requestAnimationFrame(()=>first?.focus());
   const outside=(e:PointerEvent)=>{if(!header.current?.contains(e.target as Node))setOpen(false)};
   document.addEventListener("pointerdown",outside);
   return()=>{cancelAnimationFrame(frame);document.removeEventListener("pointerdown",outside)};
 },[open]);
 const jump=(e:React.MouseEvent<HTMLAnchorElement>,id:string)=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();setOpen(false);goto("#"+id)};
 return <header className="reference-nav" ref={header} data-nav data-open={open}
   onKeyDown={e=>{if(open&&e.key==="Escape"){e.preventDefault();setOpen(false);toggle.current?.focus()}}}
   onBlur={e=>{if(open&&e.relatedTarget instanceof Node&&!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
   <a className="reference-brand" href="#top" onClick={e=>jump(e,"top")} aria-label={site.name}>Yash Khairwal<span>.</span></a>
   <a className="reference-quick-work" href="#work" onClick={e=>jump(e,"work")}>Work</a>
   <nav ref={nav} className="reference-links" aria-label="Primary" id="reference-navigation">
     {links.map(l=><a key={l.id} href={"#"+l.id} aria-current={active===l.id?"location":undefined} onClick={e=>jump(e,l.id)}>{l.label}</a>)}
     <a href={site.github} target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
   </nav>
   <button className="reference-menu" ref={toggle} aria-expanded={open} aria-controls="reference-navigation" onClick={()=>setOpen(v=>!v)}>{open?"Close":"Menu"}<span aria-hidden="true">{open?" ×":" +"}</span></button>
 </header>;
}
