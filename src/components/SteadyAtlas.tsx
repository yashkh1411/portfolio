import {useEffect,useRef,useState} from "react";
import type {RoamStage,RoamProjection} from "./RoamStage";
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const frameURL=(i:number,hd=false)=>"/trial/atlas-frames"+(hd?"-hd":"")+"/"+String(i).padStart(2,"0")+".webp";
export function SteadyAtlas(){
 const world=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),fallback=useRef<HTMLImageElement>(null);
 const [ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 const compact=matchMedia("(prefers-reduced-motion: reduce),(max-width:820px)").matches;
 useEffect(()=>{
  const parent=world.current,cv=canvas.current,root=parent?.closest<HTMLElement>(".trial-scene");if(!root||!parent||!cv)return;
  let dead=false,loading=false,failedState=false,readyState=false,api:RoamStage|undefined,progress=0,lastFrame=compact?8:0;
  const media=matchMedia("(prefers-reduced-motion: reduce),(max-width:820px)"); const compactMotion=matchMedia("(max-width:820px) and (prefers-reduced-motion:no-preference)");
  const url=(i:number)=>frameURL(i,failedState&&!media.matches);let frameGeneration=0;
  const targetFrame=()=>compactMotion.matches?8+Math.round(progress*24):media.matches?8:Math.round(progress*32);
  const frames=new Map<number,HTMLImageElement>(),failedFrames=new Set<number>();let compactPending=false,direction=1;
  const useFrame=(i:number)=>{if(!fallback.current||!frames.get(i)?.naturalWidth)return;lastFrame=i;fallback.current.src=url(i);parent.dataset.frame=String(i)};
  // At most one compact frame request at a time. An interrupted scroll keeps the last good image,
  // then loads the latest requested target; obsolete decoded images can be garbage-collected.
  const frame=(i:number)=>{if(i<0||i>32||frames.has(i)||failedFrames.has(i)||compactPending)return;const im=new Image();im.decoding="async";compactPending=true;const generation=frameGeneration;const settle=(ok:boolean)=>{if(dead||generation!==frameGeneration)return;compactPending=false;if(!ok){failedFrames.add(i);frames.delete(i)}else if(i===targetFrame()||(Math.abs(i-targetFrame())<Math.abs(lastFrame-targetFrame())))useFrame(i);if(!readyState)showFrame()};im.onload=()=>settle(true);im.onerror=()=>settle(false);frames.set(i,im);im.src=url(i)};
  const showFrame=()=>{
    const n=targetFrame();
    if(frames.get(n)?.naturalWidth){if(lastFrame!==n)useFrame(n);if(!readyState)frame(n+direction)}else frame(n);
    if(!readyState){for(const [k,im] of frames){if(Math.abs(k-n)>6&&im.complete)frames.delete(k)}}
  };
  const onFrame=(pins:RoamProjection[],p:number)=>{if(p<.68)return;const pin=pins[2],fan=root.querySelector<HTMLElement>(".trial-phone-fan");if(!pin||!fan||!pin.visible)return;const wr=parent.getBoundingClientRect(),fr=fan.getBoundingClientRect();const dx=Math.max(-innerWidth*.36,Math.min(innerWidth*.36,wr.left+pin.x-fr.left-fr.width/2)),dy=Math.max(-innerHeight*.30,Math.min(innerHeight*.30,wr.top+pin.y-fr.top-fr.height/2));root.style.setProperty("--atlas-x",dx.toFixed(1)+"px");root.style.setProperty("--atlas-y",dy.toFixed(1)+"px")};
  const error=()=>{if(!dead){if(!failedState){frameGeneration++;frames.clear();failedFrames.clear();compactPending=false;}failedState=true;readyState=false;setReady(false);setFailed(true);showFrame()}};
  const contextLost=(ev:Event)=>{ev.preventDefault();error()};
  cv.addEventListener("webglcontextlost",contextLost);
  const load=async()=>{if(loading||dead||media.matches)return;loading=true;try{const {mountRoamStage}=await import("./RoamStage");if(dead||media.matches){loading=false;return}api=mountRoamStage(cv,parent,{reduced:false,onFrame,onReady:()=>{if(!dead){readyState=true;setReady(true)}},onError:error});api.update(progress,2)}catch{error()}};
  const onProgress=(e:Event)=>{const next=clamp((e as CustomEvent<number>).detail);if(next!==progress)direction=next>progress?1:-1;progress=next;const p=Number(root.style.getPropertyValue("--trial-p"));if(compactMotion.matches){showFrame();return}if(media.matches)return;const r=root.getBoundingClientRect();if(p>=.43&&r.bottom>0&&r.top<innerHeight){if(!readyState||failedState)showFrame();void load();api?.update(progress,2)}};
  const onMode=()=>{frameGeneration++;frames.clear();failedFrames.clear();compactPending=false;if(media.matches){api?.dispose();api=undefined;loading=false;failedState=false;readyState=false;setReady(false);setFailed(false);if(fallback.current){fallback.current.src=frameURL(8);lastFrame=8;parent.dataset.frame="8"}}else if(Number(root.style.getPropertyValue("--trial-p"))>=.43){showFrame();void load()}};
  media.addEventListener("change",onMode);compactMotion.addEventListener("change",onMode);
  root.addEventListener("atlas-motion",onProgress);
  return()=>{dead=true;media.removeEventListener("change",onMode);compactMotion.removeEventListener("change",onMode);root.removeEventListener("atlas-motion",onProgress);cv.removeEventListener("webglcontextlost",contextLost);api?.dispose()};
 },[compact]);
 return <div className="steady-atlas" data-ready={ready&&!failed} data-failed={failed} data-frame={compact?8:0} ref={world}><canvas ref={canvas} aria-hidden={!ready||failed} aria-label="Three-dimensional geographic atlas with an illustrative orange route" role="img"/><img ref={fallback} className="atlas-real-fallback" width={1280} height={720} src={frameURL(compact?8:0)} aria-hidden={ready&&!failed} alt="Natural-color three-dimensional atlas and illustrative route" loading="lazy" decoding="async"/>{failed&&<span className="sr-only" role="status">Using the captured atlas camera sequence for this graphics environment.</span>}</div>;
}
