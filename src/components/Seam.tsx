import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { reduced } from '../lib/bus';

export function Seam({kind}:{kind:'finance'|'journey'}) {
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(reduced)return;
    const ctx=gsap.context(()=>{
      gsap.fromTo('.seam-word',{y:24,opacity:0},{y:0,opacity:1,duration:.7,ease:'power3.out',scrollTrigger:{trigger:ref.current,start:'top 86%',once:true}});
    },ref);
    return()=>ctx.revert();
  },[]);
  return <div ref={ref} className={'chapter-seam seam-'+kind} aria-hidden="true"><div className="seam-word"><p>{kind==='finance'?<>Know your <em>money.</em></>:<>The next <em>connection.</em></>}</p><i>↓</i></div></div>;
}
