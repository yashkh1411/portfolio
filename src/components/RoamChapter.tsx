import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { lenis } from '../lib/smooth';
import { isPortraitScene } from '../lib/scene-layout';
import type { RoamProjection, RoamStage } from './RoamStage';
import '../roam-cinematic.css';

const places = [
  {name:'India Gate',time:'09:00',category:'A place to begin',description:'Start with a landmark. Give the day an anchor.',coordinates:'28.6129° N / 77.2295° E'},
  {name:'National Museum',time:'11:00',category:'A little cultural context',description:'A phrase becomes a place. The next stop feels familiar.',coordinates:'28.6116° N / 77.2193° E'},
  {name:'Lodhi Gardens',time:'15:00',category:'Room to slow down',description:'Finish in the gardens. Leave a little space in the plan.',coordinates:'28.5935° N / 77.2196° E'},
];
const beats = [
  {name:'Arrive',p:.065},
  {name:'Find the words',p:.365},
  {name:'Connect',p:.55},
  {name:'Explore',p:.91},
];
const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=(a:number,b:number,n:number)=>{const t=clamp((n-a)/(b-a));return t*t*(3-2*t);};

export function RoamChapter(){
  const root=useRef<HTMLElement>(null),pin=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),world=useRef<HTMLDivElement>(null),photograph=useRef<HTMLDivElement>(null);
  const particles=useRef<HTMLCanvasElement>(null),english=useRef<HTMLHeadingElement>(null),origin=useRef<HTMLSpanElement>(null);
  const markerRefs=useRef<(HTMLButtonElement|null)[]>([]);
  const api=useRef<RoamStage|null>(null),progress=useRef(0),selected=useRef(1),lastBeat=useRef(-1);
  const syncPosition=useRef<((top:number,length:number)=>void)|null>(null);
  const [place,setPlace]=useState(1),[beat,setBeat]=useState(0),[ready,setReady]=useState(false),[failed,setFailed]=useState(false);
  const [motionReduced,setMotionReduced]=useState(()=>typeof window!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setMotionReduced(m.matches);m.addEventListener('change',change);return()=>m.removeEventListener('change',change);},[]);

  useEffect(()=>{
    const el=root.current!,panel=pin.current!,stage=world.current!;
    const itinerary=panel.querySelector<HTMLElement>('.rm-itinerary');
    const particleCanvas=particles.current!,particleInk=particleCanvas.getContext('2d');
    let destroyed=false,frame=0,layoutFrame=0,sectionTop=0,scrollLength=1;
    let width=1,height=1,sourceX=0,sourceY=0,pixelRatio=1;
    let dots:{x:number;y:number;seed:number}[]=[];
    let labelSizes=places.map(()=>({width:150,height:38}));
    const offsetWithinPanel=(node:HTMLElement)=>{
      let x=0,y=0,current:HTMLElement|null=node;
      while(current&&current!==panel){x+=current.offsetLeft;y+=current.offsetTop;current=current.offsetParent as HTMLElement|null;}
      return{x,y};
    };
    // All geometry/font reads live in this resize/font cache, never in the
    // scrolling render callback. Text particles are sampled only when it changes.
    const cacheLayout=()=>{
      layoutFrame=0;if(destroyed)return;
      width=Math.max(1,stage.clientWidth);height=Math.max(1,stage.clientHeight);
      sectionTop=el.getBoundingClientRect().top+window.scrollY;
      scrollLength=Math.max(1,el.offsetHeight-window.innerHeight);
      labelSizes=markerRefs.current.map(marker=>({width:marker?.offsetWidth||150,height:marker?.offsetHeight||38}));
      pixelRatio=Math.min(devicePixelRatio||1,1.5);
      particleCanvas.width=Math.round(width*pixelRatio);particleCanvas.height=Math.round(height*pixelRatio);
      particleInk?.setTransform(pixelRatio,0,0,pixelRatio,0,0);
      const heading=english.current,word=origin.current;
      if(heading&&word){
        const offset=offsetWithinPanel(heading);sourceX=offset.x;sourceY=offset.y;
        const font=getComputedStyle(heading),accent=getComputedStyle(word);
        const size=parseFloat(font.fontSize),line=parseFloat(font.lineHeight)||size;
        const sample=document.createElement('canvas');sample.width=Math.ceil(heading.offsetWidth+8);sample.height=Math.ceil(line*2+8);
        const ink=sample.getContext('2d',{willReadFrequently:true});
        if(ink){
          ink.fillStyle='#000';ink.font=`${font.fontWeight} ${size}px ${font.fontFamily}`;
          ink.fillText('Where is',0,size*.82);ink.fillText('the ',0,line+size*.82);
          const prefix=ink.measureText('the ').width;
          ink.font=`italic ${accent.fontWeight} ${parseFloat(accent.fontSize)}px ${accent.fontFamily}`;
          ink.fillText('museum?',prefix,line+size*.82);
          const image=ink.getImageData(0,0,sample.width,sample.height),result:typeof dots=[];
          const step=width<700?4:5;
          for(let y=0;y<sample.height;y+=step)for(let x=0;x<sample.width;x+=step){
            if(image.data[(y*sample.width+x)*4+3]>80)result.push({x,y,seed:((x*37+y*17)%101)/101});
          }
          dots=result;
        }
      }
      measure();
    };
    const scheduleLayout=()=>{if(!layoutFrame)layoutFrame=requestAnimationFrame(cacheLayout);};
    const renderFrame=(points:RoamProjection[],p:number)=>{
      if(destroyed)return;
      el.style.setProperty('--rm-photo',String(1-smooth(.215,.235,p)));
      el.style.setProperty('--rm-reveal',String(150*smooth(.115,.215,p))+'%');
      el.style.setProperty('--rm-opening',String(1-smooth(.09,.145,p)));
      el.style.setProperty('--rm-phrase',String(smooth(.255,.285,p)*(1-smooth(.43,.48,p))));
      el.style.setProperty('--rm-hindi',String(1-smooth(.30,.325,p)));
      el.style.setProperty('--rm-english',String(smooth(.335,.36,p)*(1-smooth(.39,.435,p))));
      el.style.setProperty('--rm-itinerary',String(smooth(.82,.885,p)));
      el.style.setProperty('--rm-sweep',String(smooth(.52,.58,p)*(1-smooth(.78,.84,p))));
      el.style.setProperty('--rm-progress',String(p));
      el.dataset.theme=p<.17?'dark':'paper';
      const currentBeat=p<.22?0:p<.46?1:p<.82?2:3;
      el.dataset.rmBeat=String(currentBeat);
      if(itinerary) itinerary.inert=!motionReduced&&p<.82;
      if(photograph.current)photograph.current.inert=!motionReduced&&p>.22;
      if(currentBeat!==lastBeat.current){lastBeat.current=currentBeat;setBeat(currentBeat);}
      const placed:{left:number;right:number;top:number;bottom:number}[]=[];
      const focus=p<.53?1:p<.615?0:p<.70?1:2;
      points.forEach((point,i)=>{
        const marker=markerRefs.current[i];if(!marker)return;
        const size=labelSizes[i]||{width:150,height:38},compact=isPortraitScene(width,height);
        const minimumX=compact||motionReduced?18:width*.43;
        let x=clamp(point.x,minimumX+size.width/2,width-18-size.width/2);
        const minimumY=(motionReduced?18:compact?148:150)+size.height;
        const maximumY=height-(motionReduced?24:115);
        let y=clamp(point.y,minimumY,maximumY);
        const show=point.visible&&p>.455&&point.x>-24&&point.x<width+24&&point.y>(motionReduced?18:105)&&point.y<height-(motionReduced?24:78)&&(motionReduced||(p>.84?(!compact||i===selected.current):i===focus));
        if(show){
          for(const box of placed){
            if(x+size.width/2+8>box.left&&x-size.width/2-8<box.right&&y-14>box.top&&y-size.height-14<box.bottom){
              y=clamp(box.bottom+size.height+26,minimumY,maximumY);
              if(y-size.height-14<box.bottom)x=clamp(box.left-size.width/2-14,minimumX+size.width/2,width-18-size.width/2);
            }
          }
          placed.push({left:x-size.width/2,right:x+size.width/2,top:y-size.height-14,bottom:y-14});
        }
        const leaderFromTop=point.y<y-size.height-14;
        const dx=point.x-x,dy=point.y-(leaderFromTop?y-size.height-14:y-14);
        marker.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,calc(-100% - 14px))`;
        marker.style.setProperty('--rm-leader-top',leaderFromTop?'0%':'100%');
        marker.style.setProperty('--rm-leader-length',show?Math.hypot(dx,dy)+'px':'0px');
        marker.style.setProperty('--rm-leader-angle',(Math.atan2(dy,dx)*180/Math.PI-90)+'deg');
        marker.style.opacity=show?'1':'0';marker.style.pointerEvents=show?'auto':'none';marker.tabIndex=show?0:-1;marker.setAttribute('aria-hidden',show?'false':'true');
      });
      if(particleInk){
        particleInk.clearRect(0,0,width,height);
        if(!motionReduced&&p>.382&&p<.535&&points[1]){
          const t=smooth(.39,.52,p),target=points[1];
          particleInk.fillStyle='#a44c36';particleInk.globalAlpha=smooth(.382,.405,p)*(1-smooth(.51,.535,p));
          particleInk.beginPath();
          dots.forEach(dot=>{
            const q=smooth(0,1,clamp((t-dot.seed*.12)/.88));
            const sx=sourceX+dot.x,sy=sourceY+dot.y;
            const arc=Math.sin(q*Math.PI),spread=Math.sin(Math.min(1,t*3)*Math.PI)*10;
            const x=sx+(target.x-sx)*q+Math.sin(dot.seed*43)*spread*(1-q);
            const y=sy+(target.y-sy)*q-arc*(55+dot.seed*50)+Math.cos(dot.seed*31)*spread;
            particleInk.rect(x,y,width<700?1.3:1.6,width<700?1.3:1.6);
          });
          particleInk.fill();particleInk.globalAlpha=1;
        }
      }
    };
    const fallback=(p:number)=>{
      renderFrame([{x:width*.74,y:height*.40,visible:true},{x:width*.58,y:height*.43,visible:true},{x:width*.60,y:height*.73,visible:true}],p);
    };
    const measure=()=>{
      frame=0;
      const p=motionReduced?1:clamp((window.scrollY-sectionTop)/scrollLength);
      progress.current=p;
      if(api.current)api.current.update(p,selected.current);else fallback(p);
    };
    syncPosition.current=(top,length)=>{sectionTop=top;scrollLength=Math.max(1,length);measure();};
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(measure);};
    const io=new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting)||api.current||destroyed)return;
      io.disconnect();
      import('./RoamStage').then(m=>{
        if(destroyed||!canvas.current)return;
        try{
          api.current=m.mountRoamStage(canvas.current,stage,{reduced:motionReduced,onFrame:renderFrame,onReady:()=>{if(!destroyed)setReady(true);},onError:()=>{if(!destroyed)setFailed(true);}});
          api.current.update(progress.current,selected.current);
        }catch{if(!destroyed)setFailed(true);}
      }).catch(()=>{if(!destroyed)setFailed(true);});
    },{rootMargin:'100% 0px'});
    io.observe(el);
    addEventListener('scroll',schedule,{passive:true});addEventListener('resize',scheduleLayout,{passive:true});addEventListener('load',scheduleLayout);
    ScrollTrigger.addEventListener('refresh',scheduleLayout);
    const observer=new ResizeObserver(scheduleLayout);observer.observe(el);observer.observe(panel);observer.observe(stage);observer.observe(document.body);
    if(itinerary)observer.observe(itinerary);
    markerRefs.current.forEach(marker=>{if(marker)observer.observe(marker);});
    document.fonts.ready.then(()=>{if(!destroyed)scheduleLayout();});
    cacheLayout();
    return()=>{destroyed=true;syncPosition.current=null;cancelAnimationFrame(frame);cancelAnimationFrame(layoutFrame);io.disconnect();observer.disconnect();removeEventListener('scroll',schedule);removeEventListener('resize',scheduleLayout);removeEventListener('load',scheduleLayout);ScrollTrigger.removeEventListener('refresh',scheduleLayout);api.current?.dispose();api.current=null;};
  },[motionReduced]);

  const choose=(index:number)=>{selected.current=index;setPlace(index);api.current?.update(progress.current,index);};
  const jump=(index:number)=>{
    const el=root.current!;
    if(motionReduced){document.getElementById(['rm-arrive','rm-words','rm-places','rm-itinerary'][index])?.scrollIntoView({behavior:'auto',block:'center'});return;}
    // Synchronize after native focus/anchor scrolling before starting a new chapter move.
    window.scrollTo({top:window.scrollY,behavior:'instant' as ScrollBehavior});
    if(lenis){lenis.stop();lenis.start();lenis.resize();}
    const sectionTop=el.getBoundingClientRect().top+window.scrollY;
    const sectionEnd=sectionTop+Math.max(0,el.offsetHeight-window.innerHeight);
    syncPosition.current?.(sectionTop,sectionEnd-sectionTop);
    const top=Math.max(sectionTop,Math.min(sectionEnd,sectionTop+beats[index].p*(sectionEnd-sectionTop)));
    el.dataset.jumpTarget=String(Math.round(top));
    if(lenis)lenis.scrollTo(top,{duration:.9,force:true,lock:true,easing:t=>1-Math.pow(1-t,3)});else window.scrollTo({top,behavior:'smooth'});
  };
  const active=places[place];
  return <section className="rm-story" id="roam" ref={root} data-theme="paper" data-nav-id="work" data-rm-reduced={motionReduced} data-rm-ready={ready} aria-labelledby="rm-title" tabIndex={-1}>
    <div className="rm-pin" ref={pin}>
      <div className="rm-world" ref={world} id="rm-places">
        <div className="rm-map-fallback" aria-hidden="true"><img src="/maps/delhi.svg" alt=""/></div>
        <canvas ref={canvas} className="rm-canvas" aria-label="Three-dimensional map of central New Delhi with raised connections between India Gate, National Museum and Lodhi Gardens" role="img"/>
        <div className="rm-map-grain" aria-hidden="true"/>
        {places.map((p,i)=><button key={p.name} ref={node=>{markerRefs.current[i]=node;}} className={'rm-place-pin '+(place===i?'is-selected':'')} onClick={()=>choose(i)} aria-pressed={place===i} aria-label={'Select '+p.name}><b>{p.name}</b><i>↗</i></button>)}
      </div>
      <div className="rm-photograph" id="rm-arrive" ref={photograph}>
        <picture><source media="(max-width:700px)" srcSet="/img/india-gate-dawn-1280.webp"/><img className="rm-photo-image" src="/img/india-gate-dawn-2560.webp" width="2560" height="1707" alt="" loading="lazy" decoding="async"/></picture>
        <div className="rm-photo-shade" aria-hidden="true"/><div className="rm-landmark-reticle" aria-hidden="true"><i/><span>INDIA GATE / THE STARTING POINT</span></div>
        <div className="rm-photo-credit"><a href="https://commons.wikimedia.org/wiki/File:India_Gate_.jpg" target="_blank" rel="noreferrer">India Gate · Thebrowniris</a><span> / </span><a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a><small>Resized · WebP</small></div>
      </div>
      <header className="rm-chapter-meta" aria-hidden="true"/>
      <div className="rm-opening"><h2 id="rm-title">Find<br/>your <em>way.</em></h2><p>ROAM OS, a travel and language exploration.<br/>A place becomes a phrase. A phrase becomes a plan.</p><span className="rm-scroll-note">Scroll to discover the connection ↓</span></div>
      <div className="rm-words" id="rm-words" aria-label="Example Hindi to English phrase: संग्रहालय कहाँ है? Where is the museum?">

        <div className="rm-wave" aria-hidden="true">{Array.from({length:29},(_,i)=><i key={i} style={{height:8+Math.sin(i*.61)**2*36,animationDelay:i*51+'ms'}}/>)}</div>
        <div className="rm-language-stack"><h3 className="rm-hindi" lang="hi">संग्रहालय<br/>कहाँ है?</h3><h3 ref={english} className="rm-english">Where is<br/>the <em ref={origin} className="rm-word-origin">museum?</em></h3></div>
        <div className="rm-translation-meta"><span>हिन्दी</span><i>↔</i><span>English</span><b>Example translation</b></div>
      </div>
      <canvas ref={particles} className="rm-phrase-particles" aria-hidden="true"/>
      <div className="rm-camera-copy" aria-hidden="true"><p>Every stop.<br/><em>Part of the story.</em></p><span>India Gate → National Museum → Lodhi Gardens</span></div>
      <div className="rm-itinerary" id="rm-itinerary">
        <h3>A little<br/><em>less lost.</em></h3>
        <ol>{places.map((p,i)=><li key={p.name}><button onClick={()=>choose(i)} aria-pressed={place===i}><strong>{p.name}</strong><small>{p.time}</small><i>↗</i></button></li>)}</ol>
        <div className="rm-place-detail" aria-live="polite"><span>{active.category}</span><p>{active.description}</p><small>{active.coordinates}</small></div>
      </div>
      <div className="rm-map-caption"><span>NEW DELHI / CITY IN MINIATURE</span><span>Real footprints · illustrated heights</span></div>
      {failed&&<p className="rm-render-note">Map overview / simplified graphics</p>}
      <footer className="rm-footer"><nav aria-label="ROAM story chapters">{beats.map((b,i)=><button key={b.name} onClick={()=>jump(i)} aria-current={beat===i?'step':undefined}>{b.name}</button>)}</nav><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a><span className="rm-progress-line" aria-hidden="true"/></footer>
    </div>
  </section>;
}
