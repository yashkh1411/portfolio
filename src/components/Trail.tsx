import {useEffect,useRef} from "react";
type P={x:number,y:number,t:number};
const LIMIT=54,LIFE=230;
export function Trail(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current,ctx=canvas?.getContext("2d");if(!canvas||!ctx)return;
  const allowed=matchMedia("(pointer:fine) and (min-width:821px) and (prefers-reduced-motion:no-preference)");
  let history:P[]=[],target:P|null=null,head:P|null=null,raf=0,last=0,dpr=1,w=1,h=1;
  const clear=()=>{ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h)};
  const reset=()=>{cancelAnimationFrame(raf);raf=0;history=[];target=head=null;last=0;clear()};
  const fit=()=>{w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);reset()};
  const paint=(now:number)=>{
   raf=0;clear();if(!allowed.matches||document.hidden||!target)return;
   const age=now-target.t;if(age>LIFE){reset();return}
   const dt=Math.min(.04,Math.max(.006,(now-(last||now-16.7))/1000));last=now;
   const k=1-Math.exp(-52*dt);if(!head)head={...target};head.x+=(target.x-head.x)*k;head.y+=(target.y-head.y)*k;
   if(Math.hypot(head.x-target.x,head.y-target.y)>22){const dx=head.x-target.x,dy=head.y-target.y,z=Math.hypot(dx,dy);head.x=target.x+dx/z*22;head.y=target.y+dy/z*22}
   const points:P[]=[{...head,t:now}];let length=0;
   for(let i=history.length-1;i>=0&&length<LIMIT;i--){const prev=points[points.length-1],pt=history[i];if(now-pt.t>LIFE)continue;const dx=pt.x-prev.x,dy=pt.y-prev.y,d=Math.hypot(dx,dy);if(d<1.5)continue;const n=Math.min(d,LIMIT-length);points.push({x:prev.x+dx*n/d,y:prev.y+dy*n/d,t:pt.t});length+=n}
   const fade=Math.max(0,1-Math.max(0,age-75)/(LIFE-75));ctx.lineCap="round";ctx.lineJoin="round";
   for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],c=points[Math.min(points.length-1,i+1)],q=1-i/(points.length+1);ctx.strokeStyle=`rgba(194,76,38,${(.62*fade*q).toFixed(3)})`;ctx.lineWidth=.55+1.45*q;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(b.x,b.y,(b.x+c.x)/2,(b.y+c.y)/2);ctx.stroke()}
   if(age<45&&points.length>1){ctx.fillStyle=`rgba(194,76,38,${(.5*fade).toFixed(3)})`;ctx.beginPath();ctx.arc(head.x,head.y,.85,0,Math.PI*2);ctx.fill()}
   raf=requestAnimationFrame(paint)
  };
  const move=(e:PointerEvent)=>{if(!allowed.matches||e.pointerType==="touch"||document.hidden){reset();return}const t=performance.now(),events=e.getCoalescedEvents?.()||[e];for(const event of events.length?events:[e]){const next={x:event.clientX,y:event.clientY,t};if(target){const d=Math.hypot(next.x-target.x,next.y-target.y);if(d>180||t-target.t>260){history=[];head={...next}}else if(d>=1.5){history.push(target)}}target=next}history=history.filter(p=>t-p.t<LIFE).slice(-36);if(!raf)raf=requestAnimationFrame(paint)};
  const leave=(e:PointerEvent)=>{if(!e.relatedTarget)reset()};
  fit();addEventListener("pointermove",move,{passive:true});addEventListener("pointerout",leave,{passive:true});addEventListener("resize",fit);addEventListener("blur",reset);document.addEventListener("visibilitychange",reset);allowed.addEventListener("change",reset);
  return()=>{reset();removeEventListener("pointermove",move);removeEventListener("pointerout",leave);removeEventListener("resize",fit);removeEventListener("blur",reset);document.removeEventListener("visibilitychange",reset);allowed.removeEventListener("change",reset)}
 },[]);
 return <canvas className="trail" ref={ref} aria-hidden="true"/>
}
