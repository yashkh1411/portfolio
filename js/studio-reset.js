(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const opening=document.querySelector('.opening'), sections=[...document.querySelectorAll('[data-camera]')], mast=document.getElementById('mast'), closing=document.getElementById('contact');
  const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)), mix=(a,b,p)=>a+(b-a)*p, smooth=p=>p*p*(3-2*p);
  let frame=0, dirty=true, progress=0;const states=new Map();const readProgress=el=>clamp((innerHeight-el.getBoundingClientRect().top)/(innerHeight+el.offsetHeight));
  function applyCamera(){
    if(reduced.matches){frame=0;return}
    const mobile=innerWidth<=860;
    const op=opening.getBoundingClientRect(), target=clamp(-op.top/Math.max(1,opening.offsetHeight-innerHeight));
    progress=mix(progress,target,.16);const p=smooth(progress);
    opening.style.setProperty('--hero-x',mix(mobile?0:16,0,p)+'vw');
    opening.style.setProperty('--hero-y',mix(mobile?-6:-2,0,p)+'vh');
    opening.style.setProperty('--hero-rx',mix(mobile?3:2,0,p)+'deg');
    opening.style.setProperty('--hero-ry',mix(mobile?0:-3,0,p)+'deg');
    opening.style.setProperty('--hero-s',String(mix(1,mobile?1.08:2.0,p)));
    opening.style.setProperty('--architecture-scale',String(mix(1,1.7,p)));opening.style.setProperty('--architecture-o',String(1-smooth(clamp((progress-.25)/.65))));opening.style.setProperty('--portal-veil',String(smooth(clamp((progress-.48)/.52))));
    opening.style.setProperty('--name-y',mix(0,-100,p)+'px');
    opening.style.setProperty('--name-o',String(1-smooth(clamp((progress-.18)/.6))));
    opening.style.setProperty('--copy-o',String(1-smooth(clamp((progress-.12)/.54))));
    opening.style.setProperty('--dest-o',String(smooth(clamp((progress-.45)/.5))));
    let settling=Math.abs(progress-target)>.001;
    for(const el of sections.slice(1)){
      const rect=el.getBoundingClientRect();if(rect.bottom<-250||rect.top>innerHeight+250)continue;
      const next=readProgress(el), prev=states.get(el)??next, v=mix(prev,next,.18);states.set(el,v);
      const center=Math.sin(v*Math.PI);el.style.setProperty('--p',v.toFixed(3));
      el.style.setProperty('--lift',mix(55,-30,v)+'px');
      el.style.setProperty('--tilt',mix(8,-4,smooth(v))+'deg');
      el.style.setProperty('--scale',String(mix(.96,1.02,center)));
      if(el.dataset.camera==='rental'){
        el.style.setProperty('--route',String(850*(1-smooth(clamp(v*1.8)))));
        if(innerWidth>560){
          const spread=smooth(clamp((v-.05)/.47)), lift=35*Math.sin(v*Math.PI);
          el.querySelector('.phone-left').style.transform='translateY('+(48-lift)+'px) translateX('+mix(58,0,spread)+'px) rotateZ('+mix(-2,-8,spread)+'deg) rotateY('+mix(5,15,spread)+'deg) scale(.91)';
          el.querySelector('.phone-center').style.transform='translateY('+(-8-lift)+'px) scale('+mix(.96,1.1,spread)+')';
          el.querySelector('.phone-right').style.transform='translateY('+(48-lift)+'px) translateX('+mix(-58,0,spread)+'px) rotateZ('+mix(2,8,spread)+'deg) rotateY('+mix(-5,-15,spread)+'deg) scale(.91)';
        } else el.querySelectorAll('.phone').forEach(phone=>phone.style.removeProperty('transform'));
      }
      if(Math.abs(v-next)>.001)settling=true;
    }
    mast.classList.toggle('dark',closing.getBoundingClientRect().top<75);
    if(settling||dirty){dirty=false;frame=requestAnimationFrame(applyCamera)}else frame=0;
  }
  function schedule(){dirty=true;if(!frame&&!reduced.matches)frame=requestAnimationFrame(applyCamera)}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduced.addEventListener('change',()=>{if(reduced.matches){if(frame)cancelAnimationFrame(frame);frame=0;document.querySelectorAll('.phone').forEach(p=>p.style.removeProperty('transform'))}schedule()});schedule();
  const range=document.getElementById('pf-range'), compare=document.getElementById('compare-screen');
  const setComparison=n=>{range.value=n;compare.style.setProperty('--cut',n+'%')};
  range.addEventListener('input',()=>setComparison(range.value));document.getElementById('before').addEventListener('click',()=>setComparison(0));document.getElementById('after').addEventListener('click',()=>setComparison(100));setComparison(range.value);
  const plan=document.getElementById('make-plan'), approve=document.getElementById('approve-plan'),cancel=document.getElementById('cancel-plan'),status=document.getElementById('do-status'),steps=[...document.querySelectorAll('#do-steps li')];let timers=[];
  const clear=()=>{timers.forEach(clearTimeout);timers=[]};const reset=()=>{clear();steps.forEach(s=>s.classList.remove('on'));approve.disabled=cancel.disabled=true;plan.disabled=false};
  plan.addEventListener('click',()=>{reset();plan.disabled=true;cancel.disabled=false;status.textContent='Preparing a sample plan…';steps.forEach((step,i)=>timers.push(setTimeout(()=>step.classList.add('on'),reduced.matches?0:180*(i+1))));timers.push(setTimeout(()=>{approve.disabled=false;status.textContent='Plan ready. Review or cancel. Nothing has run.'},reduced.matches?0:740))});
  approve.addEventListener('click',()=>{status.textContent='Simulation complete. Nothing was paid or transmitted.';approve.disabled=true;cancel.disabled=true;plan.disabled=false});cancel.addEventListener('click',()=>{reset();status.textContent='Cancelled. Nothing was paid or transmitted.'});
  const phoneButtons=[...document.querySelectorAll('[data-phone-view]')],phones=[...document.querySelectorAll('[data-phone]')];function selectPhone(id){phoneButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.phoneView===id)));phones.forEach(p=>p.classList.toggle('is-active',p.dataset.phone===id));schedule()}phoneButtons.forEach(b=>b.addEventListener('click',()=>selectPhone(b.dataset.phoneView)));selectPhone('details');
  const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], values=[420,610,340,780,520,1480,690], dayButtons=[...document.querySelectorAll('[data-day]')],number=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});const total=values.reduce((a,b)=>a+b,0);
  dayButtons.forEach((button,i)=>{button.style.setProperty('--size',Math.round(values[i]/Math.max(...values)*1000)/10+'%');button.addEventListener('click',()=>{dayButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));document.getElementById('chart-readout').textContent=days[i]+' · '+number.format(values[i])+' of '+number.format(total)})});document.getElementById('chart-number').textContent=number.format(total);
})();
