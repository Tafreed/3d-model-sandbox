// airside detail module for Hartsfield-Jackson Atlanta International Airport (KATL / ATL):
// - FAA/ICAO mandatory red runway-holding signs, taxiway location & junction direction signs across KATL's 5-runway taxiway grid
// - 4-unit PAPI & 900 m FAA ALSF-2 / MALSR high-intensity approach-light structures (08L/26R, 08R/26L, 09L/27R, 09R/27L, 10/28)
// - Iconic KATL Taxiway Victor (V) End-Around Taxiway angled green/white visual blast screen west of Runway 08R
// - Apron high-mast LED floodlights, per-aircraft SafeGate VDGS displays & red ERA lines across Concourses T, A, B, C, D, E & F
// - Full Atlanta hub GSE fleet: pushback tugs, dual ULD loaders, LD3 trains, belt loaders, catering hi-lifts, hydrant fuelers & yellow ATL Ops SUVs
import * as THREE from 'three';

export function build(ctx){
  const {V,ang,sub,len,nrm,hash,rng,mergeGeometries,G,RW,K,twyGroups,PARKED,STANDS,nearTerm,light,onNight}=ctx;
  const PI=Math.PI,D2R=PI/180;
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  const leftOf=d=>[-d[1],d[0]];

  const segDist=(p,a,b)=>{const ab=sub(b,a),l2=dot(ab,ab)||1;let t=dot(sub(p,a),ab)/l2;t=Math.max(0,Math.min(1,t));return len(sub(p,add(a,mul(ab,t))))};
  const TW=K('twy');
  const SEGS=[];for(const w of TW)for(let i=0;i<w.p.length-1;i++)SEGS.push([w.p[i],w.p[i+1],w.ref||'']);
  const twyDist=p=>{let m=1e9;for(const [a,b] of SEGS){if(Math.abs(a[0]-p[0])>400&&Math.abs(b[0]-p[0])>400)continue;const d=segDist(p,a,b);if(d<m)m=d}return m};
  const nearTwyRef=p=>{let m=1e9,r='';for(const [a,b,ref] of SEGS){if(!ref)continue;const d=segDist(p,a,b);if(d<m){m=d;r=ref}}return r};
  const rwLocal=(r,p)=>{const v=sub(p,r.a);return{s:dot(v,r.u),o:dot(v,r.n)}};
  const onRunway=(p,pad)=>RW.some(r=>{const {s,o}=rwLocal(r,p);return Math.abs(o)<r.w/2+pad&&s>r.stop[0]-pad&&s<r.stop[1]+pad});
  const inPoly=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];
    if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1]+1e-12)+a[0])c=!c}return c};
  const APR=K('apron').map(a=>a.p),BLD=[...K('term'),...K('hangar')].map(b=>b.p);
  const onApron=p=>APR.some(a=>inPoly(p,a)),inBld=p=>BLD.some(b=>inPoly(p,b));
  const ENV=[...PARKED.map(o=>({c:o.c,d:o.dir,hw:o.T.span/2+3,hl:o.T.len/2+4})),
    ...STANDS.filter(s=>!s.used).map(s=>({c:add(s.s.p,mul(s.dir,-19)),d:s.dir,hw:19,hl:22}))];
  const inEnv=p=>ENV.some(e=>{const v=sub(p,e.c);return Math.abs(dot(v,e.d))<e.hl&&Math.abs(dot(v,leftOf(e.d)))<e.hw});

  const paint=(g,hex)=>{const c=new THREE.Color(hex),n=g.attributes.position.count,a=new Float32Array(n*3);
    for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));if(g.attributes.uv)g.deleteAttribute('uv');return g};
  const E=new THREE.Euler(),M4=new THREE.Matrix4();
  const rot=(g,rx=0,ry=0,rz=0)=>{if(rx||ry||rz)g.applyMatrix4(M4.makeRotationFromEuler(E.set(rx,ry,rz)));return g};
  const BX=(w,h,d,x,y,z,hex,rx,ry,rz)=>paint(rot(new THREE.BoxGeometry(w,h,d),rx,ry,rz).translate(x,y,z),hex);
  const CY=(r1,r2,h,x,y,z,hex,seg=8,rx,ry,rz)=>paint(rot(new THREE.CylinderGeometry(r1,r2,h,seg,1),rx,ry,rz).translate(x,y,z),hex);
  const WHEEL=(x,z,r=.45,wd=.32,hub='#8d9296')=>[CY(r,r,wd,x,r,z,'#161616',10,0,0,PI/2),CY(r*.5,r*.5,wd+.02,x,r,z,hub,6,0,0,PI/2)];
  const at=(g,p,d,y=0)=>{g.rotateY(ang(d));const v=V(p,y);g.translate(v.x,v.y,v.z);return g};

  const S=[],A=[];
  const PAL=['#0b0b0b','#2b2d30','#fff0c8','#ffffff','#ff2414','#ffb21e','#d8dde2','#54585c','#ffd27a'];
  const P_BLACK=0,P_DARK=1,P_WARM=2,P_WHITE=3,P_RED=4,P_SODIUM=8;
  const SH=96,SIGN_FONT=`700 ${Math.round(SH*.74)}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
  const meas=document.createElement('canvas').getContext('2d');meas.font=SIGN_FONT;
  const segW=s=>{const t=s.t?meas.measureText(s.t).width:0;if(s.k==='dir'){const n=(s.l?1:0)+(s.r?1:0)+(s.a?1:0);return Math.ceil(t+n*SH*.72+SH*.36)}return Math.ceil(Math.max(t+SH*.42,SH*.9))};
  const signW=segs=>segs.reduce((a,s)=>a+segW(s),0);
  const SPECS=new Map();
  const spec=segs=>{const key=JSON.stringify(segs);if(!SPECS.has(key))SPECS.set(key,{segs,w:signW(segs),rect:null,vdgs:segs.vdgs,acft:segs.acft});return SPECS.get(key)};

  function drawArrow(x,cx,cy,s,deg){x.save();x.translate(cx,cy);x.rotate(deg*D2R);x.beginPath();
    x.moveTo(-.075*s,.42*s);x.lineTo(.075*s,.42*s);x.lineTo(.075*s,-.08*s);x.lineTo(.3*s,-.08*s);x.lineTo(0,-.44*s);x.lineTo(-.3*s,-.08*s);x.lineTo(-.075*s,-.08*s);x.closePath();x.fill();x.restore()}
  function drawSign(x,x0,y0,segs){
    let cx=x0;
    for(const s of segs){const w=segW(s);
      if(s.k==='loc'){x.fillStyle='#121212';x.fillRect(cx,y0,w,SH);x.strokeStyle='#f6c400';x.lineWidth=5;x.strokeRect(cx+7,y0+7,w-14,SH-14);x.fillStyle='#f6c400'}
      else if(s.k==='mand'){x.fillStyle='#c8102e';x.fillRect(cx,y0,w,SH);x.strokeStyle='#111';x.lineWidth=3;x.strokeRect(cx+1.5,y0+1.5,w-3,SH-3);x.fillStyle='#ffffff'}
      else{x.fillStyle='#f6c400';x.fillRect(cx,y0,w,SH);x.strokeStyle='#111';x.lineWidth=3;x.strokeRect(cx+1.5,y0+1.5,w-3,SH-3);x.fillStyle='#111'}
      x.font=SIGN_FONT;x.textBaseline='middle';x.textAlign='left';
      if(s.k==='dir'){let px=cx+SH*.18;const as=SH*.62;
        if(s.l){drawArrow(x,px+SH*.36,y0+SH/2,as,s.l);px+=SH*.72}
        const tw=meas.measureText(s.t).width;x.fillText(s.t,px,y0+SH*.54);px+=tw;
        if(s.a){drawArrow(x,px+SH*.36,y0+SH/2,as,s.a);px+=SH*.72}
        if(s.r){drawArrow(x,px+SH*.36,y0+SH/2,as,s.r)}}
      else{x.textAlign='center';x.fillText(s.t,cx+w/2,y0+SH*.54)}
      cx+=w}
  }
  function drawVDGS(x,x0,y0,w,h,code='A359'){
    x.fillStyle='#050608';x.fillRect(x0,y0,w,h);
    x.fillStyle='#ffb81c';x.font=`700 ${Math.round(h*.21)}px "Barlow Condensed", Arial, sans-serif`;
    x.textAlign='center';x.textBaseline='middle';x.fillText(code,x0+w/2,y0+h*.17);
    x.fillStyle='#ff2e1f';x.fillText('STOP',x0+w/2,y0+h*.84);
    x.fillStyle='#29e05a';x.fillRect(x0+w*.46,y0+h*.31,w*.08,h*.38);
    x.fillStyle='#ffb81c';for(let i=0;i<5;i++){x.fillRect(x0+w*.18,y0+h*(.33+i*.08),w*.14,h*.03);x.fillRect(x0+w*.68,y0+h*(.33+i*.08),w*.14,h*.03)}
  }

  let ATLAS_W=2048,ATLAS_H=0;const pending=[];
  function ABox(w,h,d,faces){const g=new THREE.BoxGeometry(w,h,d);pending.push({g,faces});return g}
  const ASolid=(w,h,d,pal)=>ABox(w,h,d,[pal,pal,pal,pal,pal,pal]);

  /* 1. FAA / ICAO AIRFIELD SIGNS */
  const SIGN_POS=[];
  const farFrom=(p,m)=>SIGN_POS.every(q=>len(sub(q,p))>m);
  const signOK=(p,clr=13)=>!onRunway(p,8)&&twyDist(p)>clr&&!onApron(p)&&!inBld(p);
  function placeSign(p,f,front,back){
    const W=front.w/SH,Hm=1.05,depth=.22,y=.42+Hm/2;
    const g=ABox(W,Hm,depth,[P_DARK,P_DARK,P_DARK,P_DARK,front,back??P_DARK]);
    A.push(at(g.translate(0,y,0),p,f));
    for(const lx of [-(W/2-.35),W/2-.35]){
      S.push(at(BX(.09,.5,.09,lx,.25,0,'#8b9094'),p,f));
      S.push(at(BX(.42,.08,.42,lx,.04,0,'#bdb9b0'),p,f));
    }
    SIGN_POS.push(p);
  }

  let nMand=0,nLoc=0,nDir=0;
  for(const h of K('hold')){
    let best=null;
    for(const r of RW){const {s,o}=rwLocal(r,h.p);if(Math.abs(o)<185&&s>r.stop[0]-260&&s<r.stop[1]+260&&(!best||Math.abs(o)<Math.abs(best.o)))best={r,s,o}}
    if(!best)continue;
    const {r,o}=best;let f=[Math.cos(h.ang),Math.sin(h.ang)];const toR=mul(r.n,-Math.sign(o));if(dot(f,toR)<0)f=mul(f,-1);
    const lf=leftOf(f),[e1,e2]=r.ends,l1=dot(sub(e1.T(0),h.p),lf),l2=dot(sub(e2.T(0),h.p),lf);
    const des=l1>l2?`${e1.ref}-${e2.ref}`:`${e2.ref}-${e1.ref}`,rev=des.split('-').reverse().join('-');
    const tref=nearTwyRef(h.p);
    for(const side of [1,-1]){const p=add(h.p,mul(lf,21*side));if(onRunway(p,5)||inBld(p)||!farFrom(p,14))continue;
      const segs=tref?(side>0?[{k:'loc',t:tref},{k:'mand',t:des}]:[{k:'mand',t:des},{k:'loc',t:tref}]):[{k:'mand',t:des}];
      placeSign(p,f,spec(segs),spec([{k:'mand',t:rev}]));nMand++}
  }

  const wayLen=w=>{let l=0;for(let i=0;i<w.p.length-1;i++)l+=len(sub(w.p[i+1],w.p[i]));return l};
  const alongWay=(w,dist)=>{let h=dist;for(let i=0;i<w.p.length-1;i++){const a=w.p[i],b=w.p[i+1],s=len(sub(b,a));if(h<=s||i===w.p.length-2){const f=s?Math.min(1,h/s):0;return{p:add(a,mul(sub(b,a),f)),d:nrm(sub(b,a))}}h-=s}return{p:w.p[0],d:[0,1]}};
  for(const [ref,ws] of twyGroups){if(!ref||ref.length>7)continue;
    const sorted=[...ws].sort((a,b)=>wayLen(b)-wayLen(a));const spots=[];
    for(const w of sorted){const l=wayLen(w);if(l<60&&w!==sorted[0])continue;const {p,d}=alongWay(w,l/2);
      if(spots.some(s=>len(sub(s,p))<380))continue;spots.push(p);
      const lf=leftOf(d),sg=spec([{k:'loc',t:ref}]);
      for(const side of [1,-1]){const q=add(p,mul(lf,21*side));if(signOK(q)&&farFrom(q,30)){placeSign(q,d,sg,sg);nLoc++;break}}}
  }

  {const VX=[];for(const w of TW){if(!w.ref||w.ref.length>5)continue;w.p.forEach((q,i)=>VX.push({q,w,i}))}
   const cand=[];
   for(const a of VX){
     for(const b of VX){if(b.w.ref===a.w.ref||Math.abs(a.q[0]-b.q[0])>3||len(sub(a.q,b.q))>3)continue;
       for(const step of [-1,1]){const j=a.i+step;if(j<0||j>=a.w.p.length)continue;
         const prev=a.w.p[j],segL=len(sub(a.q,prev));if(segL<70)continue;
         const f=nrm(sub(a.q,prev)),arrows=[];
         for(const st of [-1,1]){const k=b.i+st;if(k<0||k>=b.w.p.length)continue;const g=nrm(sub(b.w.p[k],b.q));
           const cr=f[0]*g[1]-f[1]*g[0],dt=dot(f,g);let deg=Math.atan2(-cr,dt)/D2R;deg=Math.round(deg/45)*45;if(Math.abs(deg)>135)continue;arrows.push(deg)}
         if(!arrows.length)continue;
         const seg={k:'dir',t:b.w.ref};const L=arrows.filter(x=>x<0),R=arrows.filter(x=>x>0),Z=arrows.filter(x=>x===0);
         if(L.length)seg.l=L[0];if(R.length)seg.r=R[0];if(Z.length&&!L.length)seg.l=0;else if(Z.length)seg.a=0;
         cand.push({p:sub(a.q,mul(f,55)),f,A:a.w.ref,seg,key:a.w.ref+'>'+b.w.ref+'@'+Math.round(a.q[0])+','+Math.round(a.q[1])+step})}}}
   cand.sort((x,y)=>hash(x.key)-hash(y.key));
   for(const c of cand){if(nDir>=75)break;const lf=leftOf(c.f);
     for(const side of [1,-1]){const q=add(c.p,mul(lf,21*side));
       if(signOK(q)&&farFrom(q,60)){const segs=side>0?[{k:'loc',t:c.A},c.seg]:[c.seg,{k:'loc',t:c.A}];placeSign(q,c.f,spec(segs),P_DARK);nDir++;break}}}}

  /* 2. PAPI ON ALL 5 PARALLEL RUNWAYS (10 THRESHOLDS) */
  for(const r of RW)for(const e of r.ends){
    const lf=leftOf(e.dir);let t=360;
    for(const dt of [0,40,-40,80,-80,120]){const tt=360+dt;const q=add(e.T(tt,0),mul(lf,r.w/2+15+13));if(twyDist(q)>26){t=tt;break}}
    for(let i=0;i<4;i++){const q=add(e.T(t,0),mul(lf,r.w/2+15+i*8.5));
      const parts=[BX(1.6,.62,1.05,0,.92,0,'#f2b01e'),BX(.1,.6,.1,-.6,.3,.25,'#8b9094'),BX(.1,.6,.1,.6,.3,.25,'#8b9094'),BX(.1,.6,.1,-.6,.3,-.3,'#8b9094'),BX(.1,.6,.1,.6,.3,-.3,'#8b9094'),
        BX(1.9,.1,1.4,0,.05,0,'#bdb9b0'),BX(1.62,.08,1.2,0,1.27,.05,'#2b2d30')];
      for(const g of parts)S.push(at(g,q,e.dir));
      const lens=i<2?P_RED:P_WHITE;
      for(const lx of [-.42,0,.42])A.push(at(ASolid(.3,.3,.04,lens).translate(lx,.92,.54),q,e.dir));
      light(i<2?'r':'w',q,1)}
  }

  /* 3. FAA ALSF-2 / MALSR APPROACH LIGHT TOWERS (US 1,000-ft crossbar + red side-row bars!) */
  for(const r of RW)for(const e of r.ends){
    for(let t=30;t<=780;t+=30){const p=e.T(-t,0),s=e.s0+e.d*(-t);
      if(s>r.stop[0]-8&&s<r.stop[1]+8)continue;
      if(twyDist(p)<14||inBld(p))continue;
      const h=1.2+5.4*t/780,parts=[];
      const post=x=>{parts.push(BX(.2,h,.2,x,h/2,0,'#d44c28'),BX(.6,.12,.6,x,.06,0,'#b8b4ab'))}; // FAA orange/red frangible lattice masts
      if(t===300){
        // US FAA 1,000-ft (300 m) wide decision crossbar
        const hw=15;
        for(const x of [-hw,-hw/2,0,hw/2,hw])post(x);
        parts.push(BX(hw*2+.6,.16,.16,0,h,0,'#e7e7e2'));
        for(let x=-hw;x<=hw;x+=2.5)A.push(at(ASolid(.34,.28,.34,P_WARM).translate(x,h+.22,0),p,e.dir));
      } else {
        post(0);parts.push(BX(4.4,.14,.14,0,h,0,'#e7e7e2'));
        // ALSF-2 red side-row barettes in inner 300 m
        if(t<300){
          for(const sx of [-7.5,7.5]){
            post(sx);parts.push(BX(2.4,.12,.12,sx,h,0,'#e7e7e2'));
            for(const dx of [-.8,0,.8])A.push(at(ASolid(.28,.24,.28,P_RED).translate(sx+dx,h+.2,0),p,e.dir));
          }
        }
      }
      for(let x=-2;x<=2;x+=1)A.push(at(ASolid(.3,.26,.3,P_WARM).translate(x,h+.2,0),p,e.dir));
      for(const g of parts)S.push(at(g,p,e.dir))}
  }

  /* 4. KATL TAXIWAY VICTOR (V) END-AROUND VISUAL SCREEN WALL (west of Runway 08R threshold) */
  {
    const r08R=RW.find(r=>/08R|8R/i.test(r.ref));
    const vWays=twyGroups.get('V')||[];
    if(r08R&&vWays.length){
      const e08R=r08R.ends.find(e=>/08R|8R/.test(e.ref))||r08R.ends[0];
      const th=e08R.T(0);
      for(const w of vWays){
        for(let i=0;i<w.p.length-1;i++){
          const a=w.p[i],b=w.p[i+1],mid=mul(add(a,b),.5);
          // Segment of Taxiway V passing west of 08R threshold within 180..650 m
          if(mid[0]<th[0]-120&&mid[0]>th[0]-720&&Math.abs(mid[1]-th[1])<260){
            const L=len(sub(b,a));if(L<8)continue;
            const d=nrm(sub(b,a)),eastSide=d[1]<0?leftOf(d):mul(leftOf(d),-1);
            const sp=add(mid,mul(eastSide,19));
            if(!onRunway(sp,12)&&twyDist(sp)>14){
              // Angled 4.4 m visual screen panels in KATL green & white stripes
              const nP=Math.max(1,Math.floor(L/6));
              for(let k=0;k<nP;k++){
                const f=(k+.5)/nP,qp=add(add(a,mul(sub(b,a),f)),mul(eastSide,19));
                S.push(at(BX(.35,4.4,5.6,0,2.3,0,k%2?'#e9ece8':'#2c6b48',0,0,-.15),qp,d));
                S.push(at(BX(.6,2.4,.22,.2,1.2,0,'#7b8288'),qp,d));
              }
            }
          }
        }
      }
    }
  }

  /* 5. APRON HIGH-MAST FLOODLIGHTS */
  const MASTS=[];
  for(const poly of APR){
    const pts=poly[0][0]===poly[poly.length-1][0]&&poly[0][1]===poly[poly.length-1][1]?poly:[...poly,poly[0]];
    let sa=0;for(let i=0;i<pts.length-1;i++)sa+=pts[i][0]*pts[i+1][1]-pts[i+1][0]*pts[i][1];const inward=sa>0?1:-1;
    const step=145;let carry=hash(pts[0][0]+'mast')*step;
    for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=len(sub(b,a));if(L<1)continue;const d=nrm(sub(b,a)),inn=mul(leftOf(d),inward);
      let s=carry;for(;s<L;s+=step){const q=add(add(a,mul(d,s)),mul(inn,7));
        if(!inPoly(q,poly)||inEnv(q)||twyDist(q)<30||onRunway(q,130)||inBld(q)||MASTS.some(m=>len(sub(m.p,q))<105))continue;MASTS.push({p:q,face:inn})}
      carry=s-L}
  }
  for(const m of MASTS){
    const H=29,f=m.face,parts=[
      BX(1.5,.7,1.5,0,.35,0,'#bdb9b0'),CY(.24,.46,H,0,H/2,0,'#a3a9ac',10),
      BX(5.2,.22,2.4,0,H+.1,0,'#8d9396'),BX(.6,.4,.6,0,H-1.6,0,'#7c8285')];
    for(const [lx,ly,lz,ry] of [[-1.9,H+.75,-.8,.25],[-.65,H+.75,-.9,.08],[.65,H+.75,-.9,-.08],[1.9,H+.75,-.8,-.25],[-1.3,H+.75,.6,PI-.15],[1.3,H+.75,.6,PI+.15]]){
      const tilt=-.55;
      const hous=new THREE.BoxGeometry(1.0,.7,.42);rot(hous,tilt,0,0);rot(hous,0,ry,0);hous.translate(lx,ly,lz);parts.push(paint(hous,'#3a3d40'));
      const gl=ASolid(.86,.56,.05,P_SODIUM);gl.translate(0,0,-.23);rot(gl,tilt,0,0);rot(gl,0,ry,0);gl.translate(lx,ly,lz);A.push(at(gl,m.p,f))}
    for(const g of parts)S.push(at(g,m.p,f));
    const lf=leftOf(f);light('y',add(m.p,mul(lf,1.5)),H+.6);light('y',add(m.p,mul(lf,-1.5)),H+.6);
  }

  /* 6. PER-AIRCRAFT SAFEGATE VDGS DISPLAYS & RED ERA LINES */
  const BR=K('bridge');
  const contact=st=>BR.some(b=>b.p.some(q=>len(sub(q,st.s.p))<65));
  const ICAO_TAG={
    '346':'A346','343':'A343','345':'A345','388':'A388','744':'B744','748':'B748',
    '35K':'A35K','359':'A359','77W':'B77W','772':'B772','78X':'B78X','789':'B789','788':'B788',
    '339':'A339','333':'A333','763':'B763','752':'B752','a21n':'A21N','739':'B739'
  };
  const vdgsFor=code=>{const s=[{k:'vdgs',c:code}];s.vdgs=true;s.acft=code;const o=spec(s);o.w=Math.round(SH*.78);o.h=SH;return o};
  for(const st of STANDS){if(!contact(st))continue;
    const pk=PARKED.find(o=>o.st===st);
    const code=pk?(ICAO_TAG[pk.k]||pk.T.short.slice(0,4).toUpperCase()):'A359';
    let q=null;for(const dd of [14,10,7,5]){const c=add(st.s.p,mul(st.dir,dd));if(!inBld(c)){q=c;break}}
    if(!q)q=add(st.s.p,mul(st.dir,5));
    const parts=[CY(.14,.16,6.4,0,3.2,0,'#9aa0a3',8),BX(.6,.1,.6,0,.05,0,'#bdb9b0'),BX(1.55,2.25,.55,0,7.4,0,'#222528'),BX(1.66,.14,.7,0,8.58,-.05,'#222528')];
    for(const g of parts)S.push(at(g,q,st.dir));
    A.push(at(ABox(1.34,1.8,.04,[P_BLACK,P_BLACK,P_BLACK,P_BLACK,vdgsFor(code),P_BLACK]).translate(0,7.4,.28),q,st.dir));
  }

  const ERA=[];
  {const SP=STANDS.map(s=>s.s.p);
   for(const st of STANDS){const pk=PARKED.find(o=>o.st===st);const hl0=pk?pk.T.len/2+3.5:23,hw0=pk?pk.T.span/2+3.5:19;
     let nn=1e9;for(const q of SP){if(q===st.s.p)continue;const d=len(sub(q,st.s.p));if(d>1&&d<nn)nn=d}
     const hw=Math.min(hw0,nn/2-1.2);if(hw<11)continue;
     const c=add(st.s.p,mul(st.dir,-(hl0-5))),d=st.dir,l=leftOf(d);
     const cn=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>add(add(c,mul(d,a*hl0)),mul(l,b*hw)));
     for(let i=0;i<4;i++){const a=cn[i],b=cn[(i+1)%4],L=len(sub(b,a)),m=mul(add(a,b),.5);
       const g=new THREE.PlaneGeometry(.22,L).rotateX(-PI/2);g.deleteAttribute('uv');ERA.push(at(g,m,nrm(sub(b,a)),.155))}}}

  /* 7. ATLANTA HUB GROUND SUPPORT EQUIPMENT (GSE) */
  const WHT='#eceeed',YEL='#f2b818',BGR='#003366',RED='#c8102e',DRK='#222528',GLS='#20303d',MET='#8f969c',BLK='#141414';
  const mg=a=>mergeGeometries(a.flat());
  const GEO={
    tug:mg([BX(3.1,1.15,6.4,0,.98,0,WHT),BX(3.14,.32,6.44,0,.62,0,BGR),BX(3.15,.12,6.45,0,.80,0,RED),BX(3.15,.38,.32,0,.6,-3.25,BLK),BX(3.15,.38,.32,0,.6,3.25,BLK),BX(1.7,1.1,1.8,-.5,2.05,1.6,WHT),BX(1.62,.75,1.72,-.5,2.1,1.6,GLS),
      BX(.14,.14,4.4,0,.55,-5.3,YEL),BX(.55,.26,.38,0,.55,-7.5,DRK),CY(.11,.11,.2,.7,2.75,1.6,'#ff9800',6),
      ...[[-1.3,-2.1],[1.3,-2.1],[-1.3,2.1],[1.3,2.1]].map(([x,z])=>WHEEL(x,z,.6,.48))]),
    belt:mg([BX(1.9,.6,6.2,0,.75,.4,WHT),BX(.95,1.3,1.3,-.5,1.55,2.6,WHT),BX(.9,.6,1.2,-.5,1.85,2.6,GLS),
      BX(1.05,.24,8.6,0,1.55,-.3,DRK,Math.atan2(1.6,8.6)),BX(.08,.4,8.6,-.56,1.75,-.3,YEL,Math.atan2(1.6,8.6)),BX(.08,.4,8.6,.56,1.75,-.3,YEL,Math.atan2(1.6,8.6)),
      ...[[-.85,-1.8],[.85,-1.8],[-.85,2.4],[.85,2.4]].map(([x,z])=>WHEEL(x,z,.38,.3))]),
    cloader:mg([BX(3.3,.6,8.4,0,.75,.6,WHT),BX(3.5,.28,4.8,0,3.25,1.2,YEL),BX(3.5,.22,2.2,0,3.25,-2.4,YEL),BX(3.3,.05,4.6,0,3.41,1.2,MET),
      BX(.14,2.7,.14,-1.35,1.95,-.3,DRK,.55),BX(.14,2.7,.14,1.35,1.95,-.3,DRK,.55),BX(.14,2.7,.14,-1.35,1.95,2.7,DRK,-.55),BX(.14,2.7,.14,1.35,1.95,2.7,DRK,-.55),
      BX(1.2,1.4,1.3,1.45,4.05,3.6,WHT),BX(1.1,.8,1.2,1.45,4.2,3.6,GLS),BX(.06,.9,4.8,-1.72,3.8,1.2,YEL),BX(.06,.9,4.8,1.72,3.8,1.2,YEL),
      ...[[-1.4,-2.6],[1.4,-2.6],[-1.4,3.8],[1.4,3.8]].map(([x,z])=>WHEEL(x,z,.46,.36))]),
    tractor:mg([BX(1.5,.85,2.9,0,.8,0,WHT),BX(1.45,.5,1.0,0,1.45,-.9,BGR),BX(1.4,.06,1.5,0,2.25,.45,WHT),
      BX(1.3,.9,.06,0,1.75,-.22,GLS),BX(.6,.5,.6,0,1.45,.55,DRK),...[[-.72,-.9],[.72,-.9],[-.72,.95],[.72,.95]].map(([x,z])=>WHEEL(x,z,.36,.26))]),
    uld:mg([BX(2.15,.14,2.25,0,.5,0,MET),BX(2.0,1.62,1.56,0,1.39,0,'#c8cdd2'),BX(2.02,.06,1.58,0,2.21,0,'#9da3a9'),BX(2.0,.55,.03,0,1.45,-.79,BGR),BX(.08,.08,1.0,0,.42,-1.55,DRK),
      ...[[-.85,-.8],[.85,-.8],[-.85,.8],[.85,.8]].map(([x,z])=>WHEEL(x,z,.2,.15))]),
    catBase:mg([BX(2.45,2.4,2.1,0,1.75,-4.1,WHT),BX(2.4,.9,.08,0,2.35,-5.16,GLS),BX(2.3,.55,8.2,0,.85,.6,DRK),
      BX(2.5,.25,.3,0,.75,-5.2,BLK),CY(.12,.12,.18,.8,3.03,-4.1,'#ff9800',6),...[[-1.05,-4.0],[1.05,-4.0],[-1.05,3.0],[1.05,3.0],[-1.05,4.1],[1.05,4.1]].map(([x,z])=>WHEEL(x,z,.5,.4))]),
    catBox:mg([BX(2.5,2.65,6.4,0,1.33,1.3,WHT),BX(2.52,.38,6.42,0,2.48,1.3,BGR),BX(2.5,.12,3.7,0,.06,-3.75,MET),BX(.06,1.05,3.7,-1.22,.6,-3.75,YEL),BX(.06,1.05,3.7,1.22,.6,-3.75,YEL)]),
    catLift:mg([BX(.14,.14,4.6,-.9,.5,1.3,DRK,Math.atan2(1,4.4)),BX(.14,.14,4.6,-.9,.5,1.3,DRK,-Math.atan2(1,4.4)),BX(.14,.14,4.6,.9,.5,1.3,DRK,Math.atan2(1,4.4)),BX(.14,.14,4.6,.9,.5,1.3,DRK,-Math.atan2(1,4.4))]),
    hyd:mg([BX(2.35,1.9,1.9,0,1.5,-3.0,WHT),BX(2.3,.8,.08,0,1.95,-3.96,GLS),BX(2.25,.5,6.6,0,.8,.6,DRK),BX(2.3,.8,3.4,0,1.45,.9,WHT),BX(2.0,.12,2.2,0,2.3,2.6,MET),
      BX(.06,.9,2.2,-1.0,2.75,2.6,YEL),BX(.06,.9,2.2,1.0,2.75,2.6,YEL),CY(.35,.35,1.6,0,1.25,3.5,'#2e3134',10,0,0,PI/2),
      ...[[-1.0,-2.9],[1.0,-2.9],[-1.0,2.4],[1.0,2.4]].map(([x,z])=>WHEEL(x,z,.48,.36))]),
    tanker:mg([BX(2.5,2.5,2.3,0,1.8,-4.2,WHT),BX(2.45,.95,.08,0,2.45,-5.36,GLS),BX(2.3,.5,9.6,0,.85,.6,DRK),CY(1.25,1.25,7.6,0,2.35,1.2,'#dfe3e6',16,PI/2),
      BX(.8,.2,6.8,0,3.7,1.2,MET),...[[-1.05,-4.2],[1.05,-4.2],[-1.05,3.4],[1.05,3.4],[-1.05,4.6],[1.05,4.6]].map(([x,z])=>WHEEL(x,z,.52,.42))]),
    ops:mg([BX(2.0,.9,4.9,0,.88,0,YEL),BX(1.88,.72,2.7,0,1.64,.35,GLS),BX(1.92,.08,2.75,0,2.02,.35,YEL),BX(.95,.16,.3,0,2.14,.2,'#ff8c00'),
      ...[[-.94,-1.55],[.94,-1.55],[-.94,1.55],[.94,1.55]].map(([x,z])=>WHEEL(x,z,.42,.28))]),
    gpu:mg([BX(1.5,1.35,2.4,0,1.15,0,'#dfe2e3'),BX(1.52,.25,2.42,0,1.7,0,BGR),BX(.08,.08,1.2,0,.45,-1.75,DRK),
      ...[[-.72,-.75],[.72,-.75],[-.72,.75],[.72,.75]].map(([x,z])=>WHEEL(x,z,.26,.2))]),
    cone:mg([CY(.035,.17,.72,0,.4,0,'#ff5a1f',10),CY(.1,.125,.16,0,.43,0,'#f4f4f2',10),BX(.38,.04,.38,0,.02,0,BLK)]),
    chock:mg([BX(.55,.18,.26,0,.09,0,YEL),BX(.56,.06,.27,0,.2,0,BLK)]),
  };
  const INST={};for(const k of Object.keys(GEO))INST[k]=[];
  const mA=new THREE.Matrix4(),mB=new THREE.Matrix4(),qY=new THREE.Quaternion(),vY=new THREE.Vector3(0,1,0),vS=new THREE.Vector3(),vP=new THREE.Vector3();
  const putA=(k,o,x,z,yaw=0,y=0,sy=1)=>{const base=V(o.c,0);
    mA.compose(base,qY.setFromAxisAngle(vY,ang(o.dir)),vS.set(1,1,1));
    mB.compose(vP.set(x,y,z),new THREE.Quaternion().setFromAxisAngle(vY,yaw),vS.set(1,sy,1));
    INST[k].push(mA.clone().multiply(mB))};

  for(const o of PARKED){
    if(o.museum)continue; // Preserved Delta Flight Museum 747-400 Ship 6301
    const T=o.T,L=T.len,rx=T.w/2,z0=-L/2,R=rng(Math.floor(hash(o.c[0]+':'+o.c[1]+'gse')*4294967296));
    const xr=rx*.55,zr=z0+T.wz*L,tn=Math.tan((T.swp+3)*D2R),LE=x=>zr+(x-xr)*tn,Sp=T.span/2;
    const ng=z0+(T.nz||.1)*L,mgz=zr+T.c0*.72,wide=T.w>5,remote=nearTerm(o.c)==='Remote apron';
    const bottom=T.hc-T.h/2,sill=bottom+.45*T.h,upperSill=T.decks===2?bottom+.78*T.h:sill,doors=T.doors||[.12,.85];
    const dz=f=>z0+f*L,dFirst=dz(Math.min(...doors)),dLast=dz(Math.max(...doors));
    for(const dzz of [-.62,.62])putA('chock',o,0,ng+dzz);
    for(const s of [-1,1])for(const dzz of [-.75,.75])putA('chock',o,s*(T.track||6)/2,mgz+dzz);
    for(const s of [-1,1])putA('cone',o,s*(Sp+1.2),LE(Sp)+(T.c1||1.5)*.4);
    for(const ex of T.eng)for(const s of [-1,1])putA('cone',o,s*ex,LE(ex)-(T.el||5)*.75-1.6);
    putA('cone',o,0,L/2+2);
    if(hash(o.c[1]+'svc')>=.74)continue;

    if(R()<.6)putA('tug',o,0,ng-7.6,PI);
    if(!remote&&R()<.52)putA('gpu',o,3.8,z0+3.8,PI/2);
    if(R()<.25)putA('ops',o,-(rx+7.5),z0+6.5,.35);

    const zf=dz(.24),ldr=wide?'cloader':'belt',half=4.3;
    putA(ldr,o,rx+.25+half,zf,PI/2);
    const engFront=LE(T.eng[0])-(T.el||5)*.8;let tx=rx+(wide?13.5:9.2);const n=wide?5:3;
    if(zf-4>engFront-2)tx=Math.max(tx,T.eng[0]+T.ed/2+3.6);
    for(let i=0;i<n;i++)putA('uld',o,tx,zf-4-i*2.9,0);
    putA('tractor',o,tx,zf-4-n*2.9-.7,0);
    if(wide){const za=dz(.69);putA('cloader',o,rx+.25+half,za,PI/2);for(let i=0;i<3;i++)putA('uld',o,rx+13.5,za+2+i*2.9,0)}

    if(R()<.65){
      const catDoors=wide?[dLast,dFirst]:[dLast];
      catDoors.forEach((zc,idx)=>{
        const cx=rx+.35+5.6,targetSill=(T.decks===2&&idx===1)?upperSill:sill;
        putA('catBase',o,cx,zc,PI/2);putA('catLift',o,cx,zc,PI/2,1.1,Math.max(.2,targetSill-1.15));putA('catBox',o,cx,zc,PI/2,targetSill);
      });
    }
    if(R()<.52){const fx=T.eng[T.eng.length>1?1:0]+(T.eng.length>1?-5.2:4.6),lz=LE(fx);
      if(remote)putA('tanker',o,fx+1.5,lz-7.5,0);else putA('hyd',o,fx,lz-4.6,0)}
  }

  /* Pack sign & VDGS atlas */
  {let x=8,y=48,rowH=0;
   for(const s of SPECS.values()){const w=s.w,h=s.h||SH;if(x+w+8>ATLAS_W){x=8;y+=rowH+12;rowH=0}s.rect={x,y,w,h};x+=w+12;rowH=Math.max(rowH,h)}
   ATLAS_H=Math.ceil((y+rowH+16)/8)*8}
  const cv=document.createElement('canvas');cv.width=ATLAS_W;cv.height=ATLAS_H;const cx=cv.getContext('2d');
  cx.fillStyle='#2b2d30';cx.fillRect(0,0,ATLAS_W,ATLAS_H);
  PAL.forEach((c,i)=>{cx.fillStyle=c;cx.fillRect(i*40,0,40,40)});
  for(const s of SPECS.values()){const r=s.rect;if(s.vdgs)drawVDGS(cx,r.x,r.y,r.w,r.h,s.acft);else drawSign(cx,r.x,r.y,s.segs)}
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const uvRect=f=>{if(typeof f==='number'){const u=(f*40+20)/ATLAS_W,v=1-20/ATLAS_H;return[u,v,0,0]}
    const r=f.rect;return[(r.x+1.5)/ATLAS_W,1-(r.y+r.h-1.5)/ATLAS_H,(r.w-3)/ATLAS_W,(r.h-3)/ATLAS_H]};
  for(const {g,faces} of pending){const uv=g.attributes.uv;
    for(let fi=0;fi<6;fi++){const [u0,v0,du,dv]=uvRect(faces[fi]);for(let k=0;k<4;k++){const i=fi*4+k;uv.setXY(i,u0+uv.getX(i)*du,v0+uv.getY(i)*dv)}}
    uv.needsUpdate=true}

  const AIR=G('airside'),GSE=G('gse');
  const matS=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.26});
  if(S.length){const m=new THREE.Mesh(mergeGeometries(S),matS);m.receiveShadow=m.castShadow=true;AIR.add(m)}
  const matA=new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:0,roughness:.5,metalness:0});
  if(A.length){const m=new THREE.Mesh(mergeGeometries(A),matA);m.receiveShadow=true;AIR.add(m)}
  if(ERA.length){const mat=new THREE.MeshStandardMaterial({color:0xc4161c,roughness:.8,polygonOffset:true});ctx.lift(mat,8);
    const m=new THREE.Mesh(mergeGeometries(ERA),mat);m.receiveShadow=true;AIR.add(m)}
  const matG=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.18});
  for(const [k,list] of Object.entries(INST)){if(!list.length)continue;const im=new THREE.InstancedMesh(GEO[k],matG,list.length);
    list.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere?.();im.receiveShadow=true;GSE.add(im)}
  onNight(n=>{matA.emissiveIntensity=n?1.2:0});
  return true;
}
