/** London sea-scale timber frame, adapted from the V4 Tudor shop grammar:
 * masonry plinth, separately jettied floors, framed panels, steep roof and chimney.
 * The far shell uses the same dimensions, with no small decorative geometry.
 */
export function tudorExterior(k, w, h, d, wall, roof, jetty, detailed, gableFront) {
  const beam='#594334', stone='#948673', brick='#885645', floor=h*.48, over=jetty?.17:0;
  k.box(0,-1.5,0,w*.96,1.8,d*.96,stone);
  k.box(0,.3,0,w,floor-.3,d,wall);
  k.box(0,floor,0,w+over,h-floor,d+over,wall);
  const W=w+over,D=d+over,rise=(gableFront?W:D)*.64;
  if(gableFront){
    const a=W/2,b=D/2+.18,t=h+rise;
    k.quad([-a-.18,h-.14,-b],[-a-.18,h-.14,b],[0,t,b],[0,t,-b],roof);
    k.quad([a+.18,h-.14,b],[a+.18,h-.14,-b],[0,t,-b],[0,t,b],roof);
    k.tri([-a,h,D/2],[a,h,D/2],[0,t,D/2],wall);
    k.tri([a,h,-D/2],[-a,h,-D/2],[0,t,-D/2],wall);
  }else k.roof(0,h,0,W,rise,D,roof,wall);
  k.box(W*.28,h+rise*.55,-D*.12,.42,rise*.55+.6,.43,brick);
  if(!detailed)return;
  // Flat front-facing strips preserve timber silhouette without dozens of boxes.
  const strip=(x0,y0,x1,y1,z,wd)=>{
    const l=Math.hypot(x1-x0,y1-y0),a=-(y1-y0)*wd/(2*l),b=(x1-x0)*wd/(2*l);
    const q=[[x0+a,y0+b,z],[x0-a,y0-b,z],[x1-a,y1-b,z],[x1+a,y1+b,z]];
    if(z<0)q.reverse();k.quad(...q,beam);
  };
  for(const s of [-1,1]){
    for(const [lo,hi,ww,dd] of [[.3,floor,w,d],[floor,h,W,D]]){
      const z=s*(dd/2+.012),edge=ww*.48;
      for(const y of [lo+.05,hi-.07])strip(-edge,y,edge,y,z,.11);
      for(const x of [-edge,-ww*.16,ww*.16,edge])strip(x,lo,x,hi,z,.10);
      // Braces run within the outer bays; openings remain readable.
      strip(-edge,lo+.14,-ww*.16,hi-.16,z,.085);
      strip(edge,lo+.14,ww*.16,hi-.16,z,.085);
      for(const x of [-ww*.26,ww*.26]) {
        const y=lo+(hi-lo)*.36, H=(hi-lo)*.40, a=ww*.105;
        k.window(x,y,z,2*a,H,s===1?0:1);
        strip(x-a,y,x-a,y+H,z+s*.038,.065);
        strip(x+a,y,x+a,y+H,z+s*.038,.065);
        strip(x,y,x,y+H,z+s*.04,.045);
      }
    }
    if(gableFront){const z=s*(D/2+.018);strip(-W*.49,h,0,h+rise,z,.10);strip(0,h+rise,W*.49,h,z,.10);strip(0,h,0,h+rise,z,.09);k.window(0,h+.25,z,W*.22,rise*.3,s===1?0:1);}
  }
  if(jetty)k.box(0,floor-.09,0,W+.10,.12,D+.10,beam);
  k.box(W*.28,h+rise*1.10+.59,-D*.12,.54,.12,.55,'#ac8c75');
}
