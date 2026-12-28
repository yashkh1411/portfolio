import {useEffect} from "react";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {initSmooth,goto} from "./lib/smooth";
import {Trail} from "./components/Trail";
import {Nav} from "./components/Nav";
import {MotionTrial} from "./components/MotionTrial";
import {Index} from "./components/Index";
import {DoChapter} from "./components/DoChapter";
import {FinChapter} from "./components/FinChapter";
import {Seam} from "./components/Seam";
import {Process} from "./components/Process";
import {StudioWorkspace} from "./components/StudioWorkspace";
import {Skills} from "./components/RoseSkills";
import {Takeover} from "./components/Takeover";
function useMobileEvidenceMotion(){
 useEffect(()=>{const media=matchMedia("(max-width:820px) and (prefers-reduced-motion:no-preference)");let io:IntersectionObserver|undefined;const update=()=>{io?.disconnect();if(!media.matches)return;io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){(e.target as HTMLElement).dataset.mobileSeen="true";io?.unobserve(e.target)}},{threshold:.18});for(const e of document.querySelectorAll<HTMLElement>(".case-proof img,.material-sheet img,.material-proof img,.fp-bar-body,.studio-profile-panel figure img"))if(!e.dataset.mobileSeen)io.observe(e)};media.addEventListener("change",update);const frame=requestAnimationFrame(update);return()=>{cancelAnimationFrame(frame);io?.disconnect();media.removeEventListener("change",update)}},[]);
}
function makeGrain(){
 const c=document.createElement("canvas");c.width=c.height=96; const g=c.getContext("2d");if(!g)return;
 const d=g.createImageData(96,96);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);document.documentElement.style.setProperty("--grain",`url(${c.toDataURL("image/png")})`);
}
/** A local graphics-capability choice, not telemetry. Keep the same story on software rasterizers. */
function useMotionBudget(){
 useEffect(()=>{
  const mode=document.documentElement.dataset;
  let dead=false;
  const probe=()=>{
   if(dead||matchMedia("(max-width:820px),(prefers-reduced-motion:reduce)").matches)return;
   try{
    const canvas=document.createElement("canvas");const gl=canvas.getContext("webgl2",{powerPreference:"high-performance"});
    if(!gl){mode.motionBudget="software";return}
    const ext=gl.getExtension("WEBGL_debug_renderer_info");const adapter=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)):"";
    if(/swiftshader|llvmpipe|software rasterizer|microsoft basic render/i.test(adapter))mode.motionBudget="software";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
   }catch{mode.motionBudget="software"}
  };
  const idle=window.requestIdleCallback?window.requestIdleCallback(probe,{timeout:850}):window.setTimeout(probe,350);
  return()=>{dead=true;if(window.cancelIdleCallback)window.cancelIdleCallback(idle);else clearTimeout(idle);delete mode.motionBudget};
 },[]);
}
export function App(){
 useMobileEvidenceMotion();useMotionBudget();
 useEffect(()=>{makeGrain();const sm=initSmooth();document.body.dataset.nav="paper";document.fonts.ready.then(()=>ScrollTrigger.refresh());
 const navigate=()=>{if(location.hash)goto(location.hash,0,true);else goto("#top",0,true)};let frame=0;if(location.hash)frame=requestAnimationFrame(navigate);window.addEventListener("popstate",navigate);
 return()=>{cancelAnimationFrame(frame);window.removeEventListener("popstate",navigate);sm?.destroy()}},[]);
 return <><a className="skip-link" href="#work" onClick={e=>{e.preventDefault();goto("#work")}}>Skip to selected work</a><Trail/><Nav/><main id="top"><MotionTrial/><Index/><DoChapter/><Seam kind="finance"/><FinChapter/><Process/><Skills/><StudioWorkspace/><Takeover/></main></>
}
