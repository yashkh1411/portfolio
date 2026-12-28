import * as THREE from 'three';
import gsap from 'gsap';
import { pointer, reduced } from '../lib/bus';
export function mountSphere(canvas: HTMLCanvasElement, parent: HTMLElement) {
 const r = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
 r.setPixelRatio(Math.min(devicePixelRatio,1.75));
 const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(35,1,.1,100);
 camera.position.set(0,3.8,8.5);camera.lookAt(0,0,0);
 const system=new THREE.Group();scene.add(system);
 const loader=new THREE.TextureLoader(), textures:THREE.Texture[]=[];
 const map=(n:string)=>{const t=loader.load('/assets/solar/'+n+'.webp');t.colorSpace=THREE.SRGBColorSpace;textures.push(t);return t;};
 system.add(new THREE.Mesh(new THREE.SphereGeometry(.55,48,32),new THREE.MeshBasicMaterial({map:map('sun')})));
 scene.add(new THREE.AmbientLight(0xffffff,2));scene.add(new THREE.PointLight(0xffd9a0,35));
 const pivots:THREE.Group[]=[];
 ['mercury','venus','earth','mars'].forEach((name,i)=>{
   const radius=1.05+i*.51;
   const points=Array.from({length:129},(_,j)=>new THREE.Vector3(Math.cos(j/128*Math.PI*2)*radius,0,Math.sin(j/128*Math.PI*2)*radius));
   system.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x9a8770,transparent:true,opacity:.5})));
   const pivot=new THREE.Group(),body=new THREE.Mesh(new THREE.SphereGeometry([.1,.14,.18,.13][i],32,24),new THREE.MeshStandardMaterial({map:map(name),roughness:.8}));
   body.position.x=radius;pivot.add(body);system.add(pivot);pivots.push(pivot);
 });
 let visible=true;
 const io=new IntersectionObserver(([e])=>visible=e.isIntersecting);io.observe(parent);
 const resize=()=>{const b=parent.getBoundingClientRect();r.setSize(b.width,b.height,false);camera.aspect=b.width/b.height;camera.updateProjectionMatrix();};
 const ro=new ResizeObserver(resize);ro.observe(parent);resize();
 const tick=(t:number)=>{if(!visible||document.hidden)return;system.rotation.x=pointer.sny*.12;system.rotation.z=pointer.snx*.15;pivots.forEach((p,i)=>p.rotation.y=(reduced?0:t*.18/(i+1))+i*1.8);r.render(scene,camera);};
 if(!reduced)gsap.ticker.add(tick);tick(0);
 return()=>{gsap.ticker.remove(tick);io.disconnect();ro.disconnect();scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Line){o.geometry.dispose();(o.material as THREE.Material).dispose();}});textures.forEach(t=>t.dispose());r.dispose();};
}
