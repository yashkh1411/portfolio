import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "../lib/content";
gsap.registerPlugin(ScrollTrigger);

export function Takeover(){
 const root=useRef<HTMLElement>(null);
 useEffect(()=>{
  const media=gsap.matchMedia();
  media.add("(min-width: 761px) and (prefers-reduced-motion: no-preference)",()=>{
   const ctx=gsap.context(()=>{
    gsap.fromTo(".ps-name-art",{y:26},{y:-10,ease:"none",scrollTrigger:{trigger:root.current,start:"top bottom",end:"top 12%",scrub:true}});
    gsap.fromTo(".ps-person",{y:28,scale:.985},{y:0,scale:1,ease:"none",scrollTrigger:{trigger:root.current,start:"top bottom",end:"top 8%",scrub:true}})
   },root);
   return()=>ctx.revert()
  });
  return()=>media.revert()
 },[]);
 return <section id="contact" className="portrait-signoff portrait-new" data-theme="dark" data-nav-id="contact" ref={root} aria-labelledby="ps-title">
   <div className="ps-scene-new">
     <div className="ps-depth" aria-hidden="true"/>
     <h2 className="ps-name-art" id="ps-title"><span>Yash</span><span>Khairwal<span className="hallmark-heading-accent">.</span></span></h2>
     <figure className="ps-person"><img src="/img/yash-studio-1122.webp" width={1122} height={1402} alt="Original black-and-white profile portrait of Yash Khairwal" loading="lazy" decoding="async"/></figure>
     <div className="ps-conversation">
       <h3>Conversation<span className="hallmark-heading-accent">.</span></h3>
       <div className="ps-actions"><a className="ps-primary" href={site.linkedin} target="_blank" rel="noopener noreferrer">Say hello on LinkedIn <i aria-hidden="true">↗</i></a><a className="ps-secondary" href={site.github} target="_blank" rel="noopener noreferrer">Explore my GitHub <span aria-hidden="true">↗</span></a></div>
     </div>
   </div>
 </section>
}
