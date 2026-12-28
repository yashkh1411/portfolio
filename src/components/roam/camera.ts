import { Vector3 } from 'three';

type Key = { p:number; position:[number,number,number]; target:[number,number,number] };
const keys:Key[]=[
 {p:0,position:[5.4,12.3,12.6],target:[-.1,.05,.3]},
 {p:.24,position:[5.4,12.3,12.6],target:[-.1,.05,.3]},
 {p:.42,position:[4.3,10.5,10.2],target:[-.1,.15,.2]},
 {p:.58,position:[4.6,5.8,3.1],target:[1.964,.35,-2.858]},
 {p:.68,position:[-1.8,4.9,3.7],target:[-.896,.2,-2.438]},
 {p:.79,position:[-4.3,5.2,7.3],target:[-.826,.2,3.366]},
 {p:.9,position:[-3.0,4.1,6.8],target:[-.826,.48,3.366]},
 {p:1,position:[-2.65,3.55,6.35],target:[-.826,.55,3.366]},
];
const same=(a:number[],b:number[])=>a.every((v,i)=>Math.abs(v-b[i])<.0001);

/** Cubic Hermite shares its tangent across camera keys; the flight never
 * brakes at every waypoint. Repeated frames explicitly define story holds. */
function tangent(index:number,kind:'position'|'target',axis:number){
  const at=keys[index],before=keys[index-1],after=keys[index+1];
  if(!before||!after||same(before[kind],at[kind])||same(after[kind],at[kind]))return 0;
  return (after[kind][axis]-before[kind][axis])/(after.p-before.p)*.72;
}
function sample(p:number,kind:'position'|'target',out:Vector3){
  let next=keys.findIndex(k=>k.p>=p);if(next<1)next=1;
  const i=next-1,a=keys[i],b=keys[next],span=b.p-a.p,t=Math.max(0,Math.min(1,(p-a.p)/span));
  const t2=t*t,t3=t2*t;
  const values=[0,1,2].map(axis=>(2*t3-3*t2+1)*a[kind][axis]+(t3-2*t2+t)*span*tangent(i,kind,axis)+(-2*t3+3*t2)*b[kind][axis]+(t3-t2)*span*tangent(next,kind,axis));
  out.set(values[0],values[1],values[2]);
}
export function sampleAtlasCamera(progress:number,position:Vector3,target:Vector3){sample(progress,'position',position);sample(progress,'target',target);}
