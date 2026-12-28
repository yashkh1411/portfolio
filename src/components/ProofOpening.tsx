import {useEffect,useRef} from "react";
import {goto} from "../lib/smooth";
import {site} from "../lib/content";

/** The live reflection uses the position of the real proof plane, not a composited UI image. */
function AtelierSurface(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current;if(!canvas||matchMedia("(prefers-reduced-motion: reduce),(max-width:820px)").matches)return;
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const proof=new Image();proof.src="/trial/pf-final-2x.jpg";
  let raf=0,last=0,visible=true,activeUntil=0;const invalidate=()=>{activeUntil=performance.now()+900;schedule()};const started=performance.now();const motion=matchMedia("(prefers-reduced-motion: reduce),(max-width:820px)");const schedule=()=>{if(!raf&&visible&&!document.hidden&&!motion.matches)raf=requestAnimationFrame(draw)};
  const draw=(now:number)=>{
   raf=0;if(!visible||document.hidden||motion.matches)return;if(now-last<50){schedule();return}last=now;
   const box=canvas.getBoundingClientRect(),plane=document.querySelector<HTMLElement>(".trial-proof-image"),scene=document.querySelector<HTMLElement>(".trial-scene");
   if(!plane||!scene||!box.width||!box.height)return;
   const paper=Number(getComputedStyle(scene).getPropertyValue("--paper-q"))||0;const alpha=(Number(getComputedStyle(scene).getPropertyValue("--hero-o"))||0)*(.45+.55*paper);
   const dpr=Math.min(devicePixelRatio,1.15),w=box.width,h=box.height;
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);if(alpha<.01)return;
   const r=plane.getBoundingClientRect(),cx=r.left-box.left+r.width/2,base=Math.max(3,Math.min(h*.32,r.bottom-box.top+4)),half=r.width*.52;
   const age=(now-started)/1000;
   ctx.globalAlpha=alpha*.28;const halo=ctx.createRadialGradient(cx,base,0,cx,base,half);halo.addColorStop(0,"#241f16");halo.addColorStop(.55,"#574b373b");halo.addColorStop(1,"#574b3700");
   ctx.save();ctx.translate(cx,base);ctx.scale(1,.14);ctx.translate(-cx,-base);ctx.fillStyle=halo;ctx.fillRect(cx-half,base-half,half*2,half*2);ctx.restore();
   if(proof.complete&&proof.naturalWidth){
    const depth=Math.min(h-base,r.height*.92);for(let y=0;y<depth;y+=6){const wave=paper*(Math.sin(y*.14-age*1.7)*2.8+Math.sin(y*.042+age*.8)*3);const fade=(1-y/depth)**1.55;
     ctx.globalAlpha=alpha*fade*.39;const sy=Math.max(0,proof.naturalHeight-1-y/depth*proof.naturalHeight);
     ctx.drawImage(proof,0,sy,proof.naturalWidth,Math.max(1,proof.naturalHeight/depth*6),cx-half+wave,base+y,half*2-wave*.35,6.4);
    }
   }
   for(let i=0;i<4&&paper>.05;i++){const q=(age*.27+i*.225)%1;ctx.globalAlpha=alpha*(1-q)*.16;ctx.strokeStyle=i%2?"#fff8e4":"#d3b58b";ctx.lineWidth=1.1;ctx.beginPath();ctx.ellipse(cx,base+q*8,half*(.22+q*.88),3+q*15,0,0,Math.PI*2);ctx.stroke()}
   ctx.globalAlpha=1;if(paper>.05&&alpha>.01&&now<activeUntil)schedule();
  };
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)schedule();else{cancelAnimationFrame(raf);raf=0}});observer.observe(canvas);proof.addEventListener("load",schedule);addEventListener("scroll",invalidate,{passive:true});addEventListener("resize",invalidate,{passive:true});document.addEventListener("visibilitychange",schedule);motion.addEventListener("change",schedule);schedule();return()=>{cancelAnimationFrame(raf);observer.disconnect();proof.removeEventListener("load",schedule);removeEventListener("scroll",invalidate);removeEventListener("resize",invalidate);document.removeEventListener("visibilitychange",schedule);motion.removeEventListener("change",schedule)};
 },[]);
 return <canvas ref={ref} className="atelier-water-reflection" aria-hidden="true"/>;
}
export function ProofOpening(){
 const inspect=()=>goto("#work");
 return <div className="proof-opening atelier-opening" id="home" aria-label="Yash Khairwal, selected software and AI work">
  <div className="opening-architecture" aria-hidden="true"/><div className="opening-light" aria-hidden="true"/>
  <div className="atelier-luminous-seam" aria-hidden="true"/><AtelierSurface/><svg className="atelier-route-thread" viewBox="0 0 1440 820" preserveAspectRatio="none" aria-hidden="true"><path d="M1440 660 C1250 630 1130 700 930 718 S510 711 -60 815" pathLength="1"/></svg><div className="paper-aperture" aria-hidden="true"><div className="paper-dark"/><div className="paper-floor"/><div className="paper-wall paper-wall-left"/><div className="paper-bevel paper-bevel-left"/><div className="paper-edge"/><div className="paper-wall paper-wall-right"/><div className="paper-right-line"/></div><div className="aperture-identity" aria-hidden="true"><strong className="aperture-name"><span>Yash</span><span>Khairwal<em>.</em></span></strong><p>Making systems <em>feel human.</em><small>AI-assisted product development · seeking a paid internship</small></p></div>
  <div className="opening-heading"><h1>Yash<br/>Khairwal<span>.</span></h1><p>Making systems <em>feel human.</em></p><div className="atelier-role">AI-assisted product development · seeking a paid internship</div><button className="atelier-explore" type="button" onClick={inspect}>Quick work overview <span aria-hidden="true">↗</span></button></div>
  <div className="opening-proof-label" aria-hidden="true"><span>01 / Local product evidence</span><strong>PromptForge</strong></div><div className="opening-actions"><button className="aperture-cta" type="button" onClick={inspect}>Quick work overview <span aria-hidden="true">↗</span></button><a href="#promptforge" onClick={e=>{e.preventDefault();goto("#promptforge")}}>View proof film <span aria-hidden="true">↓</span></a></div><figure className="opening-mobile-proof"><img src="/trial/pf-final-2x.jpg" width={2000} height={1120} alt="Actual PromptForge local composer test"/><figcaption>PromptForge · local test capture</figcaption></figure>
 </div>
}
