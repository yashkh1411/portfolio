import { useEffect, useRef, useState } from "react";
import { ProofOpening } from "./ProofOpening";
import { SteadyAtlas } from "./SteadyAtlas";
import { goto } from "../lib/smooth";
import "../trial.css";

const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const ease=(x:number)=>{const t=clamp(x);return t*t*(3-2*t)};
const screens=[
  {src:"/trial/sn-01-login.jpg",name:"Sign-in screen",alt:"Historical SteadyNest login screen with no credentials entered"},
  {src:"/trial/sn-03-tenant-discovery-list.jpg",name:"Rental discovery",alt:"Historical tenant rental discovery list"},
  {src:"/trial/sn-04-listing-detail.jpg",name:"Listing detail",alt:"Historical rental listing detail"},
  {src:"/trial/sn-06-tira-chat.jpg",name:"Tira guidance",alt:"Historical Tira guidance conversation concept"},
];

export function MotionTrial(){
  const root=useRef<HTMLElement>(null),clip=useRef<HTMLVideoElement>(null),promptClip=useRef<HTMLVideoElement>(null);
  const swipe=useRef<{x:number,y:number}|null>(null);
  const [selected,setSelected]=useState(2);
  const [film,setFilm]=useState(false); const [rentalError,setRentalError]=useState("");const [promptError,setPromptError]=useState("");
  const failRental=()=>{setRentalError("The local demo could not play. The captured still is available; try Play local demo again.");setFilm(false)};
  const failPrompt=()=>{setPromptError("The local capture could not play. Before and After stills remain available; try Play capture again.");setPromptFilm(false)};
  const reduced=useRef(false);
  const [before,setBefore]=useState(false);
  const [promptFilm,setPromptFilm]=useState(false); const [rentalReady,setRentalReady]=useState(false);
  const choose=(i:number)=>{setFilm(false);setRentalError("");setSelected((i+screens.length)%screens.length)};
  const advance=(n:number)=>choose(selected+n);
  useEffect(()=>{
    const el=root.current;if(!el)return;
    let raf=0,prev=-1,staticApplied=false,rentalLoaded=false;const pLayer=el.querySelector<HTMLElement>(".trial-prompt"),sLayer=el.querySelector<HTMLElement>(".trial-rental"),origin=el.querySelector<HTMLElement>(".trial-original"),controls=el.querySelector<HTMLElement>(".trial-proof-controls"),fanLayer=el.querySelector<HTMLElement>(".trial-phone-fan"),galleryControls=el.querySelector<HTMLElement>(".trial-controls"),skip=el.querySelector<HTMLElement>(".trial-skip");
    const media=matchMedia("(prefers-reduced-motion: reduce), (max-width: 820px)"); const mobileMotion=matchMedia("(max-width: 820px) and (prefers-reduced-motion: no-preference)");
    const update=()=>{
      raf=0;reduced.current=media.matches;
      const r=el.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,el.offsetHeight-innerHeight));
      if(Math.abs(p-prev)<.0002&&!media.matches)return;prev=p;

      if(media.matches){
        if(!staticApplied){staticApplied=true;el.dataset.phase="static";el.dataset.atlasPhase="static";el.dataset.carouselReady="true";
        const vars:Record<string,number>={"--trial-p":p,"--paper-q":0,"--hero-o":1,"--core-o":1,"--card-q":1,"--card-o":1,"--pf-title":1,"--pf-exit":0,"--rent-o":1,"--route-q":1,"--phone-o":1,"--fan-q":1,"--gallery-o":1,"--atlas-intro-o":1,"--atlas-detail-o":0};
        for(const [k,v] of Object.entries(vars))el.style.setProperty(k,String(v));
        for(const layer of [pLayer,sLayer,origin,controls,fanLayer,galleryControls,skip])if(layer)layer.inert=false;}
        el.dataset.mobileMotion=String(mobileMotion.matches);
        if(mobileMotion.matches){
          const track=el.querySelector<HTMLElement>(".mobile-atlas-track"),stage=el.querySelector<HTMLElement>(".mobile-atlas-stage"),map=el.querySelector<HTMLElement>(".steady-atlas");
          const entry=(node:HTMLElement|null)=>node?ease((innerHeight*.94-node.getBoundingClientRect().top)/Math.max(1,innerHeight*.58)):1;
          const heroRect=origin?.getBoundingClientRect(),hero=heroRect?clamp(-heroRect.top/Math.max(1,heroRect.height*.72)):0;
          let route=0;if(track&&stage){route=clamp((84-track.getBoundingClientRect().top)/Math.max(1,track.offsetHeight-stage.offsetHeight))}
          const near=map&&map.getBoundingClientRect().top<innerHeight+150&&map.getBoundingClientRect().bottom>-150;
          el.style.setProperty("--mobile-hero-p",String(hero));el.style.setProperty("--mobile-proof-p",String(entry(pLayer?.querySelector<HTMLElement>(".trial-proof-image")||null)));el.style.setProperty("--mobile-phone-p",String(entry(fanLayer)));el.style.setProperty("--mobile-route-p",String(route));el.style.setProperty("--mobile-intro-o",String(track?ease((track.getBoundingClientRect().top-84)/80):1));
          if(near)el.dispatchEvent(new CustomEvent("atlas-motion",{detail:route}));
        }else el.dispatchEvent(new CustomEvent("atlas-motion",{detail:1}));return;
      }
      staticApplied=false;el.dataset.mobileMotion="false";el.dataset.phase=p<.12?"origin":p<.5?"prompt":"rental";el.dataset.atlasPhase=p<.775?"map":"gallery";el.dataset.carouselReady=String(p>.94);
      if(!rentalLoaded&&p>.36&&r.bottom>0&&r.top<innerHeight){rentalLoaded=true;setRentalReady(true)};
      const q=ease((p-.02)/.20),paper=ease((p-.012)/.11),card=ease((p-.16)/.18),pfOut=ease((p-.45)/.15),hero=1-ease((p-.14)/.11);
      const rent=ease((p-.46)/.125),route=clamp((p-.48)/.31),fan=ease((p-.70)/.18),phone=ease((p-.70)/.06),gallery=ease((p-.83)/.11),proof=ease((p-.235)/.06)*(1-pfOut);
      const intro=ease((p-.495)/.035)*(1-ease((p-.575)/.035));const detail=ease((p-.602)/.038)*(1-ease((p-.71)/.04));
      const vars:Record<string,number>={"--atlas-intro-o":intro,"--atlas-detail-o":detail,"--trial-p":p,"--core-q":q,"--paper-q":paper,"--hero-o":hero,"--core-o":1-ease((p-.19)/.15),"--card-q":card,"--card-o":ease((p-.095)/.13)*(1-pfOut),"--pf-title":proof,"--pf-exit":pfOut,"--rent-o":rent,"--route-q":route,"--phone-o":phone,"--fan-q":fan,"--gallery-o":gallery};
      for(const [k,v] of Object.entries(vars))el.style.setProperty(k,String(v));
      el.dispatchEvent(new CustomEvent("atlas-motion",{detail:route}));
      if(origin)origin.inert=hero<.85;
      if(pLayer)pLayer.inert=proof<.85;
      if(controls)controls.inert=proof<.85;
      if(sLayer)sLayer.inert=rent<.75;
      if(fanLayer)fanLayer.inert=gallery<.95;
      if(galleryControls)galleryControls.inert=gallery<.95;
      if(skip)skip.inert=gallery<.95;
    };
    const schedule=()=>{if(!raf)raf=requestAnimationFrame(update)};
    addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});media.addEventListener("change",schedule);mobileMotion.addEventListener("change",schedule);const rental=el.querySelector(".trial-rental");const observer=new IntersectionObserver(([entry])=>{if(media.matches&&entry.isIntersecting)setRentalReady(true)},{rootMargin:"120px"});if(rental)observer.observe(rental);schedule();
    return()=>{removeEventListener("scroll",schedule);removeEventListener("resize",schedule);media.removeEventListener("change",schedule);mobileMotion.removeEventListener("change",schedule);observer.disconnect();cancelAnimationFrame(raf)};
  },[]);
  useEffect(()=>{if(film){clip.current?.play().catch(failRental)}else clip.current?.pause()},[film]);
  useEffect(()=>{if(promptFilm)promptClip.current?.play().catch(failPrompt);else promptClip.current?.pause()},[promptFilm]);
  const displayScreens=[0,1,2,3].filter(i=>i!==selected);
  return <section className="trial-scene" ref={root} aria-label="Motion experiment using genuine historical product evidence">
    <div className="trial-anchor" id="trial-anchor" aria-hidden="true"/><div className="trial-anchor prompt-anchor" id="promptforge" aria-hidden="true"/><div className="rental-anchor" id="steadynest" aria-hidden="true"/>
    <div className="trial-viewport">
      <div className="trial-original"><ProofOpening/></div>
      <div className="trial-prompt" id="prompt-proof">
        <div className="trial-prompt-heading"><h2>PromptForge<span className="hallmark-heading-accent">.</span></h2><p>Weak prompt in. Clearer draft out.</p></div>
        <div className="trial-proof-card"><div className="trial-card-caption" aria-hidden="true">PromptForge <span>Local test capture</span></div>
          <div className="atelier-backplane" aria-hidden="true"/><div className="trial-proof-image" data-before={before} data-playing={promptFilm}>
            <div className="trial-proof-window">
              <img className="trial-proof-after" width={2000} height={1120} src="/trial/pf-final-2x.jpg" alt="Actual historical local improved prompt composer, score 64" aria-hidden={before||promptFilm}/>
              <img className="trial-proof-before" width={2000} height={1120} loading={before?"eager":"lazy"} decoding="async" src="/trial/pf-weak-2x.jpg" alt="Actual historical local weak prompt composer, score 52" aria-hidden={!before||promptFilm}/>
              {promptFilm&&<video ref={promptClip} onError={failPrompt} src="/trial/promptforge-local-demo.mp4" muted controls playsInline preload="metadata" poster="/trial/pf-final-2x.jpg" aria-label="Actual historical 20-second PromptForge local composer recording"/>}
            </div>
          </div>
          <div className="trial-proof-controls"><span>Local test capture. PromptForge’s own score: 52 → 64.</span><div><button type="button" onClick={()=>{setPromptError("");setPromptFilm(false);setBefore(true)}} aria-pressed={!promptFilm&&before}>Before</button><button type="button" onClick={()=>{setPromptError("");setPromptFilm(false);setBefore(false)}} aria-pressed={!promptFilm&&!before}>After</button><button type="button" onClick={()=>{setPromptError("");setPromptFilm(!promptFilm)}} aria-pressed={promptFilm}>{promptFilm?"Still image":"Play capture"}</button></div><p className="media-note" role="status">{promptError}</p></div>
        </div>
      </div>
      <div className="trial-rental" id="rental-gallery">
        <div className="trial-city" aria-hidden="true"/><div className="atlas-story-copy" aria-hidden="true"><div className="atlas-copy atlas-copy-intro"><p>Find your<br/> <em>place.</em></p><span>A rental discovery concept begins with the city in context.</span></div><div className="atlas-copy atlas-copy-detail"><p>Look<br/> <em>closer.</em></p><span>Follow an illustrative route, then inspect the local Android prototype.</span></div></div><p className="sr-only">SteadyNest contextual map illustration, with real geographic footprints and schematic buildings. It does not show actual rental locations.</p><div className="mobile-atlas-track"><div className="mobile-atlas-stage"><SteadyAtlas/><div className="atlas-credit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a><span> · Illustrative map, not rental locations.</span></div><div className="mobile-atlas-story"><p>Look <em>closer.</em></p><span>Follow the illustrative route to the captured Android prototype.</span><i aria-hidden="true"><b/></i></div></div></div><svg className="route-thread" viewBox="0 0 1440 820" preserveAspectRatio="none" aria-hidden="true"><path d="M1440 565 C1090 640 1010 820 740 652 S350 490 0 740"/></svg>
        <h2>SteadyNest<span className="hallmark-heading-accent">.</span></h2>
        <div className="trial-phone-fan" role="group" tabIndex={0} aria-label="Captured app screens, use left and right arrow keys to change screen"
          onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){if((e.target as HTMLElement).tagName==="VIDEO")return;e.preventDefault();advance(e.key==="ArrowRight"?1:-1)}}}
          onPointerDown={e=>{if((e.target as HTMLElement).closest("video,button"))return;swipe.current={x:e.clientX,y:e.clientY}}}
          onPointerUp={e=>{const start=swipe.current;swipe.current=null;if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3)advance(dx<0?1:-1)}}
          onPointerCancel={()=>{swipe.current=null}}>
          {screens.map((item,i)=>{
            const active=i===selected;
            return <figure key={item.src} className={"trial-phone "+(active?"trial-phone-focus":"trial-phone-away away-"+displayScreens.indexOf(i))} data-screen={i}>
              {active&&film?<video ref={clip} onError={failRental} src="/trial/steadynest-local-demo.mp4" controls muted playsInline preload="metadata" poster={screens[2].src} aria-label="Actual historical Android emulator footage, rental discovery to listing"/>:
                <>{rentalReady?<img src={item.src} width={1080} height={2400} alt={item.alt} draggable={false} decoding="async"/>:<div className="phone-placeholder" aria-hidden="true"/>}{!active&&<button type="button" className="trial-phone-hit" aria-label={"View "+item.name} onClick={()=>choose(i)} tabIndex={-1}/>}</>}
            </figure>
          })}
          <button type="button" className="gallery-arrow gallery-prev" aria-label="Previous SteadyNest screen" onClick={()=>advance(-1)}>‹</button>
          <button type="button" className="gallery-arrow gallery-next" aria-label="Next SteadyNest screen" onClick={()=>advance(1)}>›</button>
        </div>
        <div className="trial-controls">
          <div role="group" aria-label="Inspect captured app state">{screens.map((item,i)=><button key={item.src} type="button" onClick={()=>choose(i)} aria-pressed={!film&&selected===i}>{item.name}</button>)}<button type="button" onClick={()=>{setRentalError("");setFilm(!film)}} aria-pressed={film}>{film?"Still image":"Play local demo"}</button></div>
          <span className="sr-only" aria-live="polite">{film?"Playing local emulator demo":screens[selected].name}</span>
          <p>Actual historical SteadyNest rental prototype screens.</p><p className="media-note" role="status">{rentalError}</p>
        </div>

      </div>
      <button className="trial-skip" type="button" onClick={()=>goto("#work")}>Continue to selected work <span aria-hidden="true">↓</span></button>
    </div>
  </section>
}
