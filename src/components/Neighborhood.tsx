/** An invented neighborhood sculpture: all geometry and the route are original, no maps or geographic data. */
type Point=[number,number];
const project=(x:number,y:number,z=0):Point=>[720+(x-y)*.93,340+(x+y)*.47-z];
const P=(pts:Point[])=>pts.map(p=>p.map(n=>n.toFixed(1)).join(",")).join(" ");
const ground=[project(-370,-285),project(370,-285),project(370,285),project(-370,285)];
const blocks=[
 [-350,-252,55,90,80],[-248,-248,115,103,132],[-79,-245,86,92,72],[55,-253,91,104,115],[194,-246,132,102,88],
 [-351,-88,57,116,115],[-248,-88,108,115,62],[-78,-85,86,111,145],[58,-87,90,109,92],[195,-85,130,110,104],
 [-350,86,57,158,60],[-248,87,104,130,100],[-78,87,85,132,85],[55,86,94,140,120],[196,87,134,134,75],
] as const;
const routeCoords=[[-370,60],[-274,60],[-274,-112],[-103,-112],[-103,60],[33,60]];
const route=routeCoords.map((v,i)=>`${i?'L':'M'}${project(v[0],v[1],4).join(' ')}`).join(" ");
const end=project(33,60,4);
export function Neighborhood(){return <svg className="neighborhood-sculpture" viewBox="0 0 1440 740" role="img" aria-label="Original abstract housing neighborhood, with an illustrative path leading into the SteadyNest application. Not a real geographic map.">
 <defs>
  <linearGradient id="porcelain-top" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fffaf0"/><stop offset="1" stopColor="#e3dace"/></linearGradient>
  <linearGradient id="porcelain-side" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#d8cdbc"/><stop offset="1" stopColor="#ada291"/></linearGradient>
  <linearGradient id="porcelain-face" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e7dfd3"/><stop offset="1" stopColor="#bfb5a5"/></linearGradient>
  <filter id="housing-shadow" x="-30%" y="-50%" width="170%" height="220%"><feGaussianBlur stdDeviation="15"/></filter>
 </defs>
 <polygon points={P(ground.map(([x,y])=>[x+22,y+34]))} fill="#786c5b" opacity=".19" filter="url(#housing-shadow)"/>
 <polygon points={P([ground[3],ground[2],[ground[2][0],ground[2][1]+17],[ground[3][0],ground[3][1]+17]])} fill="#b7ab9a"/>
 <polygon points={P([ground[1],ground[2],[ground[2][0],ground[2][1]+17],[ground[1][0],ground[1][1]+17]])} fill="#c8bdac"/>
 <polygon points={P(ground)} fill="#ddd5c7" stroke="#cbc0b2" strokeWidth="1"/>
 {[-274,-103,33,170].map(x=><path key={"x"+x} d={`M${project(x,-285).join(' ')} L${project(x,285).join(' ')}`} stroke="#f5eee2" strokeWidth="21" opacity=".88"/>)}
 {[-112,60].map(y=><path key={"y"+y} d={`M${project(-370,y).join(' ')} L${project(370,y).join(' ')}`} stroke="#f5eee2" strokeWidth="25" opacity=".88"/>)}
 <path d={route} className="neighborhood-route-shadow" pathLength="1" stroke="#72452e" opacity=".22" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
 <path d={route} className="neighborhood-route" pathLength="1" stroke="#c66535" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
 {blocks.slice().sort((a,b)=>a[0]+a[1]-b[0]-b[1]).map(([x,y,w,d,h],i)=>{
  const a=project(x,y),b=project(x+w,y),c=project(x+w,y+d),e=project(x,y+d),A=project(x,y,h),B=project(x+w,y,h),C=project(x+w,y+d,h),E=project(x,y+d,h);
  return <g key={i}><polygon points={P([a,b,c,e].map(([u,v])=>[u+21,v+11]))} fill="#65584a" opacity=".19" filter="url(#housing-shadow)"/><polygon points={P([b,c,C,B])} fill="url(#porcelain-side)" stroke="#c5bcad" strokeWidth=".8"/><polygon points={P([e,c,C,E])} fill="url(#porcelain-face)" stroke="#bcb3a5" strokeWidth=".8"/><polygon points={P([A,B,C,E])} fill="url(#porcelain-top)" stroke="#e8e0d4" strokeWidth="1.3"/></g>
 })}
 <circle className="neighborhood-marker" cx={end[0]} cy={end[1]} r="17" fill="#c66535" stroke="#fff3df" strokeWidth="6"/>
 </svg>}
