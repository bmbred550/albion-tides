/** Shared historical vegetation studies; native Kit adapter for city, sea and Rutter.
 * Reference-to-3D Vegetation V1: stable species recipes, scale/placement separate, one opaque mesh.
 * L0 specimen, L1 prominent city, L2 approach, L3 background. See docs/VEGETATION.md.
 */
import * as THREE from 'three';
import { Kit } from '../world/kit.js';
import { limb } from '../world/beasts.js';
import { rng } from '../world/noise.js';

export const VEGETATION = Object.freeze({
  oak: { height: 7, botanical: 'Quercus robur', bark: '#776047', shade: '#35552c', sun: '#87a451' },
  'coconut-palm': { height: 8, botanical: 'Cocos nucifera', bark: '#948069', shade: '#2c633c', sun: '#8fae53' },
  clove: { height: 8, botanical: 'Syzygium aromaticum', bark: '#74553d', shade: '#24533a', sun: '#77a45d' },
});
const TAU = Math.PI * 2, UP = new THREE.Vector3(0, 1, 0), v = (x,y,z) => new THREE.Vector3(x,y,z);
const mix = (a,b,t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const polar = (a, r, y = 0) => v(Math.cos(a)*r,y,Math.sin(a)*r);
const two = (k,a,b,c,color,under = color) => { k.tri(a.toArray(),b.toArray(),c.toArray(),color); k.tri(c.toArray(),b.toArray(),a.toArray(),under); };
const rod = (k, points, radii, color, seg, rings) => limb(k, points.map((p,i) => [...p.toArray(),radii[i]]),color,{seg,rings});

// Sculpt folded leaves rather than green spheres. On the oak, the lobed
// silhouette is a stylized spray; clove leaves are narrow and unlobed.
function leaf(k, p, dir, len, width, color, lobed = false) {
  const d=dir.clone().normalize(), u=new THREE.Vector3().crossVectors(d,UP);
  if(u.lengthSq()<.001) u.set(1,0,0); else u.normalize();
  const n=new THREE.Vector3().crossVectors(u,d).normalize();
  const edge=(t,w)=>p.clone().addScaledVector(d,t*len).addScaledVector(u,w*width);
  const center=p.clone().addScaledVector(d,len*.52).addScaledVector(n,width*.15);
  const shape=lobed ? [[0,0],[.18,.34],[.32,.54],[.43,.30],[.57,.54],[.68,.30],[.8,.33],[1,0]] : [[0,0],[.32,.50],[.73,.34],[1,0]];
  const under=mix(color,'#213d28',.22);
  for(const s of [-1,1]) for(let i=0;i<shape.length-1;i++){
    const [a,b]=shape[i], [c,f]=shape[i+1];
    two(k,center,edge(a,b*s),edge(c,f*s),color,under);
  }
}

// English oak: a low, spreading crown with forked scaffold limbs. Keep the
// branch topology fixed across LODs; smaller sprays are omitted at distance.
function oakTree(k,lod,seed) {
  const p=VEGETATION.oak,r=rng(seed), root=v(0,0,0), fork=v(.015,.34,-.012), top=v(-.035,.85,.025);
  const bark=(t,pt)=>mix('#76604a','#42372b',.18+.23*(.5+.5*Math.sin(pt[0]*141+pt[2]*97)));
  rod(k,[root,v(-.012,.12,.012),fork,v(-.018,.57,.022),top],[.054,.043,.031,.018,.0025],bark,lod===3?4:lod===2?6:9,lod===3?3:lod===2?5:12);
  if(lod<2)for(let i=0;i<5;i++){const a=i*TAU/5+.3;rod(k,[polar(a,.083,0),polar(a,.042,.045),v(0,.15,0)],[.008,.022,.021],bark,5,3)}
  const limbs=Array.from({length:7},(_,i)=>{
    const a=i*2.399+(r()-.5)*.8, y=.28+i*.043+(r()-.5)*.045, R=(.40-i*.018)*(.88+r()*.24);
    const start=v(.006,y,0), elbow=polar(a,R*.43,y+.045), tip=polar(a,R,Math.min(.88,y+.20+r()*.035));
    return {start,elbow,tip,a}
  });
  const puff=(c,rx,ry,rz,i)=>{
    const q=rng(seed*991+i*131+11);
    const lo=mix('#2f4d28','#55743a',q()*.65),hi=mix('#648442','#8ca559',q()*.8);
    k.puff(c.x,c.y,c.z,rx,ry,rz,lo,hi,{seed:seed*20+i,seg:lod===3?6:lod===2?7:lod===1?8:9,rings:lod===3?3:lod===2?3:4,lump:.28,ref:[0,.51,0]});
    const leaves=lod===0?16:lod===1?6:lod===2?2:0;
    for(let j=0;j<leaves;j++){
      const a=q()*TAU, y=(q()-.25)*ry, pos=c.clone().add(v(Math.cos(a)*rx*.92,y,Math.sin(a)*rz*.92));
      const l=.034*(.7+q()*.6);
      leaf(k,pos,polar(a,1,(q()-.45)*.9),l,l*.72,mix(lo,hi,.5+q()*.5),lod<=1);
    }
  };
  limbs.forEach(({start,elbow,tip,a},i)=>{
    if(lod<3||i%3===0)rod(k,[start,elbow,tip],[.024-i*.0015,.014-i*.0008,.002],bark,lod===3?3:lod===2?4:6,lod===3?2:lod===2?3:6);
    if(lod===3){if(i%2===0)puff(elbow.clone().lerp(tip,.64).add(v(0,.075,0)),.232,.166,.212,i);return;}
    const q=rng(seed+i*37),side=polar(a+Math.PI/2,.095+q()*.025,.055);
    const c1=elbow.clone().lerp(tip,.63).add(side),c2=tip.clone().addScaledVector(side,-.7);
    if(lod<=1)for(const c of [c1,c2])rod(k,[elbow,elbow.clone().lerp(c,.55),c],[.009,.005,.0013],bark,4,3);
    puff(c1.clone().add(v(0,.055,0)),.132,.112,.12,i*3);
    puff(c2.clone().add(v(0,.045,0)),.145,.112,.132,i*3+1);
    if(lod<=1)puff(elbow.clone().add(v(0,.18,0)),.10,.10,.11,i*3+2);
  });
  puff(v(-.02,.87,.01),.15,.12,.145,99);
  if(lod<=1)puff(v(.035,.72,-.01),.13,.14,.13,100);
}

function broadleaf(k, species, lod, seed) {
  const oak=species==='oak', p=VEGETATION[species], r=rng(seed);
  const root=v(0,0,0), trunk=[root,v(.013,.23,-.01),v(-.014,.49,.012),v(.014,.73,0),v(.02,.92,0)];
  const bark=(t,pt)=>mix(p.bark,'#4e4133',.15+(.5+.5*Math.sin(pt[0]*190+pt[2]*130))*.18+t*.07);
  rod(k,trunk,oak?[.048,.033,.024,.014,.002]:[.037,.028,.018,.009,.001],bark,lod===3?4:lod===2?6:9,lod===3?3:lod===2?6:12);
  if(lod<=1) for(let j=0;j<5;j++){const a=j*TAU/5;rod(k,[polar(a,.082,0),polar(a,.047,.035),v(0,.14,0)],[.01,.021,.022],p.bark,5,3);}
  // All detail levels use the same seed and branch tips. Lower crown sits
  // on curved branches; foliage fills interior and terminal sprays.
  const branches=Array.from({length:10},(_,i)=>{
    const a=i*2.399+(r()-.5)*.75, y=.29+i*.045+(r()-.5)*.085;
    const spread=(oak ? .40:.23)*(1-(oak ? .48:.68)*i/10)*(.86+r()*.26);
    const start=v(0,y,0), end=polar(a,spread,Math.min(.94,y+(oak ? .18:.22)+(r()-.5)*.055));
    const elbow=start.clone().lerp(end,.48).add(v(0,-.035,0));
    return {start,elbow,end,a};
  });
  for(let i=0;i<branches.length;i++){
    const {start,elbow,end,a}=branches[i], inner=elbow.clone().lerp(end,.54).add(v(0,.05,0));
    if(lod<3||i%3===0) rod(k,[start,elbow,end],[oak ? .018:.013,.009,.0014],bark,lod<=1?6:lod===2?4:3,lod<=1?5:lod===2?3:2);
    const q=rng(seed*991+i*131+11);
    const clusters=lod===3?[inner.clone().lerp(end,.5)]:[inner,end.clone().add(v(0,.023,0))];
    for(let j=0;j<clusters.length;j++){
      const c=clusters[j], size=(oak ? .148:.105)*(1-.28*i/10)*(j===0?1.13:1);
      const tint=mix(p.shade,p.sun,q()*.28), top=mix(p.sun,p.shade,q()*.23);
      k.puff(c.x,c.y,c.z,size*(lod===3?1.38:1),size*.82,size*.96,tint,top,{seed:seed*20+i*3+j,seg:lod===3?4:lod===2?5:9,rings:lod===3?2:lod===2?3:5,lump:.27,ref:[0,.48,0]});
      if(lod===3)continue;
      const leaves=lod===0?22:lod===1?8:4;
      if(oak) for(let f=0;f<leaves;f++){
        const angle=q()*TAU, y=(q()-.34)*size*1.12, out=polar(angle,size*(.90+q()*.22),y);
        const pos=c.clone().add(out), d=polar(angle,1,(q()-.55)*.76);
        const l=.051*(lod===2?1.22:1)*(0.8+q()*.45);
        leaf(k,pos,d,l,l*.70,mix(p.shade,p.sun,.35+q()*.65),lod<=1);
      } else for(let f=0;f<leaves/2;f++){
        // Clove is opposite-leaved: pairs grow either side of short shoots.
        const angle=q()*TAU, y=(q()-.34)*size*1.12, pos=c.clone().add(polar(angle,size*(.90+q()*.22),y));
        const l=.039*(lod===2?1.18:1)*(.8+q()*.45);
        for(const e of [-1,1]) leaf(k,pos,polar(angle+e*1.03,1,(q()-.52)*.64),l,l*.47,mix(p.shade,p.sun,.35+q()*.65));
      }
      if(!oak&&lod===0&&i%2===0&&j===1){
        // At this camera scale the small terminal red buds are intentionally
        // enlarged for recognition. Four clustered, elongated unopened buds.
        for(let b=0;b<4;b++){
          const pos=c.clone().add(polar(a+b*1.45,size*.65,size*.65));
          const tip=pos.clone().add(polar(a+b*.9,.008,.021));
          rod(k,[pos,tip],[.0038,.0032],'#bd6551',4,2);
          k.puff(tip.x,tip.y,tip.z,.0058,.0052,.0058,'#a84336','#e9a47e',{seg:5,rings:3,seed:b+seed});
        }
      }
    }
  }
  k.puff(.006,.9,0,oak ? .10:.08,.088,oak ? .09:.075,p.shade,p.sun,{seg:lod<=1?7:5,rings:3,seed:seed+41,lump:.18});
}

function palm(k,lod,seed) {
  const p=VEGETATION['coconut-palm'], r=rng(seed), lean=.12+(r()-.5)*.10, sway=(r()-.5)*.07;
  const stem=(t)=>v(lean*t*t,.81*t,sway*Math.sin(t*Math.PI));
  const n=[14,11,7,4][lod], rings=Array.from({length:n+1},(_,i)=>stem(i/n));
  rod(k,rings,rings.map((_,i)=>.026-.012*i/n),p.bark,lod<=1?8:5,n);
  if(lod<=1) for(let i=1;i<13;i++){
    const t=i/14, pt=stem(t), step=stem(t+.009); rod(k,[pt,step],[.028-.012*t,.027-.012*t],i%2?'#9c8874':'#786b59',7,1);
  }
  const top=stem(1); k.puff(top.x,top.y,top.z,.034,.045,.033,'#5d6e36','#9ca45b',{seg:6,rings:3,seed});
  if(lod<=1) for(let i=0;i<5;i++){const c=top.clone().add(polar(i*TAU/5,.035,-.028)); k.puff(c.x,c.y,c.z,.021,.028,.022,'#7e7644','#a6ac63',{seg:6,rings:3,seed:seed+i});}
  const fronds=Array.from({length:12},(_,i)=>({a:i*TAU/12+(r()-.5)*.22,l:.26+r()*.11,rise:.07+r()*.13,sag:.11+r()*.10}));
  for(let i=0;i<fronds.length;i++){
    const {a,l,rise,sag}=fronds[i], d=polar(a,1), side=polar(a+Math.PI/2,1);
    if(lod===3&&i%2)continue;
    const curve=t=>top.clone().addScaledVector(d,l*t).add(v(0,rise*Math.sin(Math.PI*t)-sag*t*t,0));
    const seg=[16,10,5,3][lod], width=t=>.067*Math.sin(Math.PI*t*.94)+.004;
    for(let j=0;j<seg;j++){
      const t=j/seg,u=(j+1)/seg,A=curve(t),B=curve(u);
      for(const sign of [-1,1]){
        const edge=(P,t)=>P.clone().addScaledVector(side,width(t)*sign).add(v(0,-width(t)*.43,0));
        const C=edge(A,t),D=edge(B,u), col=mix(p.shade,p.sun,.40+(i%3)*.10+j/seg*.14);
        if(lod<=1){
          // Narrow leaflets separated by gaps, with a folded midrib.
          const dir=side.clone().multiplyScalar(sign).addScaledVector(d,.28).add(v(0,-.39,0));
          leaf(k,A,dir,width(t)*1.62,width(t)*.58,col);
          // A narrow folded green rachis keeps the crown coherent at phone scale.
          const ca=A.clone().lerp(C,.20), db=B.clone().lerp(D,.20);
          two(k,A,B,db,col,mix(col,p.shade,.25)); two(k,A,db,ca,col,mix(col,p.shade,.25));
        }else{
          two(k,A,B,D,col,mix(col,p.shade,.25)); two(k,A,D,C,col,mix(col,p.shade,.25));
        }
      }
    }
    if(lod<=1) rod(k,Array.from({length:7},(_,j)=>curve(j/6)),Array.from({length:7},(_,j)=>.0033*(1-j/7)),'#9b9e57',4,6);
  }
}

/** Draw in the current Kit frame. Caller supplies physical/display height.
 * Ground-aligned recipe uses relative height; fixed plant rotation and scale
 * are owned by the instance or the existing coast/town placement.
 */
export function drawPlant(k,species,lod=2,seed=19) {
  if(!Object.hasOwn(VEGETATION,species)||!Number.isInteger(lod)||lod<0||lod>3) throw new RangeError('unknown vegetation recipe or LOD');
  if(species==='coconut-palm') palm(k,lod,seed); else if(species==='oak') oakTree(k,lod,seed); else broadleaf(k,species,lod,seed);
}
export function plantGeometry(species,lod,seed=19,height=VEGETATION[species]?.height) {
  const k=new Kit(); k.at(0,0,0,0,height); drawPlant(k,species,lod,seed); return k.geometry();
}
export const cityPlant = (id,kind) => id==='london'&&kind===0?'oak':id==='matavai'&&kind===1?'coconut-palm':null;
/** Preserve placements; use more detail on central and waterfront trees only.
 * Per-port ceilings bound mobile work in dense groves, rather than one L0 per tree.
 */
export function cityPlantLevel(id,x,z,high) {
  const prominent=id==='london'?(Math.abs(x)<40&&z>-40 || x>=-108&&x<=-85&&z>=-28&&z<=-12):Math.abs(x)<35&&z>10;
  return prominent?(high?1:2):3;
}
