/** London oak V2: a branching skeleton, textured bark and layered oak leaf
 * sprays. Uses the existing city kit's timber and oak quadrant of leaf.webp.
 * All levels share the same skeleton/seed; no opaque canopy filler. */
import * as THREE from 'three';
import { rng } from '../../../js/world/noise.js';
const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const TAU=Math.PI*2, up=V(0,1,0), polar=(a,r,y)=>V(Math.cos(a)*r,y,Math.sin(a)*r);
const color=(hex)=>new THREE.Color(hex);
const buffer=()=>({p:[],n:[],c:[],u:[],i:[]});
function vertex(b,p,n,c,u,v) {
  const idx=b.p.length/3; b.p.push(p.x,p.y,p.z); b.n.push(n.x,n.y,n.z);
  b.c.push(c.r,c.g,c.b); b.u.push(u,v); return idx;
}
function geometry(b) {
  const g=new THREE.BufferGeometry();
  for(const [name,key,size] of [['position','p',3],['normal','n',3],['color','c',3],['uv','u',2]])
    g.setAttribute(name,new THREE.Float32BufferAttribute(b[key],size));
  g.setIndex(b.i); g.computeBoundingSphere(); return g;
}
export function oakLayers(lod=1, seed=19, height=7.1) {
  if(!Number.isInteger(lod)||lod<0||lod>3||!Number.isFinite(height)||height<=0) throw new RangeError('oak level or height');
  const r=rng(seed), timber=buffer(), leaf=buffer(), roots=[], limbs=[], sprays=[];
  // 1. Ground flare, curved bole, taper and live crown leader.
  const trunk=[V(0,-.004,0),V(.005,.055,-.004),V(.014,.22,-.008),V(-.013,.42,.009),V(.013,.61,.006),V(-.018,.79,-.014)];
  const radii=[.056,.032,.029,.022,.013,.002];
  for(let j=0;j<5;j++){
    const a=TAU*j/5+(r()-.5)*.4;
    roots.push({p:[polar(a,.092+r()*.02,-.002),polar(a,.049,.021),V(0,.085,0)],rr:[.002,.016,.018]});
  }
  // 2. Individual primary forks, ascending unevenly into a spreading crown.
  for(let j=0;j<8;j++){
    const a=j*2.399+(r()-.5)*.65, y=.28+j*.046+(r()-.5)*.04;
    const spread=(.33-.13*j/7)*(.86+.27*r());
    const end=polar(a,spread,Math.min(.83,y+.20+(r()-.5)*.075));
    const start=V(0,y,0), elbow=start.clone().lerp(end,.44).add(V(0,-.035,0)), fork=start.clone().lerp(end,.75).add(V(0,.025,0));
    const rad=.018-.008*j/7;
    limbs.push({p:[start,elbow,fork,end],rr:[rad,rad*.66,rad*.37,.0018],primary:true});
    // 3. Secondary forks. Every cluster belongs to a visible branch tip.
    for(let k=0;k<2;k++){
      const side=k===0?-1:1, b=a+side*(.62+r()*.5), extent=.075+r()*.055;
      const tip=end.clone().add(polar(b,extent,-.01+r()*.09));
      const mid=fork.clone().lerp(tip,.53).add(V(0,.025,0));
      limbs.push({p:[fork,mid,tip],rr:[rad*.43,rad*.24,.001],primary:false});
      sprays.push({p:tip.clone().add(V(0,.038,0)),rad:.102+r()*.026});
    }
    sprays.push({p:end.clone().add(V(0,.065,0)),rad:.12+r()*.025});
  }
  sprays.push({p:trunk.at(-1).clone().add(V(0,.056,0)),rad:.135});
  // 4. Bark layer, continuous rings, shared UVs; separate root/limb budgets.
  const bark=color('#a59881');
  const tube=(p,rr,seg)=>{
    const start=timber.p.length/3; let run=0;
    const ref=V(.31,.09,1).normalize();
    for(let i=0;i<p.length;i++){
      if(i) run+=p[i].distanceTo(p[i-1])*height;
      const d=p[Math.min(i+1,p.length-1)].clone().sub(p[Math.max(0,i-1)]).normalize();
      const u=V().crossVectors(d,Math.abs(d.dot(ref))>.96?up:ref).normalize(), w=V().crossVectors(d,u).normalize();
      for(let j=0;j<=seg;j++){
        const a=TAU*j/seg, n=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w,Math.sin(a));
        const wave=1+(i===0?.12:.055)*Math.cos(3*a+seed);
        const point=p[i].clone().addScaledVector(n,rr[i]*wave).multiplyScalar(height);
        const tint=bark.clone().multiplyScalar(.78+.18*(.5+.5*Math.cos(a*3+seed))+.04*i);
        vertex(timber,point,n,tint,j/seg*TAU*rr[0]*height/1.6,run/1.6);
      }
    }
    for(let i=0;i<p.length-1;i++)for(let j=0;j<seg;j++){
      const a=start+i*(seg+1)+j,b=a+seg+1;
      timber.i.push(a,a+1,b+1,a,b+1,b);
    }
  };
  tube(lod===3?[trunk[0],trunk[2],trunk[4],trunk[5]]:trunk,lod===3?[radii[0],radii[2],radii[4],radii[5]]:radii,[12,9,6,5][lod]);
  if(lod<=1)for(const {p,rr} of roots)tube(p,rr,lod===0?5:4);
  for(const {p,rr,primary} of limbs){
    if(!primary&&lod>=2)continue;
    if(lod===3)tube([p[0],p[2],p.at(-1)],[rr[0],rr[2],rr.at(-1)],3);
    else tube(p,rr,primary?[8,5,4][lod]:[5,3][lod]);
  }
  // 5. Leaf layer: inner sprays build volume and dark depth, outer sprays
  // break the silhouette with genuine alpha-cutout oak leaf texture.
  // Stable samples at each LOD (coarser cards increase size to compensate).
  const center=V(0,.62,0), cr=rng(seed+601), base=color('#f2f4dc');
  const cards=[22,19,8,3][lod];
  for(const {p,rad} of sprays){
    for(let j=0;j<22;j++){
      const y=2*cr()-1, a=TAU*cr(), h=Math.sqrt(1-y*y), n=V(h*Math.cos(a),y,h*Math.sin(a));
      const depth=.25+.75*cr(), tilt=V(cr()-.5,cr()-.5,cr()-.5), variation=.85+.3*cr(), angle=TAU*cr();
      if(j>=cards)continue;
      const pos=p.clone().addScaledVector(n,rad*depth); pos.y=p.y+(pos.y-p.y)*.82;
      const global=pos.clone().sub(center).normalize(), normal=global.addScaledVector(n,.65).addScaledVector(up,.38).normalize();
      const face=normal.clone().multiplyScalar(.55).addScaledVector(tilt,1.25).normalize();
      const u=V().crossVectors(face,Math.abs(face.y)>.94?V(1,0,0):up).normalize(), w=V().crossVectors(face,u);
      const right=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(w,Math.sin(angle)), vertical=V().crossVectors(face,right);
      const half=[.067,.072,.105,.147][lod]*variation;
      const shade=(.62+.38*Math.min(1,Math.max(0,(pos.y-.31)/.64)))*(.82+.18*depth)*variation;
      const tint=base.clone().multiplyScalar(shade);
      const idx=leaf.p.length/3;
      for(const [x,z,U,W] of [[-1,-1,.002,.502],[1,-1,.498,.502],[1,1,.498,.998],[-1,1,.002,.998]])
        vertex(leaf,pos.clone().addScaledVector(right,x*half).addScaledVector(vertical,z*half).multiplyScalar(height),normal,tint,U,W);
      leaf.i.push(idx,idx+1,idx+2,idx,idx+2,idx+3);
    }
  }
  // Uniform fit keeps the city plan's tree height unchanged while preserving proportions.
  const ymax=Math.max(...leaf.p.filter((_,i)=>i%3===1)), scale=height/ymax;
  for(const b of [timber,leaf])for(let i=0;i<b.p.length;i++)b.p[i]*=scale;
  return [{material:'timber',geometry:geometry(timber)},{material:'leaf',geometry:geometry(leaf)}];
}
