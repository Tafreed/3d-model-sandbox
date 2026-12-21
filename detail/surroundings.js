// surroundings detail module for Estadio Santiago Bernabéu (Paseo de la Castellana, Madrid):
// - Paseo de la Castellana grand multi-lane boulevard, Av. Concha Espina, Padre Damián & Rafael Salgado
// - Right-hand Madrid traffic: white Madrid taxis with red diagonal band, blue EMT Madrid buses, Real Madrid team coach & cars
// - Mediterranean London plane trees, stone pines, Plaza de Lima gardens & Madrid boulevard lighting
import * as THREE from 'three';

export function build(ctx){
  const {K,G,M,C3,ctex,grain,rng,hash,ang,area}=ctx;

  class GB{
    constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.nv=0}
    v(x,y,z,nx,ny,nz,u,v,c){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,v);this.c.push(c.r,c.g,c.b);return this.nv++}
    q(A,B,C,D,N,uv,c){
      const ex=C[0]-A[0],ey=C[1]-A[1],ez=C[2]-A[2],fx=D[0]-B[0],fy=D[1]-B[1],fz=D[2]-B[2];
      const gx=ey*fz-ez*fy,gy=ez*fx-ex*fz,gz=ex*fy-ey*fx;
      const a=this.v(A[0],A[1],A[2],N[0],N[1],N[2],uv[0],uv[1],c),b=this.v(B[0],B[1],B[2],N[0],N[1],N[2],uv[2],uv[3],c),
        e=this.v(C[0],C[1],C[2],N[0],N[1],N[2],uv[4],uv[5],c),d=this.v(D[0],D[1],D[2],N[0],N[1],N[2],uv[6],uv[7],c);
      if(gx*N[0]+gy*N[1]+gz*N[2]>=0)this.i.push(a,b,e,a,e,d);else this.i.push(a,e,b,a,d,e)}
    t(A,B,C,N,uv,c){
      const ex=B[0]-A[0],ey=B[1]-A[1],ez=B[2]-A[2],fx=C[0]-A[0],fy=C[1]-A[1],fz=C[2]-A[2];
      const gx=ey*fz-ez*fy,gy=ez*fx-ex*fz,gz=ex*fy-ey*fx;
      const a=this.v(A[0],A[1],A[2],N[0],N[1],N[2],uv[0],uv[1],c),b=this.v(B[0],B[1],B[2],N[0],N[1],N[2],uv[2],uv[3],c),e=this.v(C[0],C[1],C[2],N[0],N[1],N[2],uv[4],uv[5],c);
      if(gx*N[0]+gy*N[1]+gz*N[2]>=0)this.i.push(a,b,e);else this.i.push(a,e,b)}
    add(g,col,xf){
      const P=g.attributes.position,Nn=g.attributes.normal,U=g.attributes.uv,base=this.nv,p=new THREE.Vector3(),n=new THREE.Vector3();
      for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i);if(Nn)n.fromBufferAttribute(Nn,i);else n.set(0,1,0);const cc=typeof col==='function'?col(p,n,i):col;if(xf)xf(p,n,i);
        this.v(p.x,p.y,p.z,n.x,n.y,n.z,U?U.getX(i):0,U?U.getY(i):0,cc)}
      if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(base+g.index.getX(i));else for(let i=0;i<P.count;i++)this.i.push(base+i)}
    box(x0,x1,y0,y1,z0,z1,cols,top){
      const [tx0,tx1,tz0,tz1]=top||[x0,x1,z0,z1];
      const b=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],t=[[tx0,y1,tz0],[tx1,y1,tz0],[tx1,y1,tz1],[tx0,y1,tz1]];
      const cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2,uv=[0,0,1,0,1,1,0,1];
      const face=(A,B,C,D,c)=>{const ex=C[0]-A[0],ey=C[1]-A[1],ez=C[2]-A[2],fx=D[0]-B[0],fy=D[1]-B[1],fz=D[2]-B[2];
        let nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
        const mx=(A[0]+C[0])/2-cx,my=(A[1]+C[1])/2-cy,mz=(A[2]+C[2])/2-cz;if(nx*mx+ny*my+nz*mz<0){nx=-nx;ny=-ny;nz=-nz}
        this.q(A,B,C,D,[nx,ny,nz],uv,c)};
      if(cols.top)face(t[0],t[1],t[2],t[3],cols.top);
      face(b[1],b[2],t[2],t[1],cols.side);face(b[3],b[0],t[0],t[3],cols.side);
      face(b[0],b[1],t[1],t[0],cols.front);face(b[2],b[3],t[3],t[2],cols.back);
      if(cols.bottom)face(b[0],b[1],b[2],b[3],cols.bottom)}
    geo(){const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
      g.setIndex(this.nv>65535?new THREE.Uint32BufferAttribute(this.i,1):new THREE.Uint16BufferAttribute(this.i,1));g.computeBoundingSphere();return g}
  }
  const mk=(gb,mat,grp,cast)=>{if(!gb.nv)return null;const m=new THREE.Mesh(gb.geo(),mat);m.receiveShadow=true;m.castShadow=!!cast;G(grp).add(m);return m};
  const inst=(geo,list,mat,grp,cast,colorOf)=>{if(!list.length)return null;const im=new THREE.InstancedMesh(geo,mat,list.length);
    const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),s=new THREE.Vector3(),p=new THREE.Vector3();
    list.forEach((o,i)=>{q.setFromEuler(e.set(o.pitch||0,o.yaw,0,'YXZ'));p.set(o.x,o.y,o.z);s.set(o.sx||1,o.sy||1,o.sz||o.sx||1);m.compose(p,q,s);im.setMatrixAt(i,m);
      if(colorOf)im.setColorAt(i,colorOf(o))});
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=!!cast;im.receiveShadow=true;im.computeBoundingSphere();G(grp).add(im);return im};
  const col=h=>C3(h),grey=v=>new THREE.Color(v,v,v),WHITE=grey(1);

  const dedupe=p=>{const o=[p[0]];for(let i=1;i<p.length;i++){const a=o[o.length-1];if(Math.hypot(p[i][0]-a[0],p[i][1]-a[1])>.05)o.push(p[i])}return o};
  const cumOf=p=>{const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return c};
  function frame(p){const n=p.length,cum=cumOf(p),sd=[],m=[],sharp=[];
    for(let i=0;i<n-1;i++){const dx=p[i+1][0]-p[i][0],dn=p[i+1][1]-p[i][1],l=Math.hypot(dx,dn)||1e-6;sd.push([dx/l,dn/l])}
    for(let i=0;i<n;i++){const a=sd[Math.max(0,i-1)],b=sd[Math.min(n-2,i)];let mx=a[1]+b[1],my=-a[0]-b[0];const ml=Math.hypot(mx,my);
      if(ml<1e-3){mx=b[1];my=-b[0]}else{mx/=ml;my/=ml}let sc=1/Math.max(.05,mx*b[1]-my*b[0]);let sh=false;if(sc>1.8){sc=1.8;sh=true}
      m.push([mx*sc,my*sc]);sharp.push(sh)}
    return{p,cum,sd,m,sharp,L:cum[n-1]}}
  const pt=(F,i,a,y)=>[F.p[i][0]+F.m[i][0]*a,y,-(F.p[i][1]+F.m[i][1]*a)];
  function sampleAt(F,ys,s){const c=F.cum;let lo=0,hi=c.length-1;while(hi-lo>1){const mid=(lo+hi)>>1;if(c[mid]<=s)lo=mid;else hi=mid}
    const i=Math.min(lo,c.length-2),l=c[i+1]-c[i]||1,t=Math.min(1,Math.max(0,(s-c[i])/l)),d=F.sd[i];
    return{e:F.p[i][0]+(F.p[i+1][0]-F.p[i][0])*t,n:F.p[i][1]+(F.p[i+1][1]-F.p[i][1])*t,y:ys[i],d}}

  // Exclude roads/trees inside the Bernabéu stadium & plaza footprint (|x| < 126, |y| < 120)
  const inStad=q=>Math.abs(q[0])<124&&Math.abs(q[1])<118;

  const TW=[6,9,15.8,22.8,8.2,11.7,4.7,2.2],LANES=[0,2,4,6,2,3,1,0],VP=9,PLAINU=[.5,.25,.13,.09,.25,.16,.5,.3];
  const fu=(k,f)=>(k*256+4+f*248)/2048;
  const roadTex=ctex(2048,256,(x,W,H)=>{const r=rng(7101);
    for(let k=0;k<8;k++){x.save();x.translate(k*256,0);x.beginPath();x.rect(0,0,256,H);x.clip();
      const X=f=>4+f*248,pm=m=>m/TW[k]*248,minor=k===0;
      x.fillStyle=minor?'#4a4d52':'#383b40';x.fillRect(0,0,256,H);
      grain(x,256,H,r,7500,['#000','#fff','#6d7177'],.2,1.4);
      if(!minor){const lw=Math.max(2,pm(.15)),wht='#f2f1ec';
        const solid=(f)=>{x.fillStyle=wht;x.fillRect(X(f)-lw/2,0,lw,H)},dash=f=>{x.fillStyle=wht;x.fillRect(X(f)-lw/2,0,lw,H*3/VP)};
        solid(.35/TW[k]);solid(1-.35/TW[k]);
        if(k===1)dash(.5);
        if(k===2||k===3){solid(.5-.12/TW[k]);solid(.5+.12/TW[k])}
        if(k===2){dash(.25);dash(.75)}if(k===3){for(const f of[1/6,2/6,4/6,5/6])dash(f)}
        if(k===4)dash(.5);if(k===5){dash(1/3);dash(2/3)}}
      x.restore()}});
  const roadLit=ctex(2048,4,(x)=>{for(let k=0;k<8;k++){x.fillStyle=k===0?'#1c1710':'#725c3a';x.fillRect(k*256,0,256,4)}});
  const grassTex=ctex(512,512,(x,W,H)=>{const r=rng(7104);x.fillStyle='#5c7d41';x.fillRect(0,0,W,H);grain(x,W,H,r,24000,['#486631','#759652'],.3,1.8)},[24,24]);

  const roadMat=M(0xffffff,{map:roadTex,roughness:.88,emissive:0xffffff,emissiveMap:roadLit,emissiveIntensity:0});roadMat.polygonOffset=true;ctx.lift(roadMat,1);
  const grassMat=M(0xffffff,{map:grassTex,vertexColors:true,roughness:.94});grassMat.polygonOffset=true;ctx.lift(grassMat,1);
  const waterMat=new THREE.MeshStandardMaterial({color:0x2b546c,roughness:.16,metalness:.14,polygonOffset:true});ctx.lift(waterMat,2);
  const treeMat=M(0xffffff,{vertexColors:true,roughness:.86});
  const vehMat=M(0xffffff,{vertexColors:true,roughness:.36,metalness:.36});
  const poleMat=M(0xffffff,{vertexColors:true,roughness:.45,metalness:.5});

  const ROADS=K('road'),GREEN=K('green'),WATER=K('water'),TREE=K('tree');
  const CW={m:22,t:18,p:14,s:11,e:9,r:6.5,v:4.5};
  const YL={v:-.16,r:-.158,e:-.155,s:-.152,p:-.149,t:-.146,m:-.143};
  function spec(r){const b=r.c[0],link=r.c.length>1,ow=!!r.ow;
    if(b==='r'||b==='v')return{b,link,ow,w:CW[b]*(ow?.8:1),tpl:0,lanes:0,med:0,y:YL[b]};
    let lanes=r.ln||(ow?{m:4,t:3,p:2,s:2,e:2}[b]:{m:6,t:4,p:4,s:2,e:2}[b]);
    if(ow)lanes=Math.min(lanes,4);else lanes=Math.max(2,Math.min(6,lanes+(lanes%2)));
    const w=ow?lanes*3.5+1.4:Math.max(lanes*3.45+1,CW[b]);
    const tpl=ow?(lanes===1?6:lanes===2?4:5):(lanes<=2?1:lanes<=4?2:3);
    return{b,link,ow,w,tpl,lanes,med:0,y:YL[b]}}

  const roadGB=new GB(),groundGB=new GB(),waterGB=new GB();
  function ribbon(gb,F,ys,aL,aR,uL,uR,vs,c){const N=[0,1,0];
    for(let i=0;i<F.p.length-1;i++){const A=pt(F,i,aL,ys[i]),B=pt(F,i,aR,ys[i]),C=pt(F,i+1,aR,ys[i+1]),D=pt(F,i+1,aL,ys[i+1]);
      gb.q(A,B,C,D,N,[uL,F.cum[i]*vs,uR,F.cum[i]*vs,uR,F.cum[i+1]*vs,uL,F.cum[i+1]*vs],c)}}
  function disc(gb,c,r,y,uv,colr,seg=6){const N=[0,1,0],C=[c[0],y,-c[1]];
    for(let k=0;k<seg;k++){const a1=k/seg*Math.PI*2,a2=(k+1)/seg*Math.PI*2;
      gb.t(C,[c[0]+Math.cos(a1)*r,y,-(c[1]+Math.sin(a1)*r)],[c[0]+Math.cos(a2)*r,y,-(c[1]+Math.sin(a2)*r)],N,[uv[0],uv[1],uv[0],uv[1]+.02,uv[0],uv[1]+.04],colr)}}

  const ways=[];
  ROADS.forEach((r,idx)=>{
    const p=dedupe(r.p).filter(q=>!inStad(q));
    if(p.length<2)return;
    const s=spec(r),F=frame(p),ys=p.map(()=>s.y);
    if(F.L<.5)return;
    ways.push({r,idx,s,p,F,ys});
    ribbon(roadGB,F,ys,-s.w/2,s.w/2,fu(s.tpl,0),fu(s.tpl,1),1/VP,WHITE);
    for(const j of [0,p.length-1])disc(roadGB,p[j],s.w/2,s.y-.0005,[fu(s.tpl,PLAINU[s.tpl]),.3],WHITE);
  });

  for(const g of GREEN){try{groundGB.add(ctx.flat(g.p,-.17),col(g.t==='wood'?'#486c36':'#6ca04a'))}catch{}}
  for(const w of WATER){try{waterGB.add(ctx.flat(w.p,-.15),WHITE)}catch{}}

  /* ================= Madrid Trees (Plane Trees along Paseo de la Castellana & Stone Pines) ================= */
  const TR={plane:[],pine:[]},occ=new Set();
  const free=(e,n,sp)=>{const k=Math.round(e/sp)+','+Math.round(n/sp);if(occ.has(k))return false;occ.add(k);return true};
  function addTree(e,n,seed){
    if(Math.abs(e)<128&&Math.abs(n)<122)return;
    const h1=hash(seed+'a'),h2=hash(seed+'b'),h3=hash(seed+'c');
    const t=h1<.3?'pine':'plane',s=.85+h2*.45;
    TR[t].push({x:e,y:-.18,z:-n,yaw:h3*6.283,sx:s,sy:s*(.9+h1*.22),c:new THREE.Color(.8+h3*.22,.88+h2*.2,.74+h3*.18)})
  }
  for(const t of TREE){if(free(t.p[0],t.p[1],4))addTree(t.p[0],t.p[1],'m'+t.p[0]+t.p[1])}
  const R0=rng(28046);
  for(const w of ways){
    if(!'tps'.includes(w.s.b)||w.F.L<24)continue;
    const off=w.s.w/2+2.6;
    for(let s=10;s<w.F.L-8;s+=18){
      const q=sampleAt(w.F,w.ys,s),rgt=[q.d[1],-q.d[0]];
      for(const side of [-1,1]){
        const tx=q.e+rgt[0]*side*off,tn=q.n+rgt[1]*side*off;
        if(free(tx,tn,8)&&R0()<.55)addTree(tx,tn,'r'+tx.toFixed(0)+tn.toFixed(0));
      }
    }
  }
  const BARK=col('#6b5a4a'),PINE_BARK=col('#6b4835');
  const jit=(p,k)=>1+(hash(Math.round(p.x*97)+':'+Math.round(p.y*97)+':'+Math.round(p.z*97)+k)-.5)*.28;
  function canopy(gb,detail,sx,sy,sz,cx,cy,cz,dark,light){const g=new THREE.IcosahedronGeometry(1,detail);
    gb.add(g,p=>dark.clone().lerp(light,Math.min(1,Math.max(0,(p.y+1)/2))),(p,nm)=>{const j=jit(p,cx);nm.set(p.x/sx,p.y/sy,p.z/sz).normalize();p.set(p.x*sx*j+cx,p.y*sy*j+cy,p.z*sz*j+cz)})}
  const planeG=(()=>{const gb=new GB();gb.add(new THREE.CylinderGeometry(.28,.44,4.6,5,1,true).translate(0,2.3,0),BARK);
    canopy(gb,1,5.4,3.4,5.4,0,6.8,0,col('#2c5223'),col('#6aa042'));return gb.geo()})();
  const pineG=(()=>{const gb=new GB();gb.add(new THREE.CylinderGeometry(.22,.38,7.2,5,1,true).translate(0,3.6,0),PINE_BARK);
    canopy(gb,1,5.8,2.1,5.8,0,8.2,0,col('#1f441e'),col('#4c7b34'));return gb.geo()})();

  /* ================= Right-Hand Madrid Traffic (White Madrid Taxis, Blue EMT Buses, Real Madrid Team Bus & Cars) ================= */
  const vg={};
  {const GL=col('#1b2229'),TY=col('#121212'),B=WHITE;
    let g=new GB();g.box(-.86,.86,.3,.88,-2.05,2.05,{top:B,side:B,front:grey(.82),back:grey(.85)},[-.84,.84,-1.98,2.0]);
    g.box(-.8,.8,.88,1.46,-.85,1.32,{top:B,side:GL,front:GL,back:GL},[-.68,.68,-.25,1.1]);
    g.box(-.9,.9,0,.62,-1.6,-.98,{top:null,side:TY,front:TY,back:TY});g.box(-.9,.9,0,.62,.95,1.57,{top:null,side:TY,front:TY,back:TY});vg.car=g.geo();

    // White Madrid Taxi with signature diagonal red door band & green "LIBRE" roof light!
    const TWHT=col('#f7f8fa'),TRED=col('#d41928'),TGRN=col('#22c55e');
    g=new GB();g.box(-.86,.86,.3,.88,-2.1,2.1,{top:TWHT,side:TWHT,front:TWHT,back:TWHT});
    g.box(-.88,.88,.48,.82,-.35,.35,{top:TRED,side:TRED,front:TWHT,back:TWHT});
    g.box(-.8,.8,.88,1.48,-.88,1.35,{top:TWHT,side:GL,front:GL,back:GL},[-.68,.68,-.28,1.12]);
    g.box(-.22,.22,1.48,1.62,-.2,.1,{top:TGRN,side:TGRN,front:TGRN,back:TGRN});
    g.box(-.9,.9,0,.62,-1.6,-.98,{top:null,side:TY,front:TY,back:TY});g.box(-.9,.9,0,.62,.95,1.57,{top:null,side:TY,front:TY,back:TY});vg.taxi=g.geo();

    // Blue EMT Madrid Municipal Bus (cerulean blue body + silver roof)
    const EBL=col('#0072ce'),ERF=col('#e2e8f0');
    g=new GB();
    g.box(-1.26,1.26,.34,1.3,-5.8,5.8,{top:EBL,side:EBL,front:EBL,back:EBL});
    g.box(-1.25,1.25,1.3,2.9,-5.78,5.76,{top:EBL,side:GL,front:GL,back:EBL});
    g.box(-1.24,1.24,2.9,3.26,-5.74,5.74,{top:ERF,side:EBL,front:EBL,back:EBL});
    g.box(-1.3,1.3,0,.98,-4.1,-3.1,{top:null,side:TY,front:TY,back:TY});g.box(-1.3,1.3,0,.98,2.8,3.8,{top:null,side:TY,front:TY,back:TY});vg.bus=g.geo();
  }
  const CARCOL=[['#f3f3f1',.26],['#b8bdc4',.22],['#4e545c',.18],['#181a1e',.16],['#1b3c70',.09],['#a61c24',.09]].map(([h,w])=>[col(h),w]);
  const pickW=(arr,u)=>{let s=0;for(const [c,w] of arr){s+=w;if(u<=s)return c}return arr[0][0]};
  const VEH={car:[],taxi:[],bus:[]};
  const lanesOf=w=>{const s=w.s,hw=s.w/2,out=[];if(s.ow){const lw=(s.w-1.2)/Math.max(1,s.lanes);for(let k=0;k<s.lanes;k++)out.push([-hw+.6+(k+.5)*lw,1])}
    else{const per=Math.max(1,s.lanes/2),lw=(hw-.5)/per;for(let k=0;k<per;k++){out.push([(k+.5)*lw,1]);out.push([-(k+.5)*lw,-1])}}return out};
  for(const w of ways){
    if(!'mtpse'.includes(w.s.b)||w.F.L<18)continue;
    const r=rng(7300+w.idx);
    for(const [a,dir] of lanesOf(w)){
      let s=8+r()*26;
      while(s<w.F.L-8){
        const u=r(),t=u<.09?'bus':u<.28?'taxi':'car',L=t==='bus'?11.6:4.2;
        const q=sampleAt(w.F,w.ys,s),rg=[q.d[1],-q.d[0]],d=[q.d[0]*dir,q.d[1]*dir];
        const e=q.e+rg[0]*a,n=q.n+rg[1]*a;
        VEH[t].push({x:e,y:q.y+.005,z:-n,yaw:ang(d),L,d,c:t==='car'?pickW(CARCOL,r()):WHITE});
        s+=L+10+r()*28;
      }
    }
  }
  for(const t in VEH)for(const v of VEH[t]){const h=v.L/2;ctx.light('w',[v.x+v.d[0]*h,-v.z+v.d[1]*h],v.y+.7);ctx.light('r',[v.x-v.d[0]*h,-v.z-v.d[1]*h],v.y+.8)}

  // Paseo de la Castellana boulevard streetlights
  const poleG=(()=>{const g=new GB(),P=col('#6e7680'),LN=col('#fff2d6');
    g.box(-.11,.11,-.18,9.2,-.11,.11,{top:P,side:P,front:P,back:P});
    g.box(-2.1,0,8.9,9.08,-.06,.06,{top:P,side:P,front:P,back:P});
    g.box(-2.6,-1.7,8.75,8.96,-.2,.2,{top:P,side:P,front:P,back:P,bottom:LN});return g.geo()})();
  const POLES=[];
  for(const w of ways){
    if(!'tp'.includes(w.s.b)||w.F.L<35)continue;
    for(let sd=12;sd<w.F.L-10;sd+=42){
      const q=sampleAt(w.F,w.ys,sd),rg=[q.d[1],-q.d[0]],a=w.s.w/2+.8;
      const e=q.e+rg[0]*a,n=q.n+rg[1]*a;
      POLES.push({x:e,y:q.y,z:-n,yaw:Math.atan2(rg[1],rg[0])});
      ctx.light('y',[e-rg[0]*2,n-rg[1]*2],q.y+8.8);
    }
  }

  mk(roadGB,roadMat,'roads',false);
  mk(groundGB,grassMat,'nature',false);
  mk(waterGB,waterMat,'nature',false);
  inst(planeG,TR.plane,treeMat,'nature',true,o=>o.c);
  inst(pineG,TR.pine,treeMat,'nature',true,o=>o.c);
  for(const t in VEH)inst(vg[t],VEH[t],vehMat,'roads',false,o=>o.c);
  inst(poleG,POLES,poleMat,'roads',false);

  ctx.onNight(v=>{roadMat.emissiveIntensity=v?.36:0});
  return true;
}
