// landmarks detail module for Hartsfield-Jackson Atlanta International Airport (KATL / ATL):
// - Domestic Terminal (Atrium, North & South) + iconic 2020 glowing translucent ETFE barrel-vault curbside canopies
// - All 7 Parallel Midfield Pier Concourses (T, A, B, C, D, E & F) with central Plane Train atrium crowns & skylight spines
// - Maynard H. Jackson Jr. International Terminal (sweeping curved standing-seam wave roof & eastern glass facade)
// - North America's tallest Air Traffic Control Tower: 121.3 m (398 ft) FAA KATL Control Tower + ASDE-X radar dome
// - 5th Runway (10/28) & South Taxiway concrete overpass bridge portals spanning 10-lane Interstate 285 (I-285)
// - Delta TechOps (TOC-1/2/3), North/South Hangars, Southwest Maintenance, Historic Delta Flight Museum & Cargo hubs
// - 199 glazed & corrugated passenger boarding bridges (jetways)
import * as THREE from 'three';

export function build(ctx){
  const {ang,hash,rng,mergeGeometries,G,K,ctex,C3,grain}=ctx;
  const grp=G('bldg');
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=a=>Math.hypot(a[0],a[1]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l]};
  const W3=(p,y)=>[p[0],y,-p[1]];
  const ON=n=>[n[0],0,-n[1]];
  const UP=[0,1,0],DN=[0,-1,0];
  const col=h=>C3(h);

  /* ---------- geometry builder: non-indexed position/normal/uv/color ---------- */
  class GB{
    constructor(){this.P=[];this.N=[];this.U=[];this.C=[];this.parts=[]}
    tri(a,b,c,ua,ub,uc,k,out){
      const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
      let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz);if(l<1e-9)return;
      nx/=l;ny/=l;nz/=l;
      if(out&&nx*out[0]+ny*out[1]+nz*out[2]<0){[b,c]=[c,b];[ub,uc]=[uc,ub];nx=-nx;ny=-ny;nz=-nz}
      this.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
      for(let i=0;i<3;i++){this.N.push(nx,ny,nz);this.C.push(k.r,k.g,k.b)}
      this.U.push(ua[0],ua[1],ub[0],ub[1],uc[0],uc[1])}
    quad(a,b,c,d,ua,ub,uc,ud,k,out){this.tri(a,b,c,ua,ub,uc,k,out);this.tri(a,c,d,ua,uc,ud,k,out)}
    add(geo,k,m){let g=geo.index?geo.toNonIndexed():geo.clone();if(m)g.applyMatrix4(m);
      if(!g.attributes.normal)g.computeVertexNormals();
      const n=g.attributes.position.count;
      if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));
      const c=new Float32Array(n*3);for(let i=0;i<n;i++){c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
      g.setAttribute('color',new THREE.BufferAttribute(c,3));
      for(const a of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(a))g.deleteAttribute(a);
      g.morphAttributes={};g.clearGroups();this.parts.push(g)}
    addT(t,k,x,y,z){const p=t.attributes.position.array,n=t.attributes.normal.array,u=t.attributes.uv.array;
      for(let i=0;i<p.length;i+=3){this.P.push(p[i]+x,p[i+1]+y,p[i+2]+z);this.N.push(n[i],n[i+1],n[i+2]);this.C.push(k.r,k.g,k.b)}
      for(let i=0;i<u.length;i++)this.U.push(u[i])}
    box(w,h,d,k,m){this.add(new THREE.BoxGeometry(w,h,d),k,m)}
    beam(a,b,w,k){
      const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();
      if(L<1e-3)return;
      const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
      this.add(new THREE.BoxGeometry(w,L,w),k,new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),q,new THREE.Vector3(1,1,1)))}
    cylBeam(a,b,r,k,seg=6){
      const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();
      if(L<1e-3)return;
      const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
      this.add(new THREE.CylinderGeometry(r,r,L,seg,1,true),k,new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),q,new THREE.Vector3(1,1,1)))}
    geo(){const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.N,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(this.U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.C,3));
      const all=this.P.length?[g,...this.parts]:this.parts;if(!all.length)return null;
      return all.length===1?all[0]:mergeGeometries(all,false)}
  }
  const tmpl=g=>{g=g.index?g.toNonIndexed():g;if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g};
  const meshes=[];let tris=0;
  const mk=(gb,mat,cast=true)=>{const g=gb.geo();if(!g)return null;g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=true;grp.add(m);meshes.push(m);tris+=g.attributes.position.count/3;return m};
  const M4=(x,y,z,ry=0)=>new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);

  /* ---------- 2D polygon helpers ---------- */
  const sArea=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
  function clean(p){
    let q=p.slice();if(q.length>1&&len(sub(q[0],q[q.length-1]))<.01)q.pop();
    const r=[];for(const x of q)if(!r.length||len(sub(x,r[r.length-1]))>.4)r.push(x);
    while(r.length>3&&len(sub(r[0],r[r.length-1]))<.4)r.pop();
    for(let ch=true;ch&&r.length>3;){ch=false;
      for(let i=0;i<r.length&&r.length>3;i++){const a=r[(i-1+r.length)%r.length],b=r[i],c=r[(i+1)%r.length];
        const e1=nrm(sub(b,a)),e2=nrm(sub(c,b));if(Math.abs(e1[0]*e2[1]-e1[1]*e2[0])<.012&&e1[0]*e2[0]+e1[1]*e2[1]>0){r.splice(i,1);ch=true;i--}}}
    if(sArea(r)<0)r.reverse();return r}
  function simplify(P,tol){const r=P.slice();
    for(;r.length>4;){let bi=-1,bd=tol;
      for(let i=0;i<r.length;i++){const a=r[(i-1+r.length)%r.length],b=r[i],c=r[(i+1)%r.length],d=sub(c,a),L=len(d);if(L<1e-6)continue;
        const dev=Math.abs(d[0]*(b[1]-a[1])-d[1]*(b[0]-a[0]))/L;if(dev<bd){bd=dev;bi=i}}
      if(bi<0)break;r.splice(bi,1)}return r}
  function off(P,d){if(!d)return P.map(p=>p.slice());const n=P.length;return P.map((c,i)=>{const a=P[(i-1+n)%n],b=P[(i+1)%n];
    const e1=nrm(sub(c,a)),e2=nrm(sub(b,c)),n1=[e1[1],-e1[0]],n2=[e2[1],-e2[0]];let bx=n1[0]+n2[0],by=n1[1]+n2[1];const l=Math.hypot(bx,by);
    if(l<1e-6){bx=n1[0];by=n1[1]}else{bx/=l;by/=l}const cs=Math.max(bx*n1[0]+by*n1[1],.35);return[c[0]+bx*d/cs,c[1]+by*d/cs]})}
  const segX=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
    return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0};
  function validOff(P,Q){const n=P.length;if(sArea(Q)<=0)return false;
    for(let i=0;i<n;i++){const e=sub(P[(i+1)%n],P[i]),f=sub(Q[(i+1)%n],Q[i]);if(e[0]*f[0]+e[1]*f[1]<=0)return false}
    for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;if(segX(Q[i],Q[(i+1)%n],Q[j],Q[(j+1)%n]))return false}
    return true}
  function triang(P){try{const t=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[]);
    let a=0;for(const [i,j,k] of t)a+=Math.abs((P[j][0]-P[i][0])*(P[k][1]-P[i][1])-(P[k][0]-P[i][0])*(P[j][1]-P[i][1]))/2;
    return Math.abs(a-Math.abs(sArea(P)))<Math.abs(sArea(P))*.01?t:null}catch(e){return null}}
  const inside=(p,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];
    if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  const segD=(p,a,b)=>{const d=sub(b,a),L=d[0]*d[0]+d[1]*d[1]||1;const t=Math.max(0,Math.min(1,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/L));return Math.hypot(p[0]-a[0]-t*d[0],p[1]-a[1]-t*d[1])};
  const edgeD=(p,P)=>{let m=1e9;for(let i=0;i<P.length;i++)m=Math.min(m,segD(p,P[i],P[(i+1)%P.length]));return m};
  function obbOf(P){
    let bi=0,bl=0;for(let i=0;i<P.length;i++){const l=len(sub(P[(i+1)%P.length],P[i]));if(l>bl){bl=l;bi=i}}
    let U=nrm(sub(P[(bi+1)%P.length],P[bi])),V=[-U[1],U[0]];
    let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
    for(const p of P){const u=p[0]*U[0]+p[1]*U[1],v=p[0]*V[0]+p[1]*V[1];u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
    if(v1-v0>u1-u0){[U,V]=[V,[-U[0],-U[1]]];[u0,u1,v0,v1]=[v0,v1,-u1,-u0]}
    return{U,V,u0,u1,v0,v1,L:u1-u0,W:v1-v0,pt:(u,v)=>[U[0]*u+V[0]*v,U[1]*u+V[1]*v]}}

  function ring(gb,P,Q0,Q1,y0,y1,k,uvf,inv){const n=P.length;let s=0;
    for(let i=0;i<n;i++){const j=(i+1)%n,e=sub(P[j],P[i]),L=len(e);if(L<1e-6)continue;const nn=nrm(e),o=ON(inv?[-nn[1],nn[0]]:[nn[1],-nn[0]]);
      const u0=uvf(s,y0),u1=uvf(s+L,y0),u2=uvf(s+L,y1),u3=uvf(s,y1);
      gb.quad(W3(Q0[i],y0),W3(Q0[j],y0),W3(Q1[j],y1),W3(Q1[i],y1),u0,u1,u2,u3,k,o);s+=L}}
  function ringFn(gb,P,y0f,y1f,k,uvf){const n=P.length;let s=0;
    for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],e=sub(b,a),L=len(e);if(L<1e-6)continue;
      const steps=Math.max(1,Math.ceil(L/12)),nn=nrm(e),o=ON([nn[1],-nn[0]]);
      for(let st=0;st<steps;st++){const f0=st/steps,f1=(st+1)/steps;
        const p0=[a[0]+e[0]*f0,a[1]+e[1]*f0],p1=[a[0]+e[0]*f1,a[1]+e[1]*f1];
        const yb0=y0f(p0),yb1=y0f(p1),yt0=y1f(p0),yt1=y1f(p1);
        gb.quad(W3(p0,yb0),W3(p1,yb1),W3(p1,yt1),W3(p0,yt0),uvf(s+L*f0,yb0),uvf(s+L*f1,yb1),uvf(s+L*f1,yt1),uvf(s+L*f0,yt0),k,o)}
      s+=L}}
  function hring(gb,A,B,y,k,dir){const n=A.length,z=[.016,1.56];
    for(let i=0;i<n;i++){const j=(i+1)%n;gb.quad(W3(A[i],y),W3(A[j],y),W3(B[j],y),W3(B[i],y),z,z,z,z,k,dir)}}
  function cap(gb,P,y,k,dir,uvf){const t=triang(P);if(!t)return false;
    for(const [a,b,c] of t)gb.tri(W3(P[a],y),W3(P[b],y),W3(P[c],y),uvf(P[a]),uvf(P[b]),uvf(P[c]),k,dir);return true}
  const flatUV=()=>[.016,1.56];

  /* ---------- KATL concourse curtain-wall, wave-roof & glowing ETFE canopy textures ---------- */
  const glassTex=lit=>ctex(256,256,(x,W,H)=>{const r=rng(lit?9101:9100);
    for(let i=0;i<8;i++){const x0=i*W/8;
      if(lit){const on=r()<.88;const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,on?'#fff0cf':'#2d2720');g.addColorStop(1,on?'#f5cb86':'#19140e');x.fillStyle=g}
      else{const g=x.createLinearGradient(0,0,0,H);const t=r()*12;g.addColorStop(0,`rgb(${138+t},${172+t},${194+t})`);g.addColorStop(.5,`rgb(${82+t},${116+t},${138+t})`);g.addColorStop(1,`rgb(${58+t},${88+t},${108+t})`);x.fillStyle=g}
      x.fillRect(x0,0,W/8+1,H)}
    if(!lit){x.globalAlpha=.22;x.fillStyle='#fff';x.beginPath();x.moveTo(W*.08,0);x.lineTo(W*.44,0);x.lineTo(W*.14,H);x.lineTo(0,H);x.fill();x.globalAlpha=1}
    x.fillStyle=lit?'#050608':'#c2c9ce';for(let i=0;i<=4;i++)x.fillRect(i*W/4-2,0,4,H);
    x.fillStyle=lit?'#050608':'#a0a8ae';for(let i=0;i<8;i++)x.fillRect(i*W/8-1,0,2,H);
    x.fillStyle=lit?'#050608':'#cbd2d7';x.fillRect(0,H*.28-2,W,3);x.fillRect(0,0,W,4);x.fillRect(0,H-4,W,4)},[1,1]);
  const glassW=glassTex(false),glassL=glassTex(true);

  const waveRoofTex=lit=>ctex(512,512,(x,W,H)=>{const r=rng(lit?9201:9200);
    x.fillStyle=lit?'#000':'#dce0e4';x.fillRect(0,0,W,H);
    if(!lit){
      for(let i=0;i<W;i+=8){x.fillStyle=i%16?'rgba(255,255,255,.3)':'rgba(100,110,120,.22)';x.fillRect(i,0,2,H)}
      for(let j=0;j<H;j+=64){x.fillStyle='rgba(85,95,104,.26)';x.fillRect(0,j,W,2.5)}
      grain(x,W,H,r,9000,['#fff','#9aa2a8'],.07,1.6);
    }
    for(const sx of [W*.24,W*.72]){
      x.fillStyle=lit?'#ffe2b0':'#527084';x.fillRect(sx,16,W*.07,H-32);
      if(!lit){x.fillStyle='rgba(255,255,255,.36)';x.fillRect(sx,16,W*.02,H-32);
        x.strokeStyle='#aeb6bc';x.lineWidth=2;x.strokeRect(sx,16,W*.07,H-32)}}},[36,36]);
  const roofPlain=lit=>ctex(512,512,(x,W,H)=>{const r=rng(lit?9211:9210);x.fillStyle=lit?'#000':'#d2d6da';x.fillRect(0,0,W,H);
    if(!lit){for(let i=0;i<W;i+=W/64){x.fillStyle='rgba(105,113,120,.24)';x.fillRect(i,0,1.5,H)}grain(x,W,H,r,8000,['#fff','#8a9298'],.08,1.6);
      x.fillStyle='rgba(88,94,100,.22)';x.fillRect(0,H/2,W,2);x.fillRect(0,0,W,2)}
    x.fillStyle=lit?'#ffdcae':'#556e7c';x.fillRect(W*.46,0,W*.08,H);
    if(!lit){x.fillStyle='rgba(255,255,255,.32)';x.fillRect(W*.46,0,W*.02,H)}},[44,44]);
  const roofW=waveRoofTex(false),roofL=waveRoofTex(true),roofPW=roofPlain(false),roofPL=roofPlain(true);

  // Translucent ETFE pneumatic pillow texture for Atlanta's famous Domestic Terminal Canopy!
  const etfeTex=lit=>ctex(256,256,(x,W,H)=>{
    const g=x.createLinearGradient(0,0,W,H);
    if(lit){
      g.addColorStop(0,'#3b82f6');g.addColorStop(.5,'#38bdf8');g.addColorStop(1,'#818cf8');
    } else {
      g.addColorStop(0,'#e8f1f8');g.addColorStop(.5,'#f7fbff');g.addColorStop(1,'#d4e4f2');
    }
    x.fillStyle=g;x.fillRect(0,0,W,H);
    x.strokeStyle=lit?'#1e293b':'#94a3b8';x.lineWidth=3;
    for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*W/4,0);x.lineTo(i*W/4,H);x.stroke()}
    for(let j=0;j<=4;j++){x.beginPath();x.moveTo(0,j*H/4);x.lineTo(W,j*H/4);x.stroke()}
  },[18,18]);

  // Delta TechOps hangar sliding door leaves (crisp silver/white corrugated leaves with Delta navy & crimson bands)
  const doorTex=ctex(256,256,(x,W,H)=>{const r=rng(9300);x.fillStyle='#d6dade';x.fillRect(0,0,W,H);
    for(let j=0;j<H;j+=6){x.fillStyle=j%12?'rgba(255,255,255,.35)':'rgba(105,114,122,.26)';x.fillRect(0,j,W,3)}
    grain(x,W,H,r,3000,['#899197','#fff'],.08,1.5);
    x.fillStyle='#6c747a';x.fillRect(0,0,5,H);x.fillRect(W-3,0,3,H);
    x.fillStyle='#003366';x.fillRect(0,H*.10,W,11);
    x.fillStyle='#c8102e';x.fillRect(0,H*.15,W,5);
    x.fillStyle='#969ea4';x.fillRect(0,H*.48,W,5);x.fillStyle='#565e64';x.fillRect(0,H-10,W,10);
    x.fillStyle='rgba(44,56,68,.68)';x.fillRect(W*.16,H*.28,W*.68,H*.14)},[1,1]);
  doorTex.repeat.set(1,1);

  const mats={
    tglass:new THREE.MeshStandardMaterial({map:glassW,emissiveMap:glassL,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,metalness:.52,roughness:.15}),
    solid:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.55,metalness:.18}),
    roof:new THREE.MeshStandardMaterial({map:roofW,emissiveMap:roofL,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:.38,metalness:.38}),
    roofP:new THREE.MeshStandardMaterial({map:roofPW,emissiveMap:roofPL,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:.42,metalness:.35}),
    etfe:new THREE.MeshPhysicalMaterial({map:etfeTex(false),emissiveMap:etfeTex(true),emissive:0xffffff,emissiveIntensity:.12,transparent:true,opacity:.86,roughness:.18,metalness:.05,transmission:.18,side:THREE.DoubleSide}),
    concrete:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.84,metalness:.04}),
    cab:new THREE.MeshStandardMaterial({color:0x2b5060,roughness:.06,metalness:.8,emissive:0x9bd7dc,emissiveIntensity:0}),
    metal:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.35,metalness:.68}),
    hangar:new THREE.MeshStandardMaterial({color:0xffffff,map:ctx.CORR,vertexColors:true,metalness:.28,roughness:.48}),
    door:new THREE.MeshStandardMaterial({color:0xffffff,map:doorTex,metalness:.35,roughness:.48}),
    win:new THREE.MeshStandardMaterial({color:0x304452,roughness:.1,metalness:.68,emissive:0xffe0a8,emissiveIntensity:0}),
    bridge:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness:.42,roughness:.34}),
  };
  ctx.onNight(v=>{
    mats.tglass.emissiveIntensity=v?.98:0;
    mats.roof.emissiveIntensity=v?.42:0;
    mats.roofP.emissiveIntensity=v?.38:0;
    mats.etfe.emissiveIntensity=v?1.35:.12;
    mats.win.emissiveIntensity=v?.8:0;
    mats.cab.emissiveIntensity=v?.48:0;
  });

  const terms=K('term').map(t=>({rec:t,P:clean(t.p)})).filter(t=>t.P.length>=3);
  const gW=new GB();

  /* ======================= KATL TERMINALS & 7 PARALLEL CONCOURSES ======================= */
  const colTmpl={};
  function buildWaveRoof(gR,gS,ob,yEdge,yPeak,overU,overV,waves,cTop,cFascia,cSoffit){
    const NU=waves>1?waves*10:22,NV=18;
    const uA=ob.u0-overU,uB=ob.u1+overU,vA=ob.v0-overV,vB=ob.v1+overV;
    const hAt=(fu,fv)=>{
      const across=Math.sin(Math.PI*fv);
      const wv=waves>1?(Math.sin(fu*waves*Math.PI*2)*.5+.5)*.45+.55:(1-.08*(2*fu-1)**2);
      return yEdge + (yPeak-yEdge)*(across**.82)*wv;
    };
    const thick=2.0;
    for(let iu=0;iu<NU;iu++){
      const fu0=iu/NU,fu1=(iu+1)/NU,u0=uA+(uB-uA)*fu0,u1=uA+(uB-uA)*fu1;
      for(let iv=0;iv<NV;iv++){
        const fv0=iv/NV,fv1=(iv+1)/NV,v0=vA+(vB-vA)*fv0,v1=vA+(vB-vA)*fv1;
        const p00=ob.pt(u0,v0),p10=ob.pt(u1,v0),p11=ob.pt(u1,v1),p01=ob.pt(u0,v1);
        const y00=hAt(fu0,fv0),y10=hAt(fu1,fv0),y11=hAt(fu1,fv1),y01=hAt(fu0,fv1);
        gR.quad(W3(p00,y00),W3(p10,y10),W3(p11,y11),W3(p01,y01),p00,p10,p11,p01,cTop,UP);
        gS.quad(W3(p00,y00-thick),W3(p10,y10-thick),W3(p11,y11-thick),W3(p01,y01-thick),flatUV(),flatUV(),flatUV(),flatUV(),cSoffit,DN);
      }
    }
    for(const [fv,nSign] of [[0,-1],[1,1]]){
      const v=vA+(vB-vA)*fv,out=ON([ob.V[0]*nSign,ob.V[1]*nSign]);
      for(let iu=0;iu<NU;iu++){
        const fu0=iu/NU,fu1=(iu+1)/NU,u0=uA+(uB-uA)*fu0,u1=uA+(uB-uA)*fu1;
        const p0=ob.pt(u0,v),p1=ob.pt(u1,v),y0=hAt(fu0,fv),y1=hAt(fu1,fv);
        gS.quad(W3(p0,y0-thick),W3(p1,y1-thick),W3(p1,y1),W3(p0,y0),flatUV(),flatUV(),flatUV(),flatUV(),cFascia,out);
      }
    }
    for(const [fu,nSign] of [[0,-1],[1,1]]){
      const u=uA+(uB-uA)*fu,out=ON([ob.U[0]*nSign,ob.U[1]*nSign]);
      for(let iv=0;iv<NV;iv++){
        const fv0=iv/NV,fv1=(iv+1)/NV,v0=vA+(vB-vA)*fv0,v1=vA+(vB-vA)*fv1;
        const p0=ob.pt(u,v0),p1=ob.pt(u,v1),y0=hAt(fu,fv0),y1=hAt(fu,fv1);
        gS.quad(W3(p0,y0-thick),W3(p1,y1-thick),W3(p1,y1),W3(p0,y0),flatUV(),flatUV(),flatUV(),flatUV(),cFascia,out);
      }
    }
    return hAt;
  }

  function terminal({rec:t,P}){
    const nm=t.name||'';
    const isIntl=/Maynard|International Terminal/i.test(nm);
    const isAtrium=/Atrium/i.test(nm);
    const isConcourse=/^Concourse [TABCDEF]$/i.test(nm);
    const isCargo=/Cargo|FedEx|UPS/i.test(nm);
    const h=t.h||17.5,big=h>=23,fl=Math.max(2,Math.round(h/5.4)),fh=h/fl,gf=Math.min(4.8,fh*.85);
    const gG=new GB(),gS=new GB(),gR=new GB();

    const cGlass=col('#ffffff');
    const cGround=isCargo?col('#6d747a'):col('#6a7882');
    const cBand=isCargo?col('#9aa1a7'):col('#cbd2d7');
    const cFin=col('#dce1e5');
    const cPlinth=col('#94918a');
    const cFascia=isIntl||isAtrium?col('#eef1f4'):col('#dfe3e6');
    const cSoffit=col('#bdc3c7');
    const cCol=col('#e8ebed');
    const cPlant=col('#a4aaae'),cPlantTop=col('#878e93'),cFan=col('#565d62'),cCanopy=col('#d5dade');

    const ob=obbOf(P);
    const uvG=(s,y)=>[s/6,y/fh];
    const Z=off(P,0);

    // Maynard H. Jackson Jr. International Terminal: sweeping curved metallic wave roof & soaring glass wall
    if(isIntl){
      const yEave=23.5,yCrest=33.2;
      const hFn=buildWaveRoof(gR,gS,ob,yEave,yCrest,10,9,2,col('#ffffff'),cFascia,cSoffit);
      const wallTop=p=>{
        const fu=Math.max(0,Math.min(1,((p[0]*ob.U[0]+p[1]*ob.U[1])-ob.u0)/(ob.L||1)));
        const fv=Math.max(0,Math.min(1,((p[0]*ob.V[0]+p[1]*ob.V[1])-ob.v0)/(ob.W||1)));
        return hFn(fu,fv)-1.8;
      };
      ring(gG,P,Z,Z,0,gf,cGround,uvG);
      ringFn(gG,P,()=>gf,wallTop,cGlass,uvG);
      const Qb=off(P,.35);
      if(validOff(P,Qb))for(let y=fh;y<yEave-2;y+=fh){ring(gS,P,Qb,Qb,y-.45,y+.28,cBand,flatUV);hring(gS,Z,Qb,y+.28,cBand,UP)}
      for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],e=sub(b,a),L=len(e);if(L<6)continue;
        const d=nrm(e),n=[d[1],-d[0]],o=ON(n);
        for(let s=2;s<L-1.5;s+=3.2){const p=[a[0]+d[0]*s,a[1]+d[1]*s],pOut=[p[0]+n[0]*.65,p[1]+n[1]*.65];
          gS.quad(W3(p,gf+.5),W3(pOut,gf+.5),W3(pOut,yEave-2.0),W3(p,yEave-2.0),flatUV(),flatUV(),flatUV(),flatUV(),cFin,o)}}
      const meshesIntl=[mk(gG,mats.tglass),mk(gS,mats.solid),mk(gR,mats.roof)].filter(Boolean);
      return{rec:t,meshes:meshesIntl};
    }

    if(isCargo){
      ring(gS,P,Z,Z,0,h,col('#cfd4d8'),flatUV);
      const stripeCol=/Delta/i.test(nm)?col('#003366'):/FedEx/i.test(nm)?col('#4d148c'):/UPS/i.test(nm)?col('#4b2e1e'):col('#1f4673');
      ring(gS,P,Z,Z,h-3.6,h-1.2,stripeCol,flatUV);
      for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],e=sub(b,a),L=len(e);if(L<18)continue;
        const d=nrm(e),n=[d[1],-d[0]],o=ON(n);
        for(let s=5;s<L-5;s+=9){
          const p0=[a[0]+d[0]*(s-1.8)+n[0]*.12,a[1]+d[1]*(s-1.8)+n[1]*.12];
          const p1=[a[0]+d[0]*(s+1.8)+n[0]*.12,a[1]+d[1]*(s+1.8)+n[1]*.12];
          gS.quad(W3(p0,.2),W3(p1,.2),W3(p1,4.4),W3(p0,4.4),flatUV(),flatUV(),flatUV(),flatUV(),col('#525a61'),o);
          gS.quad(W3(p0,4.4),W3(p1,4.4),W3(p1,4.85),W3(p0,4.85),flatUV(),flatUV(),flatUV(),flatUV(),col('#e6b012'),o);
        }}
    } else {
      ring(gG,P,Z,Z,0,gf,cGround,uvG);
      ring(gG,P,Z,Z,gf,h,cGlass,uvG);
    }

    const Pp=off(P,.12);if(validOff(P,Pp)){ring(gS,P,Pp,Pp,0,.6,cPlinth,flatUV);hring(gS,Z,Pp,.6,cPlinth,UP)}
    let cn=1.6,Qc=off(P,cn);if(!validOff(P,Qc)){cn=.4;Qc=off(P,cn)}
    if(validOff(P,Qc)){ring(gS,P,Qc,Qc,gf,gf+.45,cCanopy,flatUV);hring(gS,Z,Qc,gf+.45,cCanopy,UP);hring(gS,Z,Qc,gf,cSoffit,DN)}
    const Qb=off(P,.35);
    if(!isCargo&&validOff(P,Qb))for(let k=1;k<fl;k++){const y=k*fh;ring(gS,P,Qb,Qb,y-.55,y+.3,cBand,flatUV);hring(gS,Z,Qb,y+.3,cBand,UP);hring(gS,Z,Qb,y-.55,cBand,DN)}

    if(!isCargo){
      for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],e=sub(b,a),L=len(e);if(L<4)continue;
        const d=nrm(e),n=[d[1],-d[0]],o=ON(n),side1=ON([-d[0],-d[1]]),side2=ON(d);
        for(let s=1.5;s<L-1;s+=3.2){const p=[a[0]+d[0]*s,a[1]+d[1]*s];
          const l0=[p[0]-d[0]*.07,p[1]-d[1]*.07],r0=[p[0]+d[0]*.07,p[1]+d[1]*.07],l1=[l0[0]+n[0]*.45,l0[1]+n[1]*.45],r1=[r0[0]+n[0]*.45,r0[1]+n[1]*.45];
          const y0=gf+.5,y1=h-.1,z=[.016,1.56];
          gS.quad(W3(l1,y0),W3(r1,y0),W3(r1,y1),W3(l1,y1),z,z,z,z,cFin,o);
          gS.quad(W3(l0,y0),W3(l1,y0),W3(l1,y1),W3(l0,y1),z,z,z,z,cFin,side1);
          gS.quad(W3(r1,y0),W3(r0,y0),W3(r0,y1),W3(r1,y1),z,z,z,z,cFin,side2)}}
    }

    const O=big?4.0:h>=17?3.0:1.8,th=big?2.1:1.6;
    const Pd=simplify(P,1.2);let Pr=null,used=0;
    for(const d of [O,O*.75,O*.5,1.4,0]){const Q=off(Pd,d);if((d===0||validOff(Pd,Q))&&triang(Q)){Pr=Q;used=d;break}}
    if(!Pr){Pr=P;used=0}
    const yb=h,yt=h+th;
    ring(gS,Pr,Pr,Pr,yb,yt-.5,cFascia,flatUV);
    const Pl=off(Pr,-.35);
    ring(gS,Pr,Pr,Pr,yt-.5,yt+.35,cFascia,flatUV);hring(gS,Pr,Pl,yt+.35,cFascia,UP);ring(gS,Pr,Pl,Pl,yt,yt+.35,cFascia,flatUV,true);
    cap(gS,Pr,yb,cSoffit,DN,()=>[.016,1.56]);
    const rk=isConcourse||isAtrium?col('#edf1f4'):col('#e2e5e8');
    cap(gR,Pr,yt,rk,UP,p=>[p[0],p[1]]);

    // Raised glazed concourse skylight spine + Central Plane Train Escalator Atrium Crown on Concourses T, A, B, C, D, E & F!
    if(isConcourse&&ob.L>180){
      const vm=(ob.v0+ob.v1)/2;
      const spA=ob.pt(ob.u0+22,vm),spB=ob.pt(ob.u1-22,vm),spL=len(sub(spB,spA));
      const mid=[(spA[0]+spB[0])/2,(spA[1]+spB[1])/2],ry=ang(sub(spB,spA));
      gG.box(7.8,2.4,spL,col('#ffffff'),M4(mid[0],yt+1.2,-mid[1],ry));
      gS.box(8.8,.4,spL+1.2,cFascia,M4(mid[0],yt+2.5,-mid[1],ry));
      // Central Plane Train Midfield Station Rotunda / Mezzanine Crown (aligned along the y ~ 635 underground Plane Train spine!)
      const cHub=ctx.cent([...P,P[0]]);
      const hubPt=[cHub[0],Math.max(Math.min(635,Math.max(...P.map(q=>q[1]))-35),Math.min(...P.map(q=>q[1]))+35)];
      if(inside(hubPt,P)){
        gG.box(24,4.8,34,col('#ffffff'),M4(hubPt[0],yt+2.4,-hubPt[1],ry));
        gS.box(26.5,.65,36.5,col('#003366'),M4(hubPt[0],yt+5.0,-hubPt[1],ry));
        // Ramp Control Tower cab atop each KATL midfield concourse center!
        gG.add(new THREE.CylinderGeometry(4.4,3.8,3.6,10),col('#ffffff'),M4(hubPt[0],yt+7.1,-hubPt[1]));
        gS.add(new THREE.CylinderGeometry(5.1,4.5,.55,10),cFascia,M4(hubPt[0],yt+9.15,-hubPt[1]));
      }
    }

    if(used>=1.4&&!isCargo){const Pc=off(Pd,used*.55);if(validOff(Pd,Pc)){
      const r=big?.42:.3,key=r+':'+h;const tp=colTmpl[key]||(colTmpl[key]=tmpl(new THREE.CylinderGeometry(r,r,h,10,1,true).translate(0,h/2,0)));
      for(let i=0;i<Pc.length;i++){const a=Pc[i],b=Pc[(i+1)%Pc.length],e=sub(b,a),L=len(e);if(L<5)continue;const d=nrm(e),nn=Math.max(1,Math.round((L-4)/(big?14:12)));
        for(let k=0;k<=nn;k++){const s=2+(L-4)*k/nn,p=[a[0]+d[0]*s,a[1]+d[1]*s];gS.addT(tp,cCol,p[0],0,-p[1])}}}}

    // Rooftop HVAC plant rooms & chiller fans
    const R=rng(Math.floor(hash(nm)*1e9)),step=big?42:h>=17?32:16;
    let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;for(const p of P){minx=Math.min(minx,p[0]);maxx=Math.max(maxx,p[0]);miny=Math.min(miny,p[1]);maxy=Math.max(maxy,p[1])}
    const fan=tmpl(new THREE.CylinderGeometry(1.1,1.1,.9,12));
    for(let x=minx+step/2;x<maxx;x+=step)for(let y=miny+step/2;y<maxy;y+=step){
      const p=[x+(R()-.5)*step*.5,y+(R()-.5)*step*.5];if(R()>.48)continue;
      const w=(big?9:6)+R()*(big?11:7),d=(big?6:4)+R()*(big?7:5),hh=2.1+R()*1.7;
      if(!inside(p,P)||edgeD(p,P)<Math.max(w,d)*.7+6)continue;
      const ry=R()<.5?0:Math.PI/2;
      gS.box(w,hh,d,cPlant,M4(p[0],yt+hh/2,-p[1],ry));
      gS.box(w+.3,.3,d+.3,cPlantTop,M4(p[0],yt+hh+.15,-p[1],ry));
      const nf=Math.floor(w/3.2);for(let f=0;f<nf;f++){const fx=-w/2+1.6+f*3.2;const c=Math.cos(ry),s=Math.sin(ry);
        gS.addT(fan,cFan,p[0]+fx*c,yt+hh+.75,-p[1]-fx*s)}}

    const meshesT=[mk(gG,mats.tglass),mk(gS,mats.solid),mk(gR,isConcourse?mats.roof:mats.roofP)].filter(Boolean);
    return{rec:t,meshes:meshesT};
  }

  const terminals=[];
  for(const t of terms){try{terminals.push(terminal(t))}catch(e){console.error('landmarks terminal',t.rec.name,e)}}

  /* ======================= ICONIC ATL DOMESTIC TERMINAL TRANSLUCENT ETFE CANOPIES ======================= */
  // Twin 265-metre translucent barrel-vault ETFE cushion canopies spanning North (y=729..761) & South (y=541..573)
  // curbside roadways along Domestic Terminal North & South (x = -1808..-1512), supported by white branching steel tree-columns!
  {
    const gEtfe=new GB(),gSt=new GB();
    const cWhite=col('#eef2f6'),cSteel=col('#cfd6dd');
    for(const [y0,y1,side] of [[728,760,1],[542,574,-1]]){
      const x0=-1808,x1=-1512,NX=24,NY=10;
      const ym=(y0+y1)/2,hw=(y1-y0)/2;
      const hCan=(fx,fy)=>16.5+6.8*Math.sin(Math.PI*fy)*(1-.06*Math.sin(fx*Math.PI*6));
      for(let ix=0;ix<NX;ix++){
        const fx0=ix/NX,fx1=(ix+1)/NX,xa=x0+(x1-x0)*fx0,xb=x0+(x1-x0)*fx1;
        for(let iy=0;iy<NY;iy++){
          const fy0=iy/NY,fy1=(iy+1)/NY,ya=y0+(y1-y0)*fy0,yb=y0+(y1-y0)*fy1;
          const h00=hCan(fx0,fy0),h10=hCan(fx1,fy0),h11=hCan(fx1,fy1),h01=hCan(fx0,fy1);
          gEtfe.quad([xa,h00,-ya],[xb,h10,-ya],[xb,h11,-yb],[xa,h01,-yb],[xa,ya],[xb,ya],[xb,yb],[xa,yb],cWhite,UP);
        }
      }
      // Curved steel arch ribs & branching V-tree columns every 29.6 m
      for(let ix=0;ix<=10;ix++){
        const fx=ix/10,x=x0+(x1-x0)*fx;
        for(let iy=0;iy<NY;iy++){
          const fy0=iy/NY,fy1=(iy+1)/NY,ya=y0+(y1-y0)*fy0,yb=y0+(y1-y0)*fy1;
          gSt.cylBeam([x,hCan(fx,fy0)-.2,-ya],[x,hCan(fx,fy1)-.2,-yb],.28,cSteel,6);
        }
        const colY=ym+side*hw*.45;
        gSt.cylBeam([x,0,-colY],[x,10.5,-colY],.45,cWhite,8);
        gSt.cylBeam([x,10.5,-colY],[x-5,hCan(fx,.5)-.3,-ym],.26,cSteel,6);
        gSt.cylBeam([x,10.5,-colY],[x+5,hCan(fx,.5)-.3,-ym],.26,cSteel,6);
        gSt.cylBeam([x,10.5,-colY],[x,hCan(fx,side>0?.85:.15)-.3,-(ym+side*hw*.7)],.26,cSteel,6);
      }
    }
    const mE=mk(gEtfe,mats.etfe,false),mS=mk(gSt,mats.metal,true);
    const atriumEntry=terminals.find(x=>/Atrium/i.test(x.rec.name));
    if(atriumEntry){if(mE)atriumEntry.meshes.push(mE);if(mS)atriumEntry.meshes.push(mS)}
  }

  /* ======================= FAA ATLANTA 121.3m (398 ft) ATC CONTROL TOWER ======================= */
  // Tallest Air Traffic Control Tower in North America (opened 2006):
  // Fluted reinforced-concrete tapered shaft rising to 96 m, stepped dark-glass TRACON & equipment collars (96–108.5 m),
  // 360° catwalk deck, huge 12-faceted outward-canted panoramic ATC control cab (109–115.4 m), and white ASDE-X radar radome at 121.3 m!
  let tower=null;
  const tw=K('tower')[0];
  if(tw){
    const c=ctx.cent(tw.p),X=c[0],Zc=-c[1];
    const gC=new GB(),gGl=new GB(),gM=new GB();
    const cConc=col('#dbd7ce'),cConcLt=col('#eae6de'),cBase=col('#c9c4b9');
    const cSilver=col('#cfd5db'),cSilverDk=col('#7b848d'),cDark=col('#1d252d'),cWhite=col('#f7f8f9'),cRed=col('#d42028');
    const at=(x,y,z,ry=0)=>M4(X+x,y,Zc+z,ry);

    // Three-storey FAA Technical Operations & Base Administration Wing at tower foot
    gC.box(42,12.5,28,cBase,at(-14,6.25,16));
    gC.box(43,.8,29,cSilver,at(-14,12.8,16));
    for(const y of [3.2,7.4,10.8])gGl.box(42.3,1.8,28.3,cDark,at(-14,y,16));

    // Massive octagonal concrete foundation pedestal & tapered 12-sided concrete shaft (0 -> 96.5 m)
    gC.add(new THREE.CylinderGeometry(8.8,10.2,4.5,12),cBase,at(0,2.25,0));
    gC.add(new THREE.CylinderGeometry(5.3,7.6,92.5,12),cConc,at(0,50.5,0));

    // 6 vertical architectural concrete pilasters / ribs & recessed dark glazing slot up the 96 m shaft
    for(let k=0;k<6;k++){
      const a=k*Math.PI/3;
      const pBot=[X+Math.sin(a)*7.75,4.5,Zc+Math.cos(a)*7.75];
      const pTop=[X+Math.sin(a)*5.45,96.5,Zc+Math.cos(a)*5.45];
      gC.beam(pBot,pTop,1.25,cConcLt);
    }
    for(const a of [Math.PI*.25,Math.PI*1.25]){
      gGl.beam([X+Math.sin(a)*7.55,14,Zc+Math.cos(a)*7.55],[X+Math.sin(a)*5.32,94,Zc+Math.cos(a)*5.32],.95,cDark);
    }
    // Mid-shaft aviation obstruction strobe collars at 45 m & 75 m
    for(const [ym,rm] of [[45,6.65],[75,5.9]]){
      gM.add(new THREE.CylinderGeometry(rm+.35,rm+.35,.75,12),cSilverDk,at(0,ym,0));
    }

    // Flared stepped sub-cab radar & electronics levels (96.5 m -> 108.6 m) — distinctive KATL wide collar!
    for(const [y0,hh,rB,rT] of [[96.5,3.6,5.6,7.4],[100.2,4.0,7.5,8.8],[104.3,4.2,8.9,9.4]]){
      gC.add(new THREE.CylinderGeometry(rT,rB,hh,16),cConcLt,at(0,y0+hh/2,0));
      gM.add(new THREE.CylinderGeometry(rT+.2,rT+.2,.38,16),cSilverDk,at(0,y0+hh,0));
      gGl.add(new THREE.CylinderGeometry(rT*.99,rB*.99,hh*.52,16,1,true),cDark,at(0,y0+hh*.52,0));
    }

    // Exterior catwalk & safety railing around base of ATC cab (y = 108.7 m)
    gM.add(new THREE.CylinderGeometry(11.6,9.8,.75,24),cSilver,at(0,108.75,0));
    gM.add(new THREE.TorusGeometry(11.45,.08,4,48).rotateX(Math.PI/2),cSilverDk,at(0,110.2,0));

    // Outward-canted 12-faceted 360° panoramic ATC glass control cab (109.1 m -> 115.6 m)
    const cy0=109.1,cy1=115.6,r0=9.2,r1=11.1,nF=12;
    const cabG=new THREE.CylinderGeometry(r1,r0,cy1-cy0,nF,1,true).toNonIndexed();cabG.computeVertexNormals();
    const cabM=new THREE.Mesh(cabG.translate(X,(cy0+cy1)/2,Zc),mats.cab);cabM.castShadow=cabM.receiveShadow=true;grp.add(cabM);meshes.push(cabM);tris+=cabG.attributes.position.count/3;
    const vp=(k,y)=>{const a=k*Math.PI*2/nF,f=(y-cy0)/(cy1-cy0),r=r0+(r1-r0)*f+.07;return[X+Math.sin(a)*r,y,Zc+Math.cos(a)*r]};
    for(let k=0;k<nF;k++){gM.beam(vp(k,cy0),vp(k,cy1),.26,cSilverDk);for(const y of [cy0+.15,cy1-.15])gM.beam(vp(k,y),vp(k+1,y),.2,cSilverDk)}

    // Overhanging roof disc, pedestal & white spherical ASDE-X surface-movement radar dome reaching 121.3 m (398 ft)
    gM.add(new THREE.CylinderGeometry(12.5,11.1,1.15,32),cSilver,at(0,116.15,0));
    gC.add(new THREE.CylinderGeometry(3.2,3.8,2.2,16),cConcLt,at(0,117.8,0));
    gC.add(new THREE.SphereGeometry(2.35,20,14),cWhite,at(0,119.95,0)); // Iconic white ASDE-X radome crown!
    for(const [ax,az,hh] of [[-4.2,3.2,4.6],[4.2,-3.2,4.6],[-3.6,-3.8,3.8],[3.8,3.5,3.8]]){
      gM.add(new THREE.CylinderGeometry(.08,.12,hh,6),cSilver,at(ax,116.7+hh/2,az));
      gM.add(new THREE.SphereGeometry(.2,8,6),cRed,at(ax,116.7+hh,az));
    }

    const m1=mk(gC,mats.concrete),m2=mk(gGl,mats.win),m3=mk(gM,mats.metal);
    ctx.light('r',c,121.8);ctx.light('r',c,116.8);ctx.light('r',c,75.5);
    tower={c,meshes:[m1,m2,cabM,m3].filter(Boolean),height:121.3};
  }

  /* ======================= 5TH RUNWAY (10/28) & TAXIWAY V OVERPASS PORTALS OVER I-285 ======================= */
  // Models the massive concrete bridge portals, headwalls, wingwalls & dark tunnel mouths where 10-lane I-285 passes
  // directly underneath Runway 10/28 ("The Fifth Runway") and its parallel taxiway!
  {
    const upass=K('upass');
    if(upass.length){
      const gBr=new GB(),gDark=new GB();
      const cConc=col('#c9c5bc'),cBeam=col('#dedbd3'),cNavy=col('#003366'),cGold=col('#d4a017'),cMouth=col('#101318');
      for(const u of upass){
        for(const [endIdx,nextIdx] of [[0,1],[u.p.length-1,u.p.length-2]]){
          const a=u.p[endIdx],b=u.p[nextIdx],into=nrm(sub(b,a));
          const yaw=ang(into),W=Math.max(22,(u.ln||5)*3.9+4);
          // Concrete bridge deck headwall + dark recessed tunnel mouth + sloped retaining wingwalls
          gDark.box(W,5.4,2.2,cMouth,M4(a[0]+into[0]*1.1,2.5,-(a[1]+into[1]*1.1),yaw));
          gBr.box(W+6,2.4,3.4,cBeam,M4(a[0],6.2,-a[1],yaw));
          gBr.box(W+6.4,.55,3.6,cNavy,M4(a[0],7.45,-a[1],yaw));
          gBr.box(W+6.5,.22,3.65,cGold,M4(a[0],7.1,-a[1],yaw));
          const lf=[-into[1],into[0]];
          for(const s of [-1,1]){
            const wx=a[0]+lf[0]*s*(W/2+1.8)-into[0]*6,wy=a[1]+lf[1]*s*(W/2+1.8)-into[1]*6;
            gBr.box(2.2,6.4,15,cConc,M4(wx,3.2,-wy,yaw));
          }
          ctx.light('y',[a[0]-into[0]*1.5,a[1]-into[1]*1.5],5.1);
        }
      }
      const mB1=mk(gBr,mats.concrete,true),mB2=mk(gDark,mats.solid,false);
      // Expose the 5th Runway I-285 Overpass as a clickable landmark!
      if(mB1)tower&&(tower.i285Bridge={c:[-320,-1617],meshes:[mB1,mB2].filter(Boolean)});
    }
  }

  /* ======================= DELTA TECHOPS, FLIGHT MUSEUM & MAINTENANCE HANGARS ======================= */
  const gH=new GB(),gD=new GB();
  const taxi=ctx.taxiPts||[];
  const nearTaxi=p=>{let b=null,bd=1e9;for(const q of taxi){const d=(q[0]-p[0])**2+(q[1]-p[1])**2;if(d<bd){bd=d;b=q}}return b};
  const HW=['#e4e7ea','#dfe3e6','#d8dee3','#eaeae7'].map(col),HR=['#9aa3ab','#adb5bc','#8a949d','#bfc5ca'].map(col);
  const cTrim=col('#56606a'),cDeltaNavy=col('#003366'),cDeltaRed=col('#c8102e'),cSwBlue=col('#304cb2'),cRoofFlat=col('#aeb4b8'),cPar=col('#c8cdd1'),cTruss=col('#eef1f4');
  const uvM=(s,y)=>[s,y];
  function doorAt(a,b,o,y1,wDoor,hdrCol=cDeltaNavy){
    const e=sub(b,a),L=len(e),d=nrm(e),s0=(L-wDoor)/2,n=[d[1],-d[0]];
    const leaves=Math.max(2,Math.round(wDoor/6));
    const p0=[a[0]+d[0]*s0+n[0]*.45,a[1]+d[1]*s0+n[1]*.45],p1=[p0[0]+d[0]*wDoor,p0[1]+d[1]*wDoor];
    gD.quad(W3(p0,0),W3(p1,0),W3(p1,y1),W3(p0,y1),[0,0],[leaves,0],[leaves,1],[0,1],col('#ffffff'),o);
    const hb=[a[0]+d[0]*(s0-1),a[1]+d[1]*(s0-1)],he=[a[0]+d[0]*(s0+wDoor+1),a[1]+d[1]*(s0+wDoor+1)];
    const ho=q=>[q[0]+n[0]*.9,q[1]+n[1]*.9];
    gH.quad(W3(ho(hb),y1),W3(ho(he),y1),W3(ho(he),y1+2.1),W3(ho(hb),y1+2.1),flatUV(),flatUV(),flatUV(),flatUV(),hdrCol,o);
    gH.quad(W3(ho(hb),y1+2.1),W3(ho(he),y1+2.1),W3(ho(he),y1+2.6),W3(ho(hb),y1+2.6),flatUV(),flatUV(),flatUV(),flatUV(),cDeltaRed,o);
    gH.quad(W3(hb,y1),W3(he,y1),W3(ho(he),y1),W3(ho(hb),y1),flatUV(),flatUV(),flatUV(),flatUV(),hdrCol,DN);
    gH.quad(W3(hb,y1+2.6),W3(he,y1+2.6),W3(ho(he),y1+2.6),W3(ho(hb),y1+2.6),flatUV(),flatUV(),flatUV(),flatUV(),cDeltaRed,UP);
    for(const s of [s0-.6,s0+wDoor+.6]){const q=[a[0]+d[0]*s,a[1]+d[1]*s];gH.box(1.0,y1,1.5,cTrim,M4(q[0],y1/2,-q[1],ang(d)))}
    const t0=[p0[0]+n[0]*.3,p0[1]+n[1]*.3],t1=[p1[0]+n[0]*.3,p1[1]+n[1]*.3];
    gH.quad(W3(t0,.06),W3(t1,.06),W3([t1[0]+n[0]*.6,t1[1]+n[1]*.6],.06),W3([t0[0]+n[0]*.6,t0[1]+n[1]*.6],.06),flatUV(),flatUV(),flatUV(),flatUV(),cTrim,UP)}
  function strip(a,b,y0,y1,inset,proud){
    const e=sub(b,a),L=len(e);if(L<inset*2+3)return;const d=nrm(e),n=[d[1],-d[0]],o=ON(n);
    const p0=[a[0]+d[0]*inset+n[0]*proud,a[1]+d[1]*inset+n[1]*proud],p1=[b[0]-d[0]*inset+n[0]*proud,b[1]-d[1]*inset+n[1]*proud];
    gW.quad(W3(p0,y0),W3(p1,y0),W3(p1,y1),W3(p0,y1),[0,0],[1,0],[1,1],[0,1],col('#ffffff'),o)}

  const hangars=[];
  for(const hg of K('hangar')){try{
    const P=clean(hg.p);if(P.length<3)continue;const h=hg.h||24,key=P[0][0]+':'+P[0][1];
    const hdrC=/Southwest/i.test(hg.name||'')?cSwBlue:cDeltaNavy;
    const cw=HW[Math.floor(hash(key)*HW.length)],cr=HR[Math.floor(hash(key+'r')*HR.length)];
    const c=ctx.cent([...P,P[0]]),tp=nearTaxi(c);
    const ob=obbOf(P),Lr=ob.L,Wr=ob.W,ratio=Math.abs(sArea(P))/(Lr*Wr),pt=ob.pt;
    const gHi=new GB(),gDi=new GB();
    // Temporarily swap gH/gD or build into shared & register named hangars!
    if(ratio>.78&&Wr>=16&&Lr>=20){
      const He=h*.8,rise=h-He,ov=1.0;
      const A=pt(ob.u0,ob.v0),B=pt(ob.u1,ob.v0),C=pt(ob.u1,ob.v1),D=pt(ob.u0,ob.v1);
      const R4=[A,B,C,D],Pq=sArea(R4)>0?R4:[A,D,C,B];
      ring(gH,Pq,Pq,Pq,0,He,cw,uvM);
      ring(gH,Pq,off(Pq,.08),off(Pq,.08),0,1.3,cTrim,flatUV);
      const N=12,prof=[],mid=(ob.v0+ob.v1)/2,half=Wr/2+ov;
      const rad=(half*half+rise*rise)/(2*Math.max(.5,rise));
      for(let k=0;k<=N;k++){const v=mid-half+2*half*k/N,x=v-mid;
        const y=He-.3+Math.sqrt(Math.max(0,rad*rad-x*x))-(rad-rise);prof.push([v,y])}
      let acc=0;
      for(let k=0;k<N;k++){const [va,ya]=prof[k],[vb,yb]=prof[k+1],sl=Math.hypot(vb-va,yb-ya);
        const a0=W3(pt(ob.u0-ov,va),ya),a1=W3(pt(ob.u1+ov,va),ya),b1=W3(pt(ob.u1+ov,vb),yb),b0=W3(pt(ob.u0-ov,vb),yb);
        const nx=-(yb-ya),ny=vb-va;const nW=ON(pt(0,nx/sl)).map((q,i)=>i===1?ny/sl:q);
        gH.quad(a0,a1,b1,b0,[0,acc],[Lr,acc],[Lr,acc+sl],[0,acc+sl],cr,nW);acc+=sl}
      for(const [uu,s] of [[ob.u0,-1],[ob.u1,1]]){const o=ON(ob.U.map(q=>q*s)),ctr=W3(pt(uu,mid),He);
        for(let k=0;k<N;k++){let [va,ya]=prof[k],[vb,yb]=prof[k+1];va=Math.max(ob.v0,Math.min(ob.v1,va));vb=Math.max(ob.v0,Math.min(ob.v1,vb));if(vb-va<1e-3)continue;
          gH.tri(ctr,W3(pt(uu,Math.max(ob.v0,va)),Math.max(He,ya)),W3(pt(uu,Math.min(ob.v1,vb)),Math.max(He,yb)),[0,0],[1,0],[1,1],cw,o)}
        strip(pt(uu,s<0?ob.v1:ob.v0),pt(uu,s<0?ob.v0:ob.v1),He-3.6,He-1.5,3,.08)}
      if(Lr>85){
        for(const f of [.26,.74]){
          const u=ob.u0+Lr*f,pA=pt(u,ob.v0+2),pB=pt(u,ob.v1-2),pm=[(pA[0]+pB[0])/2,(pA[1]+pB[1])/2];
          gH.box(2.4,3.8,Wr-4,cTruss,M4(pm[0],h+1.6,-pm[1],ang(sub(pB,pA))));
          gH.box(2.6,.5,Wr-3.6,hdrC,M4(pm[0],h+3.6,-pm[1],ang(sub(pB,pA))));
        }
      }
      const doorV=tp?((tp[0]-c[0])*ob.V[0]+(tp[1]-c[1])*ob.V[1]>0?ob.v1:ob.v0):ob.v0;
      const a=doorV===ob.v1?pt(ob.u1,ob.v1):pt(ob.u0,ob.v0),b=doorV===ob.v1?pt(ob.u0,ob.v1):pt(ob.u1,ob.v0);
      const dd=nrm(sub(b,a)),o=ON([dd[1],-dd[0]]),yD=Math.min(He-2.2,Math.max(12,He*.84));
      if(Lr>95){const half2=(Lr-6)/2;doorAt(a,[a[0]+dd[0]*half2,a[1]+dd[1]*half2],o,yD,half2*.88,hdrC);
        doorAt([a[0]+dd[0]*(half2+6),a[1]+dd[1]*(half2+6)],b,o,yD,half2*.88,hdrC)}
      else doorAt(a,b,o,yD,Lr*.86,hdrC);
      const ba=doorV===ob.v1?pt(ob.u0,ob.v0):pt(ob.u1,ob.v1),bb=doorV===ob.v1?pt(ob.u1,ob.v0):pt(ob.u0,ob.v1);
      strip(ba,bb,He-3.6,He-1.5,3,.08);
    }else{
      ring(gH,P,P,P,0,h+1.2,cw,uvM);
      const Pin=off(P,-.35);
      if(validOff(P,Pin)||sArea(Pin)>0){ring(gH,P,Pin,Pin,h,h+1.2,cPar,flatUV,true);hring(gH,P,Pin,h+1.2,cPar,UP)}
      cap(gH,Pin.length?Pin:P,h,cRoofFlat,UP,()=>[.016,1.56]);
      ring(gH,P,off(P,.08),off(P,.08),0,1.2,cTrim,flatUV);
      if(Lr>110){
        const pm=pt((ob.u0+ob.u1)/2,(ob.v0+ob.v1)/2);
        gH.box(4.2,4.6,Lr*.82,cTruss,M4(pm[0],h+2.3,-pm[1],ang(ob.U)));
        gH.box(4.5,.6,Lr*.82,hdrC,M4(pm[0],h+4.7,-pm[1],ang(ob.U)));
      }
      let best=-1,bs=-1e9;
      for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=len(sub(b,a));if(L>=16)strip(a,b,h-3.6,h-1.6,2.5,.08);
        if(L>=22&&tp){const d=nrm(sub(b,a)),n=[d[1],-d[0]],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],to=nrm(sub(tp,m));const sc=(n[0]*to[0]+n[1]*to[1])*2+L/60;if(sc>bs){bs=sc;best=i}}}
      if(best>=0){const a=P[best],b=P[(best+1)%P.length],L=len(sub(b,a)),d=nrm(sub(b,a));
        doorAt(a,b,ON([d[1],-d[0]]),Math.min(h*.76,22),Math.min(L*.82,120),hdrC)}
    }
    if(hg.name&&!/^Aircraft Maintenance/.test(hg.name))hangars.push({rec:hg,c});
    }catch(e){console.error('landmarks hangar',e)}}

  /* ======================= 199 GLAZED PASSENGER JET BRIDGES ======================= */
  const gB=new GB();
  const cBr=col('#d9dde0'),cBr2=col('#c3c9ce'),cDk=col('#32383e'),cTyre=col('#181a1c'),cLeg=col('#949ca3'),cBell=col('#23272b'),cRot=col('#cfd4d8'),cYel=col('#efb40f');
  const brs=K('bridge').map(b=>b.p.filter((q,i,a)=>!i||len(sub(q,a[i-1]))>.3)).filter(p=>p.length>=2);
  const vkey=p=>Math.round(p[0]*.5)+','+Math.round(p[1]*.5);
  const vcount=new Map();for(const p of brs)for(const q of p){const k=vkey(q);vcount.set(k,(vcount.get(k)||0)+1)}
  const termD=p=>{let m=1e9;for(const t of terms){if(inside(p,t.P))return 0;m=Math.min(m,edgeD(p,t.P))}return m};
  const rotDone=new Set(),FL=4.8;
  const Mseg=(a,b)=>new THREE.Matrix4().makeRotationY(ang(sub(b,a))).setPosition(a[0],0,-a[1]);
  const put=(gb,geo,k,m,x,y,z,ry=0)=>gb.add(geo,k,new THREE.Matrix4().multiplyMatrices(m,M4(x,y,z,ry)));
  const winStrip=(m,L,z0,w,yb)=>{for(const s of [-1,1])gW.add(new THREE.BoxGeometry(.05,1.25,Math.max(.5,L)).translate(s*(w/2+.02),yb+1.6,z0-L/2),col('#ffffff'),m)};

  for(let p of brs){try{
    const sc=q=>termD(q)-(vcount.get(vkey(q))>1?1000:0);
    if(sc(p[p.length-1])<sc(p[0]))p=p.slice().reverse();
    const n=p.length;
    for(let i=0;i<n-2;i++){const a=p[i],b=p[i+1],L=len(sub(b,a));if(L<.5)continue;const m=Mseg(a,b);
      put(gB,new THREE.BoxGeometry(2.9,3.1,L+.4),cBr,m,0,FL+1.55,-L/2);
      put(gB,new THREE.BoxGeometry(3.08,.25,L+.4),cBr2,m,0,FL+3.15,-L/2);
      winStrip(m,L-1,-.5,2.9,FL);
      const st=i===0&&termD(a)<3?7:3;for(let s=st;s<L-2;s+=14){put(gB,new THREE.BoxGeometry(.5,FL,.5),cLeg,m,0,FL/2,-s);put(gB,new THREE.BoxGeometry(3,.45,.6),cLeg,m,0,FL-.2,-s)}
      if(i>0)put(gB,new THREE.CylinderGeometry(1.75,1.75,3.2,12),cBr,m,0,FL+1.6,0)}
    const a=p[n-2],b=p[n-1],L=len(sub(b,a));if(L<3)continue;const m=Mseg(a,b);
    if(!rotDone.has(vkey(a))){rotDone.add(vkey(a));
      put(gB,new THREE.CylinderGeometry(2.65,2.65,3.7,16),cRot,m,0,FL+1.75,0);
      put(gB,new THREE.CylinderGeometry(2.8,2.8,.3,16),cBr2,m,0,FL+3.65,0);
      put(gB,new THREE.CylinderGeometry(.55,.7,FL-.1,10),cLeg,m,0,(FL-.1)/2,0);
      put(gB,new THREE.CylinderGeometry(1.1,1.1,.2,10),cLeg,m,0,.1,0)}
    const s0=1.9,cabL=2.6,s1=L-cabL,T=s1-s0;
    const ns=T>22?3:T>9?2:1,sl=Math.max(1.5,T/ns);
    for(let k=0;k<ns;k++){const w=2.75+.22*k,hh=2.8+.16*k,yb=FL-.08*k,z0=-(s0+sl*k-(k?.5:0)),Ls=sl+(k?.5:0)+(k===ns-1?.3:0);
      put(gB,new THREE.BoxGeometry(w,hh,Ls),k%2?cBr2:cBr,m,0,yb+hh/2,z0-Ls/2);
      put(gB,new THREE.BoxGeometry(w+.12,.18,.35),cBr2,m,0,yb+hh+.02,z0-Ls+.2);
      winStrip(m,Ls-.8,z0-.4,w,yb)}
    const sw=(hash(a[0]+':'+a[1]+':'+b[0])-.5)*.45,yb=FL-.08*(ns-1);
    const cm=new THREE.Matrix4().multiplyMatrices(m,M4(0,0,-s1-cabL/2+.2,sw));
    put(gB,new THREE.BoxGeometry(3.7,3.3,cabL),cBr,cm,0,yb+1.65,0);
    put(gB,new THREE.BoxGeometry(3.9,.2,cabL+.2),cBr2,cm,0,yb+3.35,0);
    put(gB,new THREE.BoxGeometry(1.3,.65,1.1),cBr2,cm,.7,yb+3.75,.2);
    put(gB,new THREE.BoxGeometry(3.4,3.0,.75),cBell,cm,0,yb+1.55,-cabL/2-.32);
    put(gB,new THREE.BoxGeometry(3.6,.6,.9),cDk,cm,0,yb-.2,-cabL/2+.2);
    for(const s of [-1,1])gW.add(new THREE.BoxGeometry(.05,1.25,cabL-.6).translate(s*1.88,yb+1.75,0),col('#ffffff'),cm);
    const zc=-(s1-2.5),lift=yb-1.2;
    for(const s of [-1,1]){put(gB,new THREE.BoxGeometry(.32,lift,.32),cLeg,m,s*.95,1.1+lift/2,zc);
      put(gB,new THREE.CylinderGeometry(.13,.13,lift*.8,6),cDk,m,s*.95,1.1+lift*.45,zc+.35)}
    put(gB,new THREE.BoxGeometry(2.8,.5,.7),cLeg,m,0,1.0,zc);
    put(gB,new THREE.BoxGeometry(.95,.55,1.9),cYel,m,0,.75,zc);
    put(gB,new THREE.BoxGeometry(2.2,.45,.45),cLeg,m,0,yb-.3,zc);
    const wh=new THREE.CylinderGeometry(.5,.5,.38,12).rotateZ(Math.PI/2);
    for(const s of [-1,1])for(const dz of [-.6,.6])put(gB,wh,cTyre,m,s*.65,.5,zc+dz);
  }catch(e){console.error('landmarks bridge',e)}}

  const mH=mk(gH,mats.hangar);mk(gD,mats.door);mk(gB,mats.bridge);mk(gW,mats.win,false);
  return{terminals,tower,hangars,hangarMesh:mH};
}
