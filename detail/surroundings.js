// surroundings detail module for Hartsfield-Jackson Atlanta International Airport (KATL / ATL):
// - I-85, I-285 (Atlanta Perimeter) & I-75 Interstates with US FHWA green overhead sign gantries & Interstate shields
// - US Right-Hand Road Traffic: American 18-wheeler tractor-trailers, pickup trucks, MARTA/airport shuttle buses, vans & sedans
// - ATL SkyTrain elevated APM guideway & MARTA heavy rail, Flint River headwaters & Georgia retention ponds
// - Georgia Piedmont woods & parks: Southern Loblolly Pines, Georgia Live Oaks & Magnolias, athletic fields & Jet-A fuel farms
import * as THREE from 'three';

export function build(ctx){
const {K,G,M,C3,ctex,grain,rng,hash,ang,cent,area}=ctx;
const stats={calls:0,tris:0};

/* ================= geometry buffer ================= */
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
  box(x0,x1,y0,y1,z0,z1,cols,top,ox=0,oy=0,oz=0){
    const [tx0,tx1,tz0,tz1]=top||[x0,x1,z0,z1];
    const b=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]].map(v=>[v[0]+ox,v[1]+oy,v[2]+oz]),t=[[tx0,y1,tz0],[tx1,y1,tz0],[tx1,y1,tz1],[tx0,y1,tz1]].map(v=>[v[0]+ox,v[1]+oy,v[2]+oz]);
    const cx=(x0+x1)/2+ox,cy=(y0+y1)/2+oy,cz=(z0+z1)/2+oz,uv=[0,0,1,0,1,1,0,1];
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
const mk=(gb,mat,grp,cast)=>{if(!gb.nv)return null;const m=new THREE.Mesh(gb.geo(),mat);m.receiveShadow=true;m.castShadow=!!cast;G(grp).add(m);stats.calls++;stats.tris+=gb.i.length/3;return m};
const inst=(geo,list,mat,grp,cast,colorOf)=>{if(!list.length)return null;const im=new THREE.InstancedMesh(geo,mat,list.length);
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ'),s=new THREE.Vector3(),p=new THREE.Vector3();
  list.forEach((o,i)=>{q.setFromEuler(e.set(o.pitch||0,o.yaw,o.roll||0,'YXZ'));p.set(o.x,o.y,o.z);s.set(o.sx||1,o.sy||1,o.sz||o.sx||1);m.compose(p,q,s);im.setMatrixAt(i,m);
    if(colorOf)im.setColorAt(i,colorOf(o))});
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=!!cast;im.receiveShadow=true;im.computeBoundingSphere();G(grp).add(im);
  stats.calls++;stats.tris+=(geo.index?geo.index.count:geo.attributes.position.count)/3*list.length;return im};
const col=h=>C3(h),grey=v=>new THREE.Color(v,v,v),WHITE=grey(1);

/* ================= polyline helpers ================= */
const dedupe=p=>{const o=[p[0]];for(let i=1;i<p.length;i++){const a=o[o.length-1];if(Math.hypot(p[i][0]-a[0],p[i][1]-a[1])>.05)o.push(p[i])}return o};
const densify=(p,mx)=>{const o=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/mx);for(let k=1;k<=n;k++){const q=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n];if(k<n)q.dz=1;o.push(q)}}return o};
const cumOf=p=>{const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return c};
function frame(p){const n=p.length,cum=cumOf(p),sd=[],m=[],sharp=[];
  for(let i=0;i<n-1;i++){const dx=p[i+1][0]-p[i][0],dn=p[i+1][1]-p[i][1],l=Math.hypot(dx,dn)||1e-6;sd.push([dx/l,dn/l])}
  for(let i=0;i<n;i++){const a=sd[Math.max(0,i-1)],b=sd[Math.min(n-2,i)];let mx=a[1]+b[1],my=-a[0]-b[0];const ml=Math.hypot(mx,my);
    if(ml<1e-3){mx=b[1];my=-b[0]}else{mx/=ml;my/=ml}let sc=1/Math.max(.05,mx*b[1]-my*b[0]);let sh=false;if(sc>1.8){sc=1.8;sh=true}
    m.push([mx*sc,my*sc]);sharp.push(sh)}
  return{p,cum,sd,m,sharp,L:cum[n-1]}}
const pt=(F,i,a,y)=>[F.p[i][0]+F.m[i][0]*a,y,-(F.p[i][1]+F.m[i][1]*a)];
function slice(p,ys,cum,s0,s1){const op=[],oy=[];
  const at=s=>{let i=0;while(i<cum.length-2&&cum[i+1]<s)i++;const l=cum[i+1]-cum[i]||1,t=Math.min(1,Math.max(0,(s-cum[i])/l));return[[p[i][0]+(p[i+1][0]-p[i][0])*t,p[i][1]+(p[i+1][1]-p[i][1])*t],ys[i]+(ys[i+1]-ys[i])*t]};
  const a=at(s0);op.push(a[0]);oy.push(a[1]);for(let i=0;i<p.length;i++)if(cum[i]>s0+.05&&cum[i]<s1-.05){op.push(p[i]);oy.push(ys[i])}const b=at(s1);op.push(b[0]);oy.push(b[1]);return{p:op,ys:oy}}
function sampleAt(F,ys,s){const c=F.cum;let lo=0,hi=c.length-1;while(hi-lo>1){const mid=(lo+hi)>>1;if(c[mid]<=s)lo=mid;else hi=mid}
  const i=Math.min(lo,c.length-2),l=c[i+1]-c[i]||1,t=Math.min(1,Math.max(0,(s-c[i])/l)),d=F.sd[i];
  return{e:F.p[i][0]+(F.p[i+1][0]-F.p[i][0])*t,n:F.p[i][1]+(F.p[i+1][1]-F.p[i][1])*t,y:ys[i]+(ys[i+1]-ys[i])*t,d,slope:(ys[i+1]-ys[i])/l,i}}

const BOX={e0:-5400,e1:5200,n0:-4600,n1:4900};
const inBox=q=>q[0]>=BOX.e0&&q[0]<=BOX.e1&&q[1]>=BOX.n0&&q[1]<=BOX.n1;
function clip(p,ys){const runs=[];let cur=null;
  for(let i=0;i<p.length;i++){if(inBox(p[i])){if(!cur){cur={p:[],ys:[]};if(i>0){cur.p.push(p[i-1]);cur.ys.push(ys[i-1])}runs.push(cur)}cur.p.push(p[i]);cur.ys.push(ys[i])}
    else if(cur){cur.p.push(p[i]);cur.ys.push(ys[i]);cur=null}}
  return runs.filter(r=>r.p.length>1)}
const ss=x=>x<=0?0:x>=1?1:x*x*(3-2*x);

function ribbon(gb,F,ys,aL,aR,uL,uR,vs,c,world){const N=[0,1,0];
  for(let i=0;i<F.p.length-1;i++){const A=pt(F,i,aL,ys[i]),B=pt(F,i,aR,ys[i]),C=pt(F,i+1,aR,ys[i+1]),D=pt(F,i+1,aL,ys[i+1]);
    const uv=world?[A[0],-A[2],B[0],-B[2],C[0],-C[2],D[0],-D[2]]:[uL,F.cum[i]*vs,uR,F.cum[i]*vs,uR,F.cum[i+1]*vs,uL,F.cum[i+1]*vs];
    gb.q(A,B,C,D,N,uv,c)}}
function sweep(gb,F,ys,chains,cols,uvf){
  for(let ci=0;ci<chains.length;ci++){const ch=chains[ci],c=Array.isArray(cols)?cols[ci]:cols,arc=[0];
    for(let k=1;k<ch.length;k++)arc.push(arc[k-1]+Math.hypot(ch[k][0]-ch[k-1][0],ch[k][1]-ch[k-1][1]));
    for(let i=0;i<F.p.length-1;i++){const d=F.sd[i],rx=d[1],rz=d[0];
      for(let k=0;k<ch.length-1;k++){const a0=ch[k][0],y0=ch[k][1],a1=ch[k+1][0],y1=ch[k+1][1];let nx=y1-y0,ny=-(a1-a0);const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;
        const A=pt(F,i,a0,ys[i]+y0),B=pt(F,i,a1,ys[i]+y1),C=pt(F,i+1,a1,ys[i+1]+y1),D=pt(F,i+1,a0,ys[i+1]+y0);
        const p0=uvf(F.cum[i],arc[k]),p1=uvf(F.cum[i],arc[k+1]),p2=uvf(F.cum[i+1],arc[k+1]),p3=uvf(F.cum[i+1],arc[k]);
        gb.q(A,B,C,D,[nx*rx,ny,nx*rz],[p0[0],p0[1],p1[0],p1[1],p2[0],p2[1],p3[0],p3[1]],c)}}}}
function disc(gb,c,r,y,uv,colr,seg=r>4?7:5){const N=[0,1,0],C=[c[0],y,-c[1]];
  for(let k=0;k<seg;k++){const a1=k/seg*Math.PI*2,a2=(k+1)/seg*Math.PI*2;
    gb.t(C,[c[0]+Math.cos(a1)*r,y,-(c[1]+Math.sin(a1)*r)],[c[0]+Math.cos(a2)*r,y,-(c[1]+Math.sin(a2)*r)],N,[uv[0],uv[1],uv[0],uv[1]+.02,uv[0],uv[1]+.04],colr)}}
const pip=(q,p)=>{let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside};

/* ================= US Interstate & Georgia road, rail & water textures ================= */
const wblot=(x,W,H,r,n,c,a,rad)=>{for(let i=0;i<n;i++){const cx=r()*W,cy=r()*H,rr=rad*(.4+r()*.8);x.globalAlpha=a*(.4+r()*.6);
  for(const oy of[-H,0,H]){const g=x.createRadialGradient(cx,cy+oy,0,cx,cy+oy,rr);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-rr,cy+oy-rr,rr*2,rr*2)}}x.globalAlpha=1};
const TW=[6,9,15.8,22.8,8.2,11.7,4.7,2.2],LANES=[0,2,4,6,2,3,1,0],VP=9,PLAINU=[.5,.25,.13,.09,.25,.16,.5,.3];
const fu=(k,f)=>(k*256+4+f*248)/2048;
const roadTex=ctex(2048,256,(x,W,H)=>{const r=rng(9401);
  for(let k=0;k<8;k++){x.save();x.translate(k*256,0);x.beginPath();x.rect(0,0,256,H);x.clip();
    const X=f=>4+f*248,pm=m=>m/TW[k]*248,minor=k===0,walk=k===7;
    if(walk){x.fillStyle='#9b9891';x.fillRect(0,0,256,H);const pw=.3/TW[k]*248,ph=.3/VP*H;
      for(let j=0;j*ph<H;j++)for(let i=0;i*pw<256;i++){const o=(j%2)*pw/2;const t=r();x.fillStyle=t<.3?'#a5a29b':t<.7?'#94918a':'#88857e';x.fillRect(i*pw-o+.6,j*ph+.5,pw-1.2,ph-1)}
      grain(x,256,H,r,2600,['#000','#fff'],.1,1.2);
      const kx=X(1-.28/TW[k]);x.fillStyle='#bdbab3';x.fillRect(kx,0,256-kx,H);
      x.restore();continue}
    x.fillStyle=minor?'#4d4f54':'#3c3f45';x.fillRect(0,0,256,H);
    wblot(x,256,H,r,minor?22:16,'#000',.08,34);wblot(x,256,H,r,12,'#fff',.04,32);
    grain(x,256,H,r,8500,['#000','#fff','#6d7177'],.2,1.4);
    const L=LANES[k];if(L){const usable=1-.6/TW[k];for(let l=0;l<L;l++){const fc=.3/TW[k]+(l+.5)/L*usable;for(const o of[-.85,.85]){x.fillStyle='rgba(0,0,0,.13)';x.fillRect(X(fc+o/TW[k])-pm(.35),0,pm(.7),H)}}}
    if(!minor){const lw=Math.max(2,pm(.15)),wht='#f0efe9',yel='#eab308';
      const solid=(f,c)=>{x.fillStyle=c;x.fillRect(X(f)-lw/2,0,lw,H)},dash=(f,c=wht)=>{x.fillStyle=c;x.fillRect(X(f)-lw/2,0,lw,H*3/VP)};
      // US MUTCD road markings: yellow left median edge on one-way freeways (k=4,5,6) & double-yellow center divider on two-way roads (k=1,2,3)!
      if(k>=4){solid(.35/TW[k],yel);solid(1-.35/TW[k],wht)}
      else{solid(.35/TW[k],wht);solid(1-.35/TW[k],wht)}
      if(k===1)dash(.5,yel);
      if(k===2||k===3){solid(.5-.12/TW[k],yel);solid(.5+.12/TW[k],yel)}
      if(k===2){dash(.25);dash(.75)}if(k===3){for(const f of[1/6,2/6,4/6,5/6])dash(f)}
      if(k===4)dash(.5);if(k===5){dash(1/3);dash(2/3)}}
    x.restore()}});
const roadLit=ctex(2048,4,(x)=>{for(let k=0;k<8;k++){x.fillStyle=k===0?'#1c1710':k===7?'#483c28':'#725c3a';x.fillRect(k*256,0,256,4)}});
const concTex=ctex(256,256,(x,W,H)=>{const r=rng(9402);x.fillStyle='#c9c6be';x.fillRect(0,0,W,H);wblot(x,W,H,r,26,'#686762',.12,40);wblot(x,W,H,r,18,'#fff',.08,40);
  grain(x,W,H,r,4500,['#000','#fff'],.11,1.3);x.fillStyle='rgba(80,78,74,.32)';x.fillRect(0,0,W,1.5)},[4,4]);
const railTex=ctex(512,256,(x,W,H)=>{const r=rng(9403);x.fillStyle='#64615b';x.fillRect(0,0,W,H);
  grain(x,W,H,r,24000,['#847f77','#47433e','#99948c','#57524c'],.52,2.5);
  const cx=192,sl=(2.75/2)/3.4*384;for(let j=0;j<8;j++){const y=j*32+9;x.fillStyle='#a6a39c';x.fillRect(cx-sl,y,sl*2,14);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(cx-sl,y+12,sl*2,3)}
  for(const s of[-1,1]){const rx=cx+s*94.6;x.fillStyle='#564234';x.fillRect(rx-5,0,10,H);x.fillStyle='#bec2c6';x.fillRect(rx-2,0,4,H)}
  x.fillStyle='#7c766d';x.fillRect(384,0,64,H);
  const g=x.createLinearGradient(448,0,512,0);g.addColorStop(0,'#6d7176');g.addColorStop(.5,'#c6cacd');g.addColorStop(1,'#6d7176');x.fillStyle=g;x.fillRect(448,0,64,H)});
const grassTex=ctex(512,512,(x,W,H)=>{const r=rng(9404);x.fillStyle='#d8dcd2';x.fillRect(0,0,W,H);
  wblot(x,W,H,r,70,'#8f9688',.26,60);wblot(x,W,H,r,50,'#ffffff',.22,50);grain(x,W,H,r,28000,['#767d70','#f2f4f0','#a3a99d'],.32,1.8)},[26,26]);
const lotTex=ctex(256,512,(x,W,H)=>{const r=rng(9405);x.fillStyle='#4a4c50';x.fillRect(0,0,W,H);wblot(x,W,H,r,16,'#000',.12,40);grain(x,W,H,r,8000,['#000','#fff','#6e7075'],.18,1.4);
  x.fillStyle='#e8e7e2';for(let i=0;i<4;i++)x.fillRect(i*64-1.5,0,3,320);x.fillRect(0,158,W,3);x.fillRect(0,0,W,2);x.fillRect(0,318,W,2)},[10,16]);
const waterN=ctex(256,256,(x,W,H)=>{const img=x.createImageData(W,H),r=rng(9406),waves=[];for(let i=0;i<9;i++)waves.push([(1+(r()*6|0))*(r()<.5?-1:1),(1+(r()*6|0)),r()*6.28,.4+r()]);
  const h=(u,v)=>{let s=0;for(const [a,b,ph,amp] of waves)s+=amp*Math.sin((a*u+b*v)/W*6.2832+ph);return s};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const dx=h(i+1,j)-h(i-1,j),dy=h(i,j+1)-h(i,j-1);let nx=-dx*1.2,ny=-dy*1.2,nz=1;const l=Math.hypot(nx,ny,nz);const o=(j*W+i)*4;
    img.data[o]=(nx/l*.5+.5)*255;img.data[o+1]=(ny/l*.5+.5)*255;img.data[o+2]=(nz/l*.5+.5)*255;img.data[o+3]=255}x.putImageData(img,0,0)},[65,65]);
waterN.colorSpace=THREE.NoColorSpace;

/* ================= materials ================= */
const roadMat=M(0xffffff,{map:roadTex,roughness:.88,emissive:0xffffff,emissiveMap:roadLit,emissiveIntensity:0});roadMat.polygonOffset=true;ctx.lift(roadMat,1);
const concMat=M(0xffffff,{map:concTex,vertexColors:true,roughness:.86});
const railMat=M(0xffffff,{map:railTex,vertexColors:true,roughness:.78,metalness:.06});
const grassMat=M(0xffffff,{map:grassTex,vertexColors:true,roughness:.94});grassMat.polygonOffset=true;ctx.lift(grassMat,1);
const lotMat=M(0xffffff,{map:lotTex,roughness:.88});lotMat.polygonOffset=true;ctx.lift(lotMat,1);
const waterMat=new THREE.MeshStandardMaterial({color:0x2a4a5e,roughness:.18,metalness:.12,normalMap:waterN,normalScale:new THREE.Vector2(.14,.14),envMapIntensity:1.15,polygonOffset:true});ctx.lift(waterMat,2);
const tankMat=M(0xffffff,{vertexColors:true,roughness:.46,metalness:.2});
const treeMat=M(0xffffff,{vertexColors:true,roughness:.88});
const vehMat=M(0xffffff,{vertexColors:true,roughness:.38,metalness:.36});
const poleMat=M(0xffffff,{vertexColors:true,roughness:.46,metalness:.48});

/* ================= records ================= */
const ROADS=K('road'),RAIL=K('rail'),WL=K('wline'),WATER=K('water'),GREEN=K('green'),LOT=K('lot'),TANK=K('tank'),TREE=K('tree');
const BLD=[...K('bld'),...K('hangar'),...K('term'),...K('tower')],FIELD=K('field'),APRON=K('apron');
const CEN=[0,200],distW=(e,n)=>{const d=Math.hypot(e-CEN[0],n-CEN[1]);return d<3200?1:Math.max(.25,1-(d-3200)/2800)};

/* ================= Interstates I-85, I-285, I-75, flyovers & US FHWA green gantries ================= */
const CW={m:24,t:18,p:14,s:11,e:9,r:6.4,v:4.6};
const YL={v:.040,r:.041,e:.043,s:.045,p:.047,t:.049,m:.051};
function spec(r){const b=r.c[0],link=r.c.length>1;let ow=!!r.ow;
  if(b==='r'||b==='v')return{b,link,ow,w:CW[b]*(ow?.8:1),tpl:0,lanes:0,med:0,y:YL[b]};
  let lanes=r.ln;if(link&&!lanes)lanes=ow?1:2;
  if(!lanes)lanes=ow?{m:4,t:3,p:2,s:2,e:2}[b]:{m:6,t:4,p:4,s:2,e:2}[b];
  if(ow)lanes=Math.min(lanes,5);else lanes=Math.max(2,Math.min(6,lanes+(lanes%2)));
  const med=!ow&&lanes>=4&&'mtp'.includes(b)?1.4:0;
  const w=ow?lanes*3.65+1.6:Math.max(lanes*3.55+1+med,link?7:CW[b]);
  const tpl=ow?(lanes===1?6:lanes===2?4:5):(lanes<=2?1:lanes<=4?2:3);
  return{b,link,ow,w,tpl,lanes,med,y:YL[b]+(link?-.001:0)}}
const ways=[];ROADS.forEach((r,idx)=>{const p=dedupe(r.p);if(p.length<2)return;const s=spec(r);ways.push({r,idx,s,p:r.br?densify(p,14):p})});

const key=q=>Math.round(q[0]*2)+','+Math.round(q[1]*2);
const bw=ways.filter(w=>w.r.br);const ends=new Map(),anyV=new Map();
for(const w of bw){for(const [e,q] of[[0,w.p[0]],[1,w.p[w.p.length-1]]]){const k=key(q);if(!ends.has(k))ends.set(k,[]);ends.get(k).push([w,e])}
  for(const q of w.p){const k=key(q);if(!anyV.has(k))anyV.set(k,new Set());anyV.get(k).add(w)}}
const chains=[];const lyOf=w=>Math.max(1,w.r.ly||1);
for(const w of bw){if(w.chain)continue;const list=[{w,rev:false}];w.chain=list;chains.push(list);
  for(const fwd of[true,false]){let cur=w,rev=false;
    for(;;){const q=fwd?(rev?cur.p[0]:cur.p[cur.p.length-1]):(rev?cur.p[cur.p.length-1]:cur.p[0]);
      const cand=(ends.get(key(q))||[]).filter(([o])=>!o.chain&&lyOf(o)===lyOf(w));if(cand.length!==1)break;
      const [o,e]=cand[0];const orev=fwd?e===1:e===0;if(orev&&o.r.ow&&w.r.ow)break;
      o.chain=list;if(fwd)list.push({w:o,rev:orev});else list.unshift({w:o,rev:orev});cur=o;rev=orev}}}
for(const ch of chains){let off=0;for(const m of ch){m.w.cum=cumOf(m.w.p);m.L=m.w.cum[m.w.cum.length-1];m.off=off;off+=m.L}ch.L=off;ch.H=6.5*lyOf(ch[0].w)}
const longCh=new Set(chains.filter(c=>c.L>=75));
for(const ch of chains){if(!longCh.has(ch))continue;
  const first=ch[0],last=ch[ch.length-1],pA=first.rev?first.w.p[first.w.p.length-1]:first.w.p[0],pB=last.rev?last.w.p[0]:last.w.p[last.w.p.length-1];
  const tied=q=>[...(anyV.get(key(q))||[])].some(o=>o.chain!==ch&&longCh.has(o.chain));
  ch.rampA=!tied(pA);ch.rampB=!tied(pB);const rr=Math.min(150,ch.L/3);
  ch.h=s=>ch.H*(ch.rampA?ss(s/rr):1)*(ch.rampB?ss((ch.L-s)/rr):1)}
for(const w of ways){const ch=w.chain;w.cum=w.cum||cumOf(w.p);
  if(ch&&longCh.has(ch)){const m=ch.find(o=>o.w===w),L=m.L;w.fly=true;w.ys=w.cum.map(s=>ch.h(m.off+(m.rev?L-s:s))+w.s.y);
    const keep=w.p.map((q,i)=>!q.dz||i===0||i===w.p.length-1||Math.abs(w.ys[i]-w.ys[i-1])>1e-3||Math.abs(w.ys[i+1]-w.ys[i])>1e-3||(i%3===0));
    w.p=w.p.filter((q,i)=>keep[i]);w.ys=w.ys.filter((q,i)=>keep[i]);w.cum=cumOf(w.p)}
  else{w.low=!!ch;w.ys=w.p.map(()=>w.s.y)}}

const roadGB=new GB(),concGB=new GB(),railGB=new GB(),gantryGB=new GB();
const C_CONC=col('#bfbcb3'),C_CONC2=col('#aba89f'),C_PARA=col('#d0cdc4'),C_MED=col('#b4b1a8');
const C_GSTEEL=col('#9098a0'),C_GGREEN=col('#006b54'),C_GWHT=col('#f4f6f7'),C_IBLUE=col('#003f87'),C_IRED=col('#af1e2d'); // US FHWA Interstate Green & Shield!
const piers=new Map();const pierFree=(e,n,r)=>{const cx=Math.round(e/r),cz=Math.round(n/r);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=piers.get((cx+i)+','+(cz+j));if(l)for(const q of l)if(Math.hypot(q[0]-e,q[1]-n)<r)return false}
  const k=cx+','+cz;if(!piers.has(k))piers.set(k,[]);piers.get(k).push([e,n]);return true};
const concUV=(s,k)=>[s/4,k/4];
const oct=new THREE.CylinderGeometry(1,1,1,8,1,true).translate(0,.5,0),cyl12=new THREE.CylinderGeometry(1,1,1,12,1,true).translate(0,.5,0);
function pier(gb,e,n,d,y0,y1,r,capW,capH,capL,geo=oct){if(y1-capH-y0<1.2)return;
  gb.add(geo,C_CONC2,(p)=>{p.set(p.x*r+e,y0+p.y*(y1-capH-y0),p.z*r-n)});
  const rx=d[1],rz=d[0],fx=d[0],fz=-d[1],hw=capW/2,hl=capL/2,cx=e,cz=-n,P=(a,b,y)=>[cx+rx*a+fx*b,y,cz+rz*a+fz*b];
  const yb=y1-capH,yt=y1,c=C_CONC;
  const A=P(-hw*.55,-hl,yb),B=P(hw*.55,-hl,yb),Cc=P(hw*.55,hl,yb),D=P(-hw*.55,hl,yb),A2=P(-hw,-hl,yt),B2=P(hw,-hl,yt),C2=P(hw,hl,yt),D2=P(-hw,hl,yt);
  const fc=(a,b,c2,d2,N)=>gb.q(a,b,c2,d2,N,[0,0,1,0,1,1,0,1],c);
  fc(A,B,Cc,D,[0,-1,0]);fc(B,Cc,C2,B2,[rx,-.4,rz]);fc(D,A,A2,D2,[-rx,-.4,-rz]);fc(A,B,B2,A2,[-fx,0,-fz]);fc(Cc,D,D2,C2,[fx,0,fz])}

const CAPS=new Map(),gantUsed=[];
for(const w of ways){const s=w.s,F=frame(w.p),hw=s.w/2,k=s.tpl;w.F=F;
  if(F.L<.5)continue;
  ribbon(roadGB,F,w.ys,-hw,hw,fu(k,0),fu(k,1),1/VP,WHITE);
  const cu=[fu(k,PLAINU[k]),.3];
  for(const j of[0,w.p.length-1]){const kk=key(w.p[j])+'|'+(w.ys[j]>.5?Math.round(w.ys[j]):0),o=CAPS.get(kk);if(!o||o.hw<hw)CAPS.set(kk,{c:w.p[j],hw,y:w.ys[j]-.0005,cu})}
  for(let i=1;i<w.p.length-1;i++)if(F.sharp[i])disc(roadGB,w.p[i],hw,w.ys[i]-.0005,cu,WHITE);
  if(!w.fly&&!w.low&&'tpse'.includes(s.b)&&!s.link&&F.L>24){const sl=slice(w.p,w.ys.map(()=>.038),F.cum,9,F.L-9);if(sl.p.length>1){const Fs=frame(sl.p);
    ribbon(roadGB,Fs,sl.ys,-hw-2.1,-hw,fu(7,0),fu(7,1),1/VP,WHITE);ribbon(roadGB,Fs,sl.ys,hw,hw+2.1,fu(7,1),fu(7,0),1/VP,WHITE)}}
  if(s.med&&F.L>30){const sl=slice(w.p,w.ys,F.cum,10,F.L-10);if(sl.p.length>1)sweep(concGB,frame(sl.p),sl.ys,[[[.6,0],[.6,.85],[-.6,.85],[-.6,0]]],[C_MED],concUV)}
  // US FHWA Green Interstate Overhead Sign Gantries on I-85, I-285 & I-75
  if(s.b==='m'&&!s.link&&F.L>260){
    for(let sd=170;sd<F.L-120;sd+=540){
      const q=sampleAt(F,w.ys,sd);if(!inBox([q.e,q.n])||gantUsed.some(g=>Math.hypot(g[0]-q.e,g[1]-q.n)<350))continue;
      gantUsed.push([q.e,q.n]);
      const yaw=ang(q.d),span=hw*2+3.8,gh=7.1,cs=Math.cos(yaw),sn=Math.sin(yaw);
      const putG=(x0,x1,y0,y1,z0,z1,cc)=>{
        const xf=(p,nm)=>{const x=p.x*cs+p.z*sn,z=-p.x*sn+p.z*cs;p.set(x+q.e,p.y+q.y,z-q.n);const nx=nm.x*cs+nm.z*sn,nz=-nm.x*sn+nm.z*cs;nm.set(nx,nm.y,nz)};
        const tmp=new GB();tmp.box(x0,x1,y0,y1,z0,z1,cc);gantryGB.add(tmp.geo(),WHITE,xf)};
      const stC={top:C_GSTEEL,side:C_GSTEEL,front:C_GSTEEL,back:C_GSTEEL};
      putG(-span/2,-span/2+.48,0,gh+1.3,-.32,.32,stC);
      putG(span/2-.48,span/2,0,gh+1.3,-.32,.32,stC);
      putG(-span/2,span/2,gh,gh+.75,-.36,.36,stC);
      // Green FHWA sign panel + red/blue Interstate shield badge
      putG(-hw*.82,hw*.82,gh-.85,gh+2.05,-.45,-.36,{top:C_GWHT,side:C_GWHT,front:C_GGREEN,back:C_GSTEEL});
      putG(-hw*.65,-hw*.45,gh+.45,gh+1.35,-.49,-.44,{top:C_IRED,side:C_GWHT,front:C_IBLUE,back:C_IBLUE});
      putG(-hw*.65,-hw*.45,gh+1.35,gh+1.65,-.49,-.44,{top:C_IRED,side:C_GWHT,front:C_IRED,back:C_IRED});
    }
  }
  if(w.fly){const ph=1.05,pt2=.35,f=.45,D=hw>7?2.1:1.7,sw=Math.max(1.4,hw*.55);
    sweep(concGB,F,w.ys,[[[-sw,-D],[sw,-D],[hw+pt2,-f],[hw+pt2,ph],[hw,ph],[hw,0]],[[-hw,0],[-hw,ph],[-hw-pt2,ph],[-hw-pt2,-f],[-sw,-D]]],[C_CONC,C_CONC],concUV);
    for(let sd=15;sd<F.L-5;sd+=30){const q=sampleAt(F,w.ys,sd);if(q.y-D<3.2)continue;if(!pierFree(q.e,q.n,9))continue;
      pier(concGB,q.e,q.n,q.d,0,q.y-D,hw>7?1.05:.85,sw*2+1.6,1.3,2.2)}}
  else if(w.low&&F.L>4){
    sweep(concGB,F,w.ys,[[[hw+.3,0],[hw+.3,.95],[hw,.95],[hw,0]],[[-hw,0],[-hw,.95],[-hw-.3,.95],[-hw-.3,0]]],[C_PARA,C_PARA],concUV)}
}
for(const o of CAPS.values())disc(roadGB,o.c,o.hw,o.y,o.cu,WHITE);

/* ================= ATL SkyTrain APM viaduct & MARTA heavy rail ================= */
const railMid=(s,k)=>[.81+k*.01,s/4.8],steel=(s,k)=>[.94,s/4.8];
for(const r of RAIL){let p=dedupe(r.p);if(p.length<2)continue;const Lfull=cumOf(p).slice(-1)[0];
  const isSkyTrain=/SkyTrain/i.test(r.name||'')||(r.br&&Lfull>220);
  if(isSkyTrain)p=densify(p,24);const cum=cumOf(p),L=cum[cum.length-1];
  let ys;if(isSkyTrain){const rr=Math.min(160,L/3),tiedA=RAIL.some(o=>o!==r&&o.br&&o.p.some(q=>key(q)===key(p[0]))),tiedB=RAIL.some(o=>o!==r&&o.br&&o.p.some(q=>key(q)===key(p[p.length-1])));
    ys=cum.map(s=>9.2*(tiedA?1:ss(s/rr))*(tiedB?1:ss((L-s)/rr)))}else ys=p.map(()=>0);
  for(const run of clip(p,ys)){const F=frame(run.p),y=run.ys;
    if(isSkyTrain){const ty=y.map(v=>v+.02);
      sweep(concGB,F,y,[[[-1.6,-1.8],[1.6,-1.8],[2.45,-.3],[2.45,1.1],[2.15,1.1],[2.15,0],[1.75,0]],[[-1.75,0],[-2.15,0],[-2.15,1.1],[-2.45,1.1],[-2.45,-.3],[-1.6,-1.8]]],[C_CONC,C_CONC],concUV);
      ribbon(railGB,F,ty,-1.75,1.75,0,.75,1/4.8,WHITE);
      for(const a of[-.838,.838])sweep(railGB,F,ty,[[[a+.036,0],[a+.036,.16],[a-.036,.16],[a-.036,0]]],WHITE,steel);
      for(let sd=12;sd<F.L-5;sd+=28){const q=sampleAt(F,y,sd);if(q.y<4.5)continue;if(!pierFree(q.e,q.n,9))continue;pier(concGB,q.e,q.n,q.d,0,q.y-1.8,.95,5.8,1.4,2.0,cyl12)}}
    else{const top=y.map(v=>v+.34);
      sweep(railGB,F,y,[[[2.5,0],[1.75,.34]],[[-1.75,.34],[-2.5,0]]],[grey(.9),grey(.9)],railMid);
      ribbon(railGB,F,top,-1.75,1.75,0,.75,1/4.8,WHITE);
      const mid=run.p[Math.floor(run.p.length/2)];if(distW(mid[0],mid[1])>=.8)for(const a of[-.838,.838])sweep(railGB,F,top,[[[a+.036,0],[a+.036,.16],[a-.036,.16],[a-.036,0]]],WHITE,steel);
      if(r.br&&F.L>4)sweep(concGB,F,top,[[[2.8,-.34],[2.8,.9],[2.5,.9],[2.5,-.34]],[[-2.5,-.34],[-2.5,.9],[-2.8,.9],[-2.8,-.34]]],[C_PARA,C_PARA],concUV)}}}

/* ================= Flint River, Georgia Retention Ponds & Piedmont Woods ================= */
const waterGB=new GB(),groundGB=new GB(),embGB=new GB(),lotGB=new GB();
const C_BANK=col('#627746'),C_PARK=col('#689246'),C_WOOD=col('#426b34'),C_PITCH=col('#70a24a'),C_GOLF=col('#76a450'),C_FARM=col('#889a50'),C_ORCH=col('#56803b'),C_MEADOW=col('#7e954d'),C_SCRUB=col('#6d7a46'),C_LINE=col('#f4f4ef');

for(const wl of WL){const p=dedupe(wl.p);if(p.length<2)continue;
  for(const run of clip(p,p.map(()=>0))){const F=frame(run.p),hw=wl.w/2;
    ribbon(waterGB,F,run.ys.map(()=>.039),-hw,hw,0,0,0,WHITE,true);
    if(wl.w>=12)ribbon(groundGB,F,run.ys.map(()=>.034),-hw-4.5,hw+4.5,0,0,0,C_BANK,true);
    else sweep(embGB,F,run.ys,[[[hw+.35,0],[hw+.35,.6],[hw,.6],[hw,.03]],[[-hw,.03],[-hw,.6],[-hw-.35,.6],[-hw-.35,0]]],[C_PARA,C_PARA],concUV)}}
for(const w of WATER){if(!w.p.some(inBox))continue;try{waterGB.add(ctx.flat(w.p,.038),WHITE)}catch{}}

function obb(p){let best=null;for(let i=0;i<p.length-1;i++){const dx=p[i+1][0]-p[i][0],dn=p[i+1][1]-p[i][1],l=Math.hypot(dx,dn);if(l<.5)continue;const d=[dx/l,dn/l],n=[-d[1],d[0]];
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const q of p){const a=q[0]*d[0]+q[1]*d[1],b=q[0]*n[0]+q[1]*n[1];a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b)}
  const A=(a1-a0)*(b1-b0);if(!best||A<best.A)best={A,d,n,a0,a1,b0,b1}}
  if(best&&best.b1-best.b0>best.a1-best.a0)best={A:best.A,d:best.n,n:[-best.d[0],-best.d[1]],a0:-best.b1,a1:-best.b0,b0:best.a0,b1:best.a1};return best}
const flatQuad=(gb,P,y,c)=>{const w=P.map(q=>[q[0],y,-q[1]]);gb.q(w[0],w[1],w[2],w[3],[0,1,0],[w[0][0],-w[0][2],w[1][0],-w[1][2],w[2][0],-w[2][2],w[3][0],-w[3][2]],c)};
function lineSeg(gb,a,b,wd,y,c){const dx=b[0]-a[0],dn=b[1]-a[1],l=Math.hypot(dx,dn)||1,nx=-dn/l*wd/2,ny=dx/l*wd/2;flatQuad(gb,[[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]],y,c)}
const PITCHES=[];
const KC={wood:C_WOOD,pitch:C_PITCH,golf:C_GOLF,farm:C_FARM,orchard:C_ORCH,meadow:C_MEADOW,scrub:C_SCRUB};
for(const g of GREEN){if(!g.p.some(inBox))continue;const c=KC[g.t]||C_PARK,y=g.t==='pitch'?.0355:.033;
  const k=hash(g.p[0][0]+'g');const cc=c.clone().multiplyScalar(.92+k*.16);
  try{groundGB.add(ctx.flat(g.p,y),cc)}catch{continue}
  if(g.t!=='pitch')continue;PITCHES.push(g);const o=obb(g.p);if(!o)continue;const Lg=o.a1-o.a0,Wg=o.b1-o.b0,ar=area(g.p);if(Lg<22||Wg<12||ar/o.A<.76)continue;
  const P=(a,b)=>[o.d[0]*a+o.n[0]*b,o.d[1]*a+o.n[1]*b],yl=.0362,lw=.14,i=Math.min(3,Wg*.06);
  const a0=o.a0+i,a1=o.a1-i,b0=o.b0+i,b1=o.b1-i,am=(a0+a1)/2;
  const sq=[P(a0,b0),P(a1,b0),P(a1,b1),P(a0,b1)];for(let j=0;j<4;j++)lineSeg(groundGB,sq[j],sq[(j+1)%4],lw,yl,C_LINE);
  // American football 10-yard hash lines!
  for(let f=1;f<10;f++){const ax=a0+(a1-a0)*f/10;lineSeg(groundGB,P(ax,b0),P(ax,b1),.1,yl,C_LINE)}
  lineSeg(groundGB,P(am,b0),P(am,b1),.18,yl,C_LINE)}

/* ================= Parking lots & parked American cars / pickups ================= */
const VEH={car:[],pickup:[],van:[],bus:[],truck:[]};
const CARCOL=[['#f3f3f1',.24],['#b8bdc4',.20],['#5a6068',.16],['#181a1e',.15],['#1b3c70',.09],['#9c1b24',.08],['#2d4f3c',.04],['#8d826e',.04]].map(([h,w])=>[col(h),w]);
const TRKCOL=['#f2f3f5','#003366','#b81d24','#285e9e','#d8dde2','#2c6142','#d99b16'].map(col);
const pickW=(arr,u)=>{let s=0;for(const [c,w] of arr){s+=w;if(u<=s)return c}return arr[arr.length-1][0]};
for(const lt of LOT){const o=obb(lt.p);if(!o)continue;let g;try{g=ctx.flat(lt.p,.037)}catch{continue}
  const P=g.attributes.position,U=g.attributes.uv,ox=o.a0,oy=o.b0;for(let i=0;i<P.count;i++){const e=P.getX(i),n=-P.getZ(i);U.setXY(i,e*o.d[0]+n*o.d[1]-ox,e*o.n[0]+n*o.n[1]-oy)}
  lotGB.add(g,WHITE);const r=rng(9500+Math.floor(hash(lt.p[0][0]+'lot')*1e6));
  for(let b=0;b<o.b1-o.b0;b+=16.5)for(const [vb,dir] of[[2.6,-1],[7.5,1]])for(let a=1.35;a<o.a1-o.a0;a+=2.7){
    const ca=o.a0+a,cb=o.b0+b+vb,q=[o.d[0]*ca+o.n[0]*cb,o.d[1]*ca+o.n[1]*cb];
    if(!pip(q,lt.p)||!pip([q[0]+o.n[0]*2.6,q[1]+o.n[1]*2.6],lt.p)||!pip([q[0]-o.n[0]*2.6,q[1]-o.n[1]*2.6],lt.p))continue;if(r()>.46)continue;
    const d=[o.n[0]*dir,o.n[1]*dir];(r()<.24?VEH.pickup:VEH.car).push({x:q[0],y:.037,z:-q[1],yaw:ang(d),c:pickW(CARCOL,r()),lot:1})}}

/* ================= KATL Jet-A Fuel Farm Storage Tanks & Water Towers ================= */
const tankGB=new GB();
for(const t of TANK){if(!t.p.some(inBox))continue;const c=cent(t.p),r=Math.max(2,Math.sqrt(area(t.p)/Math.PI)),e=c[0],n=c[1];const hk=hash(e+'tk');
  const place=(g,cc,xf)=>tankGB.add(g,cc,(p,nm)=>{if(xf)xf(p,nm);p.x+=e;p.z-=n});
  if(t.wt){const C1=col('#e2e6ea'),C2=col('#9ea6ae');
    place(new THREE.CylinderGeometry(r*.38,r*.48,18,16,1,true).translate(0,9,0),C2);
    place(new THREE.SphereGeometry(r*1.05,20,14).scale(1,.78,1).translate(0,20,0),C1);continue}
  const h=Math.min(16,5.5+r*.62),body=hk<.78?col('#f2f3f0'):hk<.92?col('#dce0e4'):col('#cfd3d6'),dark=body.clone().multiplyScalar(.82);
  place(new THREE.CylinderGeometry(r+.7,r+.7,.5,28,1,true).translate(0,.25,0),col('#8d8b85'));
  place(new THREE.CylinderGeometry(r,r,h,32,1,true).translate(0,h/2,0),body);
  for(let k=1;k<4;k++)place(new THREE.CylinderGeometry(r+.06,r+.06,.26,32,1,true).translate(0,h*k/4,0),dark);
  const ch=r*.16,R=(r*r+ch*ch)/(2*ch),th=Math.asin(Math.min(1,r/R));place(new THREE.SphereGeometry(R,32,4,0,Math.PI*2,0,th).translate(0,h-(R-ch),0),body.clone().multiplyScalar(.95));
  const st=col('#4a4e54'),N=18,a0=hk*6.28;for(let k=0;k<N;k++){const t1=a0+k/N*Math.PI,t2=a0+(k+1)/N*Math.PI,y1=k/N*h,y2=(k+1)/N*h;
    const A=[e+Math.cos(t1)*r,y1,-n+Math.sin(t1)*r],B=[e+Math.cos(t1)*(r+.9),y1,-n+Math.sin(t1)*(r+.9)],Cc=[e+Math.cos(t2)*(r+.9),y2,-n+Math.sin(t2)*(r+.9)],D=[e+Math.cos(t2)*r,y2,-n+Math.sin(t2)*r];
    tankGB.q(A,B,Cc,D,[0,1,0],[0,0,1,0,1,1,0,1],st);const B2=[B[0],B[1]+1,B[2]],C2=[Cc[0],Cc[1]+1,Cc[2]];tankGB.q(B,Cc,C2,B2,[Math.cos(t1),0,Math.sin(t1)],[0,0,1,0,1,1,0,1],st)}
  place(new THREE.CylinderGeometry(r-.2,r-.2,.9,32,1,true).translate(0,h+.45,0),st)}

/* ================= Georgia Loblolly Pines, Live Oaks & Magnolias ================= */
const MS=Math.max(4,Math.ceil(Math.max(BOX.e1-BOX.e0,BOX.n1-BOX.n0)/4096)),ME0=BOX.e0,MN1=BOX.n1,MW=Math.ceil((BOX.e1-BOX.e0)/MS),MH=Math.ceil((BOX.n1-BOX.n0)/MS);
const cv=document.createElement('canvas');cv.width=MW;cv.height=MH;const c2=cv.getContext('2d',{willReadFrequently:true});c2.globalCompositeOperation='lighter';
const mx=e=>(e-ME0)/MS,my=n=>(MN1-n)/MS;
const fillP=(p,s)=>{c2.fillStyle=s;c2.beginPath();p.forEach((q,i)=>i?c2.lineTo(mx(q[0]),my(q[1])):c2.moveTo(mx(q[0]),my(q[1])));c2.closePath();c2.fill()};
const strokeP=(p,w,s)=>{c2.strokeStyle=s;c2.lineWidth=Math.max(1,w/MS);c2.lineCap=c2.lineJoin='round';c2.beginPath();p.forEach((q,i)=>i?c2.lineTo(mx(q[0]),my(q[1])):c2.moveTo(mx(q[0]),my(q[1])));c2.stroke()};
const HARD='rgb(0,255,0)',SOFT='rgb(255,0,0)';
for(const f of FIELD)fillP(f.p,HARD);for(const a of APRON)fillP(a.p,HARD);for(const b of BLD)fillP(b.p,HARD);for(const t of TANK)fillP(t.p,HARD);
for(const r of ctx.RW||[]){const P0=r.P(r.stop[0]-80),P1=r.P(r.stop[1]+80);strokeP([P0,P1],r.w+140,HARD)}
for(const w of ways)strokeP(w.p,w.s.w+('tpse'.includes(w.s.b)&&!w.s.link?7:3),SOFT);
for(const r of RAIL)strokeP(r.p,7,SOFT);for(const w of WL)strokeP(w.p,w.w+3,SOFT);for(const w of WATER)fillP(w.p,SOFT);for(const l of LOT)fillP(l.p,SOFT);for(const p of PITCHES)fillP(p.p,SOFT);
const MD=c2.getImageData(0,0,MW,MH).data;
const blocked=(e,n,soft=true)=>{const x=Math.floor(mx(e)),y=Math.floor(my(n));if(x<0||y<0||x>=MW||y>=MH)return true;const o=(y*MW+x)*4;return MD[o+1]>0||(soft&&MD[o]>0)};

const TR={oak:[],magnolia:[],pine:[]},occ=new Set();
const free=(e,n,sp)=>{const k=Math.round(e/sp)+','+Math.round(n/sp);if(occ.has(k))return false;occ.add(k);return true};
function addTree(e,n,seed,kind){const h1=hash(seed+'a'),h2=hash(seed+'b'),h3=hash(seed+'c');
  // Georgia "City in a Forest": ~45% tall Southern Loblolly Pines, ~32% broad Georgia Live Oaks, ~23% Magnolias
  const t=kind||(h1<.45?'pine':h1<.77?'oak':'magnolia');const s=t==='oak'?.82+h2*.55:t==='magnolia'?.84+h2*.48:.88+h2*.55;
  const tint=new THREE.Color(.78+h3*.26,.85+h2*.22,.74+h3*.2);
  TR[t].push({x:e,y:0,z:-n,yaw:h3*6.283,sx:s,sy:s*(.9+hash(seed+'d')*.26),c:tint})}
for(const t of TREE){if(!blocked(t.p[0],t.p[1],false)&&free(t.p[0],t.p[1],3.5))addTree(t.p[0],t.p[1],'m'+t.p[0]+t.p[1])}
const cands=[];const R0=rng(30337);
const DENS={wood:40,park:100,golf:155,orchard:70,scrub:210,meadow:650};
for(const g of GREEN){if(!DENS[g.t]||!g.p.some(inBox))continue;const ar=area(g.p);const dens=DENS[g.t];let n=Math.min(Math.round(ar/dens),5000);
  let e0=1e9,e1=-1e9,n0=1e9,n1=-1e9;for(const q of g.p){e0=Math.min(e0,q[0]);e1=Math.max(e1,q[0]);n0=Math.min(n0,q[1]);n1=Math.max(n1,q[1])}
  for(let i=0,tries=0;i<n&&tries<n*4;tries++){const q=[e0+R0()*(e1-e0),n0+R0()*(n1-n0)];if(!pip(q,g.p))continue;i++;cands.push([q[0],q[1],distW(q[0],q[1])*(g.t==='wood'?1.7:1)*R0(),g.t==='wood'?(R0()<.55?'pine':'oak'):null])}}
for(const w of ways){const b=w.s.b;if(!'tpser'.includes(b)||w.s.link||w.fly)continue;const F=w.F;if(!F||F.L<20)continue;const off=w.s.w/2+('tpse'.includes(b)?3.6:2.2);
  for(let s=8+R0()*12;s<F.L-6;s+=16+R0()*20){const q=sampleAt(F,w.ys,s);const side=R0()<.5?-1:1;const a=side*(off+R0()*2),rgt=[q.d[1],-q.d[0]];
    cands.push([q.e+rgt[0]*a,q.n+rgt[1]*a,distW(q.e,q.n)*(b==='r'?.9:1.15)*R0(),R0()<.42?'oak':null])}}
cands.sort((a,b)=>b[2]-a[2]);
const TREE_TARGET=3500;let nScatter=0;
for(const c of cands){if(nScatter>=TREE_TARGET)break;if(blocked(c[0],c[1]))continue;if(!free(c[0],c[1],5))continue;addTree(c[0],c[1],'s'+c[0].toFixed(1)+c[1].toFixed(1),c[3]);nScatter++}

const jit=(p,k)=>1+(hash(Math.round(p.x*97)+':'+Math.round(p.y*97)+':'+Math.round(p.z*97)+k)-.5)*.32;
function canopy(gb,detail,sx,sy,sz,cx,cy,cz,dark,light,flatBottom){const g=new THREE.IcosahedronGeometry(1,detail);
  gb.add(g,p=>{const t=Math.min(1,Math.max(0,(p.y+1)/2));return dark.clone().lerp(light,t)},(p,nm)=>{const j=jit(p,cx);let y=p.y;if(flatBottom&&y<0)y*=.45;
    nm.set(p.x/sx,y/sy,p.z/sz).normalize();p.set(p.x*sx*j+cx,y*sy*j+cy,p.z*sz*j+cz)})}
const BARK=col('#5c4636'),PINE_BARK=col('#6b4835'),LEAF_D=col('#26471f'),LEAF_L=col('#588837');
const oakG=(()=>{const gb=new GB();gb.add(new THREE.CylinderGeometry(.34,.55,5.0,5,1,true).translate(0,2.5,0),BARK);
  canopy(gb,1,6.6,3.2,6.6,0,7.4,0,LEAF_D,LEAF_L,true);return gb.geo()})();
const magnoliaG=(()=>{const gb=new GB();gb.add(new THREE.CylinderGeometry(.22,.34,3.4,5,1,true).translate(0,1.7,0),BARK);
  canopy(gb,0,3.5,3.3,3.5,0,5.5,0,col('#21451d'),col('#568535'),false);canopy(gb,0,2.4,2.3,2.4,1.2,7.1,-.6,col('#284f22'),col('#64943e'),false);return gb.geo()})();
// Tall Southern Loblolly Pine: bare reddish-brown trunk up to 9 m + layered high pine crown tufts!
const pineG=(()=>{const gb=new GB();gb.add(new THREE.CylinderGeometry(.18,.34,10.2,5,1,true).translate(0,5.1,0),PINE_BARK);
  canopy(gb,0,3.6,1.8,3.6,0,10.4,0,col('#1f411e'),col('#467330'),true);
  canopy(gb,0,2.8,1.7,2.8,.4,12.2,-.3,col('#224721'),col('#4f7d36'),true);
  canopy(gb,0,1.9,1.4,1.9,-.2,13.6,.2,col('#264d24'),col('#58873c'),false);return gb.geo()})();
const treeCol=o=>o.c;

/* ================= US Right-Hand Road Traffic (18-Wheeler Semis, Pickups, Shuttle Buses, Vans & Sedans) ================= */
const vg={};
{const GL=col('#1b2229'),TY=col('#121212'),B=WHITE;
  // Sedan / SUV
  let g=new GB();g.box(-.88,.88,.3,.9,-2.1,2.1,{top:B,side:B,front:grey(.82),back:grey(.85)},[-.85,.85,-2.04,2.06]);
  g.box(-.82,.82,.9,1.5,-.88,1.38,{top:B,side:GL,front:GL,back:GL},[-.7,.7,-.25,1.15]);
  g.box(-.92,.92,0,.64,-1.65,-1.0,{top:null,side:TY,front:TY,back:TY});g.box(-.92,.92,0,.64,.98,1.62,{top:null,side:TY,front:TY,back:TY});vg.car=g.geo();

  // American Crew-Cab Pickup Truck (F-150 / Silverado silhouette with open rear bed!)
  const BED=col('#23272c');
  g=new GB();g.box(-.98,.98,.36,1.02,-2.75,2.75,{top:B,side:B,front:grey(.78),back:B});
  g.box(-.92,.92,1.02,1.82,-1.35,.78,{top:B,side:GL,front:GL,back:GL},[-.82,.82,-.98,.68]);
  g.box(-.82,.82,.92,1.04,.82,2.62,{top:BED,side:BED,front:BED,back:BED}); // dark bed liner
  g.box(-1.02,1.02,0,.74,-2.1,-1.35,{top:null,side:TY,front:TY,back:TY});g.box(-1.02,1.02,0,.74,1.35,2.1,{top:null,side:TY,front:TY,back:TY});vg.pickup=g.geo();

  // Delivery Cargo Van
  const VN=col('#f0f2f4');
  g=new GB();g.box(-.98,.98,.32,1.15,-2.7,2.7,{top:VN,side:VN,front:grey(.78),back:VN});
  g.box(-.96,.96,1.15,2.35,-1.65,2.68,{top:VN,side:VN,front:GL,back:VN},[-.92,.92,-1.15,2.62]);
  g.box(-.99,.99,0,.68,-2.0,-1.35,{top:null,side:TY,front:TY,back:TY});g.box(-.99,.99,0,.68,1.35,2.0,{top:null,side:TY,front:TY,back:TY});vg.van=g.geo();

  // MARTA / Airport Shuttle Bus (white body with Atlanta blue & gold stripe!)
  const MB=col('#f4f6f8'),MBL=col('#0055a5'),MGD=col('#f2a900');
  g=new GB();
  g.box(-1.26,1.26,.34,1.25,-5.8,5.8,{top:MB,side:MBL,front:MB,back:MB});
  g.box(-1.27,1.27,1.25,1.48,-5.81,5.81,{top:MGD,side:MGD,front:MGD,back:MGD});
  g.box(-1.25,1.25,1.48,2.95,-5.78,5.76,{top:MB,side:GL,front:GL,back:MB});
  g.box(-1.24,1.24,2.95,3.28,-5.74,5.74,{top:MB,side:MB,front:MB,back:MB});
  g.box(-1.3,1.3,0,.98,-4.1,-3.1,{top:null,side:TY,front:TY,back:TY});g.box(-1.3,1.3,0,.98,2.8,3.8,{top:null,side:TY,front:TY,back:TY});vg.bus=g.geo();

  // American 18-Wheeler Semi-Truck (long nose hood + sleeper cab + 53-ft box trailer!)
  const CH=col('#26282b'),CG=WHITE,CHR=col('#d0d5dc');
  g=new GB();g.box(-1.05,1.05,.45,.95,-6.8,6.6,{top:CH,side:CH,front:CH,back:CH});
  g.box(-.98,.98,.55,1.65,-7.1,-5.5,{top:B,side:B,front:CHR,back:B}); // American extended engine hood + chrome grille!
  g.box(-1.2,1.2,.55,3.55,-5.5,-3.3,{top:B,side:GL,front:GL,back:B},[-1.1,1.1,-5.2,-3.3]);
  g.box(-1.25,1.25,1.1,4.05,-2.8,6.8,{top:CG,side:CG,front:CG,back:CG});
  for(const z of[-6.2,-3.9,-2.8,4.6,5.8])g.box(-1.28,1.28,0,.98,z-.46,z+.46,{top:null,side:TY,front:TY,back:TY});vg.truck=g.geo();
}
const VLEN={car:4.3,pickup:5.5,van:5.4,bus:11.6,truck:14.0};
const MIX={hi:[['car',.48],['pickup',.17],['van',.11],['bus',.03],['truck',.21]],city:[['car',.52],['pickup',.20],['van',.13],['bus',.08],['truck',.07]]};
const pickT=(arr,u)=>{let s=0;for(const [t,w] of arr){s+=w;if(u<=s)return t}return arr[0][0]};
const VTARGET=1850;
// US Right-Hand Road Traffic: positive offset +a = right of travel (+1), negative offset -a = oncoming (-1)!
const lanesOf=w=>{const s=w.s,hw=s.w/2,out=[];if(s.ow){const lw=(s.w-1.2)/s.lanes;for(let k=0;k<s.lanes;k++)out.push([-hw+.6+(k+.5)*lw,1])}
  else{const per=Math.max(1,s.lanes/2),lw=(hw-s.med/2-.5)/per;for(let k=0;k<per;k++){out.push([s.med/2+(k+.5)*lw,1]);out.push([-(s.med/2+(k+.5)*lw),-1])}}return out};
const vw=ways.filter(w=>'mtpse'.includes(w.s.b)&&w.F&&w.F.L>14);
let laneSum=0;for(const w of vw){const m=w.p[Math.floor(w.p.length/2)];w.dw=distW(m[0],m[1]);laneSum+=w.F.L*lanesOf(w).length*w.dw}
const meanGap=Math.max(18,laneSum/VTARGET);
for(const w of vw){const F=w.F,r=rng(9600+w.idx),mix='mt'.includes(w.s.b)?MIX.hi:MIX.city,gap=meanGap/w.dw;
  for(const [a,dir] of lanesOf(w)){let s=6+r()*gap;
    while(s<F.L-6){const t=pickT(mix,r()),L=VLEN[t];const q=sampleAt(F,w.ys,s),rg=[q.d[1],-q.d[0]],d=[q.d[0]*dir,q.d[1]*dir];
      const e=q.e+rg[0]*a,n=q.n+rg[1]*a;
      VEH[t].push({x:e,y:q.y+.005,z:-n,yaw:ang(d),pitch:Math.atan(q.slope*dir),L,d,c:(t==='car'||t==='pickup')?pickW(CARCOL,r()):t==='truck'?TRKCOL[(r()*TRKCOL.length)|0]:WHITE});
      s+=L+3.5+r()*2*Math.max(1,gap-L-3.5)}}}
for(const t in VEH)for(const v of VEH[t]){if(v.lot||!v.d)continue;const h=v.L/2;ctx.light('w',[v.x+v.d[0]*h,-v.z+v.d[1]*h],v.y+.7);ctx.light('r',[v.x-v.d[0]*h,-v.z-v.d[1]*h],v.y+.8)}

/* ================= Interstate & Parkway LED Cobra-Head Lighting Columns ================= */
const poleSingle=(()=>{const g=new GB(),P=col('#8c9298'),HD=col('#44484d'),LN=col('#f5efe0');
  g.box(-.11,.11,0,10.5,-.11,.11,{top:P,side:P,front:P,back:P},[-.06,.06,-.06,.06]);g.box(-2.4,0,10.1,10.25,-.05,.05,{top:P,side:P,front:P,back:P});
  g.box(-3.0,-2.0,9.92,10.18,-.2,.2,{top:HD,side:HD,front:HD,back:HD,bottom:LN},[-2.95,-2.05,-.16,.16]);return g.geo()})();
const poleDouble=(()=>{const g=new GB(),P=col('#8c9298'),HD=col('#44484d'),LN=col('#f5efe0');
  g.box(-.13,.13,0,11.2,-.13,.13,{top:P,side:P,front:P,back:P},[-.07,.07,-.07,.07]);
  for(const s of[-1,1]){g.box(Math.min(0,s*2.4),Math.max(0,s*2.4),10.8,10.95,-.05,.05,{top:P,side:P,front:P,back:P});
    g.box(Math.min(s*2.0,s*3.0),Math.max(s*2.0,s*3.0),10.62,10.88,-.2,.2,{top:HD,side:HD,front:HD,back:HD,bottom:LN})}return g.geo()})();
const POLES={s:[],d:[]};
for(const w of ways){const s=w.s;if(!'mtp'.includes(s.b)||!w.F||w.F.L<30)continue;const F=w.F,m=w.p[Math.floor(w.p.length/2)];if(distW(m[0],m[1])<.85)continue;const hw=s.w/2,r=rng(5700+w.idx);
  for(let sd=10+r()*20,k=0;sd<F.L-8;sd+=s.med?50:46,k++){const q=sampleAt(F,w.ys,sd),rg=[q.d[1],-q.d[0]];
    if(s.med){POLES.d.push({x:q.e,y:q.y,z:-q.n,yaw:Math.atan2(-rg[1],-rg[0])});for(const sg of[-1,1])ctx.light('y',[q.e+rg[0]*2.4*sg,q.n+rg[1]*2.4*sg],q.y+10.6);continue}
    const side=s.ow?1:(k%2?1:-1),a=side*(hw+(w.fly?.2:.7));const e=q.e+rg[0]*a,n=q.n+rg[1]*a,t=[-rg[0]*side,-rg[1]*side];
    POLES.s.push({x:e,y:q.y+(w.fly?1.05:0),z:-n,yaw:Math.atan2(-t[1],-t[0])});ctx.light('y',[e+t[0]*2.4,n+t[1]*2.4],q.y+(w.fly?1.05:0)+9.9)}}

/* ================= meshes ================= */
mk(roadGB,roadMat,'roads',false);
mk(concGB,concMat,'roads',true);
mk(gantryGB,poleMat,'roads',true);
mk(railGB,railMat,'roads',false);
mk(groundGB,grassMat,'nature',false);
mk(lotGB,lotMat,'nature',false);
mk(waterGB,waterMat,'nature',false);
mk(embGB,concMat,'nature',true);
mk(tankGB,tankMat,'city',true);
inst(oakG,TR.oak,treeMat,'nature',true,treeCol);
inst(magnoliaG,TR.magnolia,treeMat,'nature',true,treeCol);
inst(pineG,TR.pine,treeMat,'nature',true,treeCol);
for(const t in VEH)inst(vg[t],VEH[t],vehMat,'roads',false,o=>o.c);
inst(poleSingle,POLES.s,poleMat,'roads',false);inst(poleDouble,POLES.d,poleMat,'roads',false);

ctx.onNight(v=>{roadMat.emissiveIntensity=v?.35:0});
return true;
}
