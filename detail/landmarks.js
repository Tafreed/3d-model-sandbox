// landmarks detail module for London Heathrow Airport (EGLL / LHR):
// - Terminal 5A (single-span curved wave roof + external steel V-strut frames) & T5B / T5C satellites
// - Terminal 2A ("The Queen's Terminal" undulating multi-wave sawtooth skylight roof) & T2B satellite
// - Terminal 3 & Pier 6, Terminal 4, Windsor VIP Suite, World Cargo Centre (truck loading docks)
// - Iconic 87-metre NATS Air Traffic Control Tower (triangular yellow outrigger collars, guy cables, external glass lift, stacked drums & panoramic cab)
// - Eastern & Western wide-body engineering hangars (external roof trusses, tail doors, multi-leaf doors)
// - 194 glazed & corrugated passenger boarding bridges (jetways)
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

  /* ---------- Heathrow terminal curtain-wall & metallic wave-roof textures ---------- */
  const glassTex=lit=>ctex(256,256,(x,W,H)=>{const r=rng(lit?8101:8100);
    for(let i=0;i<8;i++){const x0=i*W/8;
      if(lit){const on=r()<.86;const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,on?'#fff1d0':'#2f2920');g.addColorStop(1,on?'#f4cc88':'#19140e');x.fillStyle=g}
      else{const g=x.createLinearGradient(0,0,0,H);const t=r()*12;g.addColorStop(0,`rgb(${144+t},${174+t},${190+t})`);g.addColorStop(.5,`rgb(${86+t},${118+t},${136+t})`);g.addColorStop(1,`rgb(${64+t},${92+t},${108+t})`);x.fillStyle=g}
      x.fillRect(x0,0,W/8+1,H)}
    if(!lit){x.globalAlpha=.2;x.fillStyle='#fff';x.beginPath();x.moveTo(W*.08,0);x.lineTo(W*.44,0);x.lineTo(W*.14,H);x.lineTo(0,H);x.fill();x.globalAlpha=1}
    x.fillStyle=lit?'#050608':'#bfc6cb';for(let i=0;i<=4;i++)x.fillRect(i*W/4-2,0,4,H);
    x.fillStyle=lit?'#050608':'#9fa7ad';for(let i=0;i<8;i++)x.fillRect(i*W/8-1,0,2,H);
    x.fillStyle=lit?'#050608':'#c8cfd4';x.fillRect(0,H*.28-2,W,3);x.fillRect(0,0,W,4);x.fillRect(0,H-4,W,4)},[1,1]);
  const glassW=glassTex(false),glassL=glassTex(true);

  // Heathrow T5 / T2 standing-seam aluminium roof with continuous linear skylight bays
  const waveRoofTex=lit=>ctex(512,512,(x,W,H)=>{const r=rng(lit?8201:8200);
    x.fillStyle=lit?'#000':'#d8dde1';x.fillRect(0,0,W,H);
    if(!lit){
      for(let i=0;i<W;i+=8){x.fillStyle=i%16?'rgba(255,255,255,.28)':'rgba(105,115,124,.24)';x.fillRect(i,0,2,H)}
      for(let j=0;j<H;j+=64){x.fillStyle='rgba(85,95,104,.28)';x.fillRect(0,j,W,2.5)}
      grain(x,W,H,r,9000,['#fff','#9aa2a8'],.07,1.6);
    }
    // Two skylight strips per 36 m module
    for(const sx of [W*.22,W*.72]){
      x.fillStyle=lit?'#ffe1ad':'#547182';x.fillRect(sx,16,W*.07,H-32);
      if(!lit){x.fillStyle='rgba(255,255,255,.36)';x.fillRect(sx,16,W*.02,H-32);
        x.strokeStyle='#aeb6bc';x.lineWidth=2;x.strokeRect(sx,16,W*.07,H-32);
        for(let j=32;j<H-16;j+=24){x.fillStyle='#b8c0c6';x.fillRect(sx,j,W*.07,2)}}
    }},[36,36]);
  const roofPlain=lit=>ctex(512,512,(x,W,H)=>{const r=rng(lit?8211:8210);x.fillStyle=lit?'#000':'#cfd4d7';x.fillRect(0,0,W,H);
    if(!lit){for(let i=0;i<W;i+=W/64){x.fillStyle='rgba(105,113,120,.26)';x.fillRect(i,0,1.5,H)}grain(x,W,H,r,8000,['#fff','#8a9298'],.08,1.6);
      x.fillStyle='rgba(88,94,100,.24)';x.fillRect(0,H/2,W,2);x.fillRect(0,0,W,2)}
    x.fillStyle=lit?'#ffdcae':'#556e7c';x.fillRect(W*.46,0,W*.08,H);
    if(!lit){x.fillStyle='rgba(255,255,255,.32)';x.fillRect(W*.46,0,W*.02,H);x.fillStyle='#b4bcc0';for(let j=0;j<H;j+=H/16)x.fillRect(W*.46,j,W*.08,2)}},[44,44]);
  const roofW=waveRoofTex(false),roofL=waveRoofTex(true),roofPW=roofPlain(false),roofPL=roofPlain(true);

  const doorTex=ctex(256,256,(x,W,H)=>{const r=rng(8300);x.fillStyle='#d4d8dc';x.fillRect(0,0,W,H);
    for(let j=0;j<H;j+=6){x.fillStyle=j%12?'rgba(255,255,255,.35)':'rgba(105,114,122,.26)';x.fillRect(0,j,W,3)}
    grain(x,W,H,r,3000,['#899197','#fff'],.08,1.5);
    x.fillStyle='#6c747a';x.fillRect(0,0,5,H);x.fillRect(W-3,0,3,H);
    x.fillStyle='#1f3e6e';x.fillRect(0,H*.12,W,10); // British navy stripe across hangar door leaves
    x.fillStyle='#969ea4';x.fillRect(0,H*.48,W,5);x.fillStyle='#565e64';x.fillRect(0,H-10,W,10);
    x.fillStyle='rgba(48,58,68,.65)';x.fillRect(W*.18,H*.28,W*.64,H*.14)},[1,1]); // upper translucent glazing band
  doorTex.repeat.set(1,1);

  const mats={
    tglass:new THREE.MeshStandardMaterial({map:glassW,emissiveMap:glassL,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,metalness:.52,roughness:.15}),
    solid:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.55,metalness:.18}),
    roof:new THREE.MeshStandardMaterial({map:roofW,emissiveMap:roofL,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:.38,metalness:.38}),
    roofP:new THREE.MeshStandardMaterial({map:roofPW,emissiveMap:roofPL,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:.42,metalness:.35}),
    concrete:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.84,metalness:.04}),
    cab:new THREE.MeshStandardMaterial({color:0x325866,roughness:.06,metalness:.78,emissive:0x9bd7dc,emissiveIntensity:0}),
    metal:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.35,metalness:.68}),
    hangar:new THREE.MeshStandardMaterial({color:0xffffff,map:ctx.CORR,vertexColors:true,metalness:.28,roughness:.48}),
    door:new THREE.MeshStandardMaterial({color:0xffffff,map:doorTex,metalness:.35,roughness:.48}),
    win:new THREE.MeshStandardMaterial({color:0x324654,roughness:.1,metalness:.68,emissive:0xffe0a8,emissiveIntensity:0}),
    bridge:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness:.42,roughness:.34}),
  };
  ctx.onNight(v=>{
    mats.tglass.emissiveIntensity=v?.98:0;
    mats.roof.emissiveIntensity=v?.42:0;
    mats.roofP.emissiveIntensity=v?.38:0;
    mats.win.emissiveIntensity=v?.78:0;
    mats.cab.emissiveIntensity=v?.45:0;
  });

  const terms=K('term').map(t=>({rec:t,P:clean(t.p)})).filter(t=>t.P.length>=3);
  const gW=new GB();

  /* ======================= HEATHROW TERMINALS ======================= */
  const colTmpl={};
  function buildWaveRoof(gR,gS,ob,yEdge,yPeak,overU,overV,waves,cTop,cFascia,cSoffit,sawtooth){
    const NU=waves>1?waves*12:24,NV=waves>1?16:22;
    const uA=ob.u0-overU,uB=ob.u1+overU,vA=ob.v0-overV,vB=ob.v1+overV;
    const hAt=(fu,fv)=>{
      if(waves>1){
        // T2A "Queen's Terminal": 4 undulating waves along length u + gentle transverse arch across v
        const arch=Math.sin(Math.PI*fv)*2.4;
        const wv=Math.sin(fu*waves*Math.PI*2 - Math.PI*.3)*.5+.5;
        return yEdge + arch + wv*(yPeak-yEdge-2.4);
      }
      // T5A: single grand structural wave arching across transverse width v (east-west), subtle crown along u
      const across=Math.sin(Math.PI*fv);
      const along=1-.08*(2*fu-1)**2;
      return yEdge + (yPeak-yEdge)*(across**.82)*along;
    };
    const thick=2.1;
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
    // Fascia edges all around the wave roof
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
    // T2A north-facing sawtooth clerestory light ribbons at wave crests
    if(sawtooth){
      for(let w=0;w<waves;w++){
        const fu=(w+.32)/waves,u=uA+(uB-uA)*fu,y=hAt(fu,.5);
        const a=ob.pt(u,vA+6),b=ob.pt(u,vB-6);
        gW.quad(W3(a,y-.4),W3(b,y-.4),W3(b,y+1.8),W3(a,y+1.8),[0,0],[1,0],[1,1],[0,1],col('#ffffff'),ON(ob.U));
      }
    }
    return hAt;
  }

  function terminal({rec:t,P}){
    const nm=t.name||'',isT5A=nm==='Terminal 5A',isT2A=nm==='Terminal 2A',isT4=nm==='Terminal 4',isCargo=/Cargo/i.test(nm);
    const h=t.h||18,big=h>=28,fl=Math.max(2,Math.round(h/5.5)),fh=h/fl,gf=Math.min(4.8,fh*.85);
    const gG=new GB(),gS=new GB(),gR=new GB();

    const cGlass=isT4?col('#d8cfc0'):col('#ffffff');
    const cGround=isCargo?col('#6d747a'):col('#6e7b84');
    const cBand=isT4?col('#ded5c3'):isCargo?col('#9aa1a7'):col('#c9d0d5');
    const cFin=isT4?col('#e5ddcd'):col('#dce1e5');
    const cPlinth=col('#94918a');
    const cFascia=isT5A||isT2A?col('#eceff1'):isT4?col('#e6dfd0'):col('#dfe3e6');
    const cSoffit=col('#bdc3c7');
    const cCol=col('#e8ebed'),cSteel=col('#485058'),cSteelLt=col('#adb5bc');
    const cPlant=col('#a4aaae'),cPlantTop=col('#878e93'),cFan=col('#565d62'),cCanopy=col('#d5dade');

    const ob=obbOf(P);
    const uvG=(s,y)=>[s/6,y/fh];
    const Z=off(P,0);

    if(isT5A||isT2A){
      // Curved wave-roof flagship terminals: walls follow the wave soffit height!
      const yEave=isT5A?28.5:29.5,yCrest=isT5A?41.2:40.2;
      const waves=isT2A?4:1;
      const hFn=buildWaveRoof(gR,gS,ob,yEave,yCrest,isT5A?9:7,isT5A?11:8,waves,col('#ffffff'),cFascia,cSoffit,isT2A);
      const wallTop=p=>{
        const fu=Math.max(0,Math.min(1,((p[0]*ob.U[0]+p[1]*ob.U[1])-ob.u0)/(ob.L||1)));
        const fv=Math.max(0,Math.min(1,((p[0]*ob.V[0]+p[1]*ob.V[1])-ob.v0)/(ob.W||1)));
        return hFn(fu,fv)-1.9;
      };
      ring(gG,P,Z,Z,0,gf,cGround,uvG);
      ringFn(gG,P,()=>gf,wallTop,cGlass,uvG);

      // Floor slabs / spandrel bands up to eave height
      const Qb=off(P,.35);
      if(validOff(P,Qb))for(let y=fh;y<yEave-2;y+=fh){ring(gS,P,Qb,Qb,y-.45,y+.28,cBand,flatUV);hring(gS,Z,Qb,y+.28,cBand,UP)}

      // T5A signature Richard Rogers exposed steel V-strut exoskeletal frames along both long facades!
      if(isT5A){
        const nBays=11,step=ob.L/nBays;
        for(const [vSide,sign] of [[ob.v0,-1],[ob.v1,1]]){
          for(let b=0;b<=nBays;b++){
            const u=ob.u0+b*step;
            const base=ob.pt(u,vSide+sign*4.8);
            const eave=ob.pt(u,vSide+sign*1.2);
            const roofTip=ob.pt(u,vSide-sign*6.0);
            // Concrete pier plinth
            gS.box(1.9,2.2,1.9,cPlinth,M4(base[0],1.1,-base[1],ang(ob.U)));
            // Twin V-legs splayed along u from base plinth up to the roof eave node
            const uL=Math.max(ob.u0,u-step*.36),uR=Math.min(ob.u1,u+step*.36);
            const topL=ob.pt(uL,vSide+sign*.9),topR=ob.pt(uR,vSide+sign*.9);
            gS.beam(W3(base,2.0),W3(topL,yEave-1.8),.72,cSteel);
            gS.beam(W3(base,2.0),W3(topR,yEave-1.8),.72,cSteel);
            // Inclined tie strut back into upper facade & roof rafter arm
            gS.beam(W3(base,2.0),W3(eave,yEave-7.5),.52,cSteelLt);
            gS.beam(W3(topL,yEave-1.8),W3(roofTip,yEave+2.2),.58,cSteel);
          }
        }
        // Glazed landside vertical lift/stair towers + elevated departure roadway deck on western (landside) face
        const vLand=ob.V[0]<0?ob.v1:ob.v0,sLand=vLand===ob.v1?1:-1;
        const dA=ob.pt(ob.u0+10,vLand+sLand*9),dB=ob.pt(ob.u1-10,vLand+sLand*9);
        const dC=ob.pt(ob.u1-10,vLand+sLand*19),dD=ob.pt(ob.u0+10,vLand+sLand*19);
        gS.quad(W3(dA,13.5),W3(dB,13.5),W3(dC,13.5),W3(dD,13.5),flatUV(),flatUV(),flatUV(),flatUV(),cBand,UP);
        for(let k=0;k<6;k++){
          const u=ob.u0+ob.L*(.1+k*.16),tw=ob.pt(u,vLand+sLand*6.2);
          gG.box(5.4,yEave-2,5.4,cGlass,M4(tw[0],(yEave-2)/2,-tw[1],ang(ob.U)));
          gS.box(5.8,.7,5.8,cSteel,M4(tw[0],yEave-1.7,-tw[1],ang(ob.U)));
        }
      } else {
        // T2A vertical solar brise-soleil fins + cantilevered landside departure canopy
        for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],e=sub(b,a),L=len(e);if(L<6)continue;
          const d=nrm(e),n=[d[1],-d[0]],o=ON(n);
          for(let s=2;s<L-1.5;s+=3.2){const p=[a[0]+d[0]*s,a[1]+d[1]*s],pOut=[p[0]+n[0]*.65,p[1]+n[1]*.65];
            gS.quad(W3(p,gf+.5),W3(pOut,gf+.5),W3(pOut,yEave-2.2),W3(p,yEave-2.2),flatUV(),flatUV(),flatUV(),flatUV(),cFin,o)}}
      }
      const meshesWave=[mk(gG,mats.tglass),mk(gS,mats.solid),mk(gR,mats.roof)].filter(Boolean);
      return{rec:t,meshes:meshesWave};
    }

    // Standard / Satellite / Pier / Cargo terminals (T5B, T5C, T2B, T3, T3 Pier 6, T4, Cargo, Windsor Suite)
    if(isCargo){
      // High-bay cargo warehouse + recessed truck loading dock doors along landside wall
      ring(gS,P,Z,Z,0,h,col('#cfd4d8'),flatUV);
      ring(gS,P,Z,Z,h-3.6,h-1.2,col('#294b7a'),flatUV); // cargo blue fascia band
      // Clerestory glazing + roller shutter doors every 9 m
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
        for(let s=1.5;s<L-1;s+=3){const p=[a[0]+d[0]*s,a[1]+d[1]*s];
          const l0=[p[0]-d[0]*.07,p[1]-d[1]*.07],r0=[p[0]+d[0]*.07,p[1]+d[1]*.07],l1=[l0[0]+n[0]*.48,l0[1]+n[1]*.48],r1=[r0[0]+n[0]*.48,r0[1]+n[1]*.48];
          const y0=gf+.5,y1=h-.1,z=[.016,1.56];
          gS.quad(W3(l1,y0),W3(r1,y0),W3(r1,y1),W3(l1,y1),z,z,z,z,cFin,o);
          gS.quad(W3(l0,y0),W3(l1,y0),W3(l1,y1),W3(l0,y1),z,z,z,z,cFin,side1);
          gS.quad(W3(r1,y0),W3(r0,y0),W3(r0,y1),W3(r1,y1),z,z,z,z,cFin,side2)}}
    }

    const O=big?4.4:h>=18?3.5:1.8,th=big?2.3:1.65;
    const Pd=simplify(P,1.2);let Pr=null,used=0;
    for(const d of [O,O*.75,O*.5,1.4,0]){const Q=off(Pd,d);if((d===0||validOff(Pd,Q))&&triang(Q)){Pr=Q;used=d;break}}
    if(!Pr){Pr=P;used=0}
    const yb=h,yt=h+th;
    ring(gS,Pr,Pr,Pr,yb,yt-.5,cFascia,flatUV);
    const Pl=off(Pr,-.35);
    ring(gS,Pr,Pr,Pr,yt-.5,yt+.35,cFascia,flatUV);hring(gS,Pr,Pl,yt+.35,cFascia,UP);ring(gS,Pr,Pl,Pl,yt,yt+.35,cFascia,flatUV,true);
    cap(gS,Pr,yb,cSoffit,DN,()=>[.016,1.56]);
    const rk=/5B|5C|2B/.test(nm)?col('#f2f5f7'):isT4?col('#e5e0d4'):col('#e3e6e8');
    cap(gR,Pr,yt,rk,UP,p=>[p[0],p[1]]);

    // Raised glazed ridge skylight spine on T5B, T5C, and T2B satellites
    if(/5B|5C|2B/.test(nm)&&ob.L>80){
      const spA=ob.pt(ob.u0+16,(ob.v0+ob.v1)/2),spB=ob.pt(ob.u1-16,(ob.v0+ob.v1)/2),spL=len(sub(spB,spA));
      const mid=[(spA[0]+spB[0])/2,(spA[1]+spB[1])/2];
      gG.box(8.5,2.6,spL,col('#ffffff'),M4(mid[0],yt+1.3,-mid[1],ang(sub(spB,spA))));
      gS.box(9.4,.4,spL+1,cFascia,M4(mid[0],yt+2.7,-mid[1],ang(sub(spB,spA))));
    }

    if(used>=1.4&&!isCargo){const Pc=off(Pd,used*.55);if(validOff(Pd,Pc)){
      const r=big?.44:.32,key=r+':'+h;const tp=colTmpl[key]||(colTmpl[key]=tmpl(new THREE.CylinderGeometry(r,r,h,10,1,true).translate(0,h/2,0)));
      for(let i=0;i<Pc.length;i++){const a=Pc[i],b=Pc[(i+1)%Pc.length],e=sub(b,a),L=len(e);if(L<5)continue;const d=nrm(e),nn=Math.max(1,Math.round((L-4)/(big?14:12)));
        for(let k=0;k<=nn;k++){const s=2+(L-4)*k/nn,p=[a[0]+d[0]*s,a[1]+d[1]*s];gS.addT(tp,cCol,p[0],0,-p[1])}}}}

    // Rooftop HVAC plant rooms & chiller fans
    const R=rng(Math.floor(hash(nm)*1e9)),step=big?42:h>=18?32:16;
    let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;for(const p of P){minx=Math.min(minx,p[0]);maxx=Math.max(maxx,p[0]);miny=Math.min(miny,p[1]);maxy=Math.max(maxy,p[1])}
    const fan=tmpl(new THREE.CylinderGeometry(1.1,1.1,.9,12));
    for(let x=minx+step/2;x<maxx;x+=step)for(let y=miny+step/2;y<maxy;y+=step){
      const p=[x+(R()-.5)*step*.5,y+(R()-.5)*step*.5];if(R()>.52)continue;
      const w=(big?9:6)+R()*(big?12:8),d=(big?6:4)+R()*(big?8:5),hh=2.2+R()*1.8;
      if(!inside(p,P)||edgeD(p,P)<Math.max(w,d)*.7+6)continue;
      const ry=R()<.5?0:Math.PI/2;
      gS.box(w,hh,d,cPlant,M4(p[0],yt+hh/2,-p[1],ry));
      gS.box(w+.3,.3,d+.3,cPlantTop,M4(p[0],yt+hh+.15,-p[1],ry));
      const nf=Math.floor(w/3.2);for(let f=0;f<nf;f++){const fx=-w/2+1.6+f*3.2;const c=Math.cos(ry),s=Math.sin(ry);
        gS.addT(fan,cFan,p[0]+fx*c,yt+hh+.75,-p[1]-fx*s)}}

    const meshesT=[mk(gG,mats.tglass),mk(gS,mats.solid),mk(gR,/5B|5C|2B/.test(nm)?mats.roof:mats.roofP)].filter(Boolean);
    return{rec:t,meshes:meshesT};
  }

  const terminals=[];
  for(const t of terms){try{terminals.push(terminal(t))}catch(e){console.error('landmarks terminal',t.rec.name,e)}}

  /* ======================= HEATHROW 87m NATS ATC CONTROL TOWER ======================= */
  // Real-life Richard Rogers Partnership 2007 design:
  // Dark anthracite steel octagonal mast, 3 bright NATS-yellow triangular outrigger collars,
  // 6 diagonal guy cables anchored to 3 ground concrete buttresses, external glazed lift shaft,
  // 3 stacked metallic technical drums, flared panoramic cab, and yellow rooftop spire to 87.0 m.
  let tower=null;
  const tw=K('tower')[0];
  if(tw){
    const c=ctx.cent(tw.p),X=c[0],Zc=-c[1];
    const gC=new GB(),gGl=new GB(),gM=new GB();
    const cMast=col('#2f353b'),cYellow=col('#f2b807'),cSilver=col('#cfd5da'),cSilverDk=col('#98a1a8');
    const cBase=col('#444b52'),cConc=col('#c9c5bc'),cDark=col('#20262b'),cWhite=col('#f4f5f6');
    const at=(x,y,z,ry=0)=>M4(X+x,y,Zc+z,ry);

    // Two-storey NATS Technical & Administration base building adjacent to the mast
    gC.box(34,9.6,22,cBase,at(8,4.8,14,.28));
    gC.box(34.8,.7,22.8,cSilver,at(8,9.85,14,.28));
    for(const y of [2.6,6.8])gGl.box(34.2,2.1,22.2,cDark,at(8,y,14,.28));

    // Concrete circular plinth & central dark-anthracite octagonal steel mast (r = 2.35 m, h = 75 m)
    gC.add(new THREE.CylinderGeometry(6.2,6.8,2.2,24),cConc,at(0,1.1,0));
    gM.add(new THREE.CylinderGeometry(2.3,2.45,74,8),cMast,at(0,38,0));

    // External panoramic glass lift shaft + bright yellow guide rails on north-east face of mast
    gGl.box(2.1,62,2.1,cDark,at(0,33,-2.9));
    for(const sx of [-1.1,1.1])gM.box(.24,63,.24,cYellow,at(sx,33.5,-2.9));
    for(let y=6;y<=62;y+=5.5)gM.box(2.4,.2,2.3,cYellow,at(0,y,-2.9));

    // Three signature triangular yellow outrigger bracing collars + tensioned guy cables to 3 ground buttresses!
    const R_ANCH=17.5, collarYs=[21,42,61.5], collarRs=[10.8,9.4,8.0];
    const triPts=r=>[0,1,2].map(k=>{const a=k*Math.PI*2/3+Math.PI/6;return[X+Math.sin(a)*r,Zc+Math.cos(a)*r,a]});
    const anchors=triPts(R_ANCH);
    for(const [ax,az,a] of anchors){
      // Ground concrete anchor buttress block
      gC.box(3.4,3.2,4.8,cConc,M4(ax,1.6,az,a));
      gM.box(1.4,1.6,1.8,cYellow,M4(ax,3.4,az,a));
    }
    let prevNodes=anchors.map(([ax,az])=>[ax,3.6,az]);
    for(let ci=0;ci<collarYs.length;ci++){
      const cy=collarYs[ci],cr=collarRs[ci],pts=triPts(cr);
      const curNodes=pts.map(([px,pz])=>[px,cy,pz]);
      // Yellow triangular perimeter ring beams + radial outrigger struts from mast
      for(let k=0;k<3;k++){
        const A=curNodes[k],B=curNodes[(k+1)%3];
        gM.beam(A,B,.55,cYellow);
        gM.beam([X,cy,Zc],A,.52,cYellow);
        // Guy cables from previous level (anchor or lower collar) + cross-bracing cables
        gM.cylBeam(prevNodes[k],A,.11,cSilverDk);
        gM.cylBeam(prevNodes[k],B,.08,cSilverDk);
        gM.cylBeam(prevNodes[(k+1)%3],A,.08,cSilverDk);
      }
      gM.add(new THREE.CylinderGeometry(2.85,2.85,.9,12),cYellow,at(0,cy,0));
      prevNodes=curNodes;
    }
    // Upper cables from top collar into the sub-cab drum structure
    for(let k=0;k<3;k++)gM.cylBeam(prevNodes[k],[X+(prevNodes[k][0]-X)*.45,67.5,Zc+(prevNodes[k][2]-Zc)*.45],.1,cSilverDk);

    // Three stacked silver metallic cylindrical technical & radar equipment floors (64 m -> 74.8 m)
    for(const [y0,hh,rad] of [[64.2,3.1,6.4],[67.6,3.1,6.8],[71.0,3.2,7.2]]){
      gM.add(new THREE.CylinderGeometry(rad,rad,hh,24),cSilver,at(0,y0+hh/2,0));
      gM.add(new THREE.CylinderGeometry(rad+.18,rad+.18,.32,24),cSilverDk,at(0,y0,0));
      gGl.add(new THREE.CylinderGeometry(rad+.04,rad+.04,hh*.42,24,1,true),cDark,at(0,y0+hh*.55,0));
    }

    // Exterior window-washing catwalk & safety railing around base of cab (y = 74.6 m)
    gM.add(new THREE.CylinderGeometry(10.6,9.4,.65,24),cSilver,at(0,74.55,0));
    gM.add(new THREE.TorusGeometry(10.45,.07,4,48).rotateX(Math.PI/2),cYellow,at(0,75.95,0));
    const post=tmpl(new THREE.CylinderGeometry(.06,.06,1.1,4));
    for(let k=0;k<36;k++){const a=k*Math.PI*2/36;gM.addT(post,cYellow,X+Math.sin(a)*10.45,75.4,Zc+Math.cos(a)*10.45)}

    // Outward-canted 12-faceted 360° panoramic ATC glass control cab (74.8 m -> 80.8 m)
    const cy0=74.85,cy1=80.85,r0=8.2,r1=9.9,nF=12;
    const cabG=new THREE.CylinderGeometry(r1,r0,cy1-cy0,nF,1,true).toNonIndexed();cabG.computeVertexNormals();
    const cabM=new THREE.Mesh(cabG.translate(X,(cy0+cy1)/2,Zc),mats.cab);cabM.castShadow=cabM.receiveShadow=true;grp.add(cabM);meshes.push(cabM);tris+=cabG.attributes.position.count/3;
    const vp=(k,y)=>{const a=k*Math.PI*2/nF,f=(y-cy0)/(cy1-cy0),r=r0+(r1-r0)*f+.06;return[X+Math.sin(a)*r,y,Zc+Math.cos(a)*r]};
    for(let k=0;k<nF;k++){gM.beam(vp(k,cy0),vp(k,cy1),.24,cMast);for(const y of [cy0+.15,cy1-.15])gM.beam(vp(k,y),vp(k+1,y),.18,cMast)}

    // Overhanging silver roof disc, surface-movement radar radome & bright-yellow central spire reaching 87.0 m
    gM.add(new THREE.CylinderGeometry(11.3,9.9,1.1,32),cSilver,at(0,81.4,0));
    gM.add(new THREE.CylinderGeometry(5.2,5.6,1.5,24),cSilverDk,at(0,82.6,0));
    gM.add(new THREE.CylinderGeometry(.42,.72,4.4,10),cYellow,at(0,85.2,0));
    gC.add(new THREE.SphereGeometry(1.35,18,12),cWhite,at(3.2,83.8,0)); // ASMGCS surface movement radar dome
    for(const [ax,az,hh] of [[-2.4,2.1,3.6],[2.1,-2.5,3.2],[-2.2,-2.2,3.0]]){
      gM.add(new THREE.CylinderGeometry(.07,.1,hh,6),cSilver,at(ax,83.2+hh/2,az));
    }

    const m1=mk(gC,mats.concrete),m2=mk(gGl,mats.win),m3=mk(gM,mats.metal);
    ctx.light('r',c,87.6);ctx.light('r',c,82.0);ctx.light('r',c,62.0);
    tower={c,meshes:[m1,m2,cabM,m3].filter(Boolean),height:87};
  }

  /* ======================= ENGINEERING HANGARS (TBA, TBC, WEST, NORTH-EAST) ======================= */
  const gH=new GB(),gD=new GB();
  const taxi=ctx.taxiPts||[];
  const nearTaxi=p=>{let b=null,bd=1e9;for(const q of taxi){const d=(q[0]-p[0])**2+(q[1]-p[1])**2;if(d<bd){bd=d;b=q}}return b};
  const HW=['#e3e6e8','#dfe3e6','#d6dce2','#e8e9e6'].map(col),HR=['#9aa3ab','#adb5bc','#8a949d','#bfc5ca'].map(col);
  const cTrim=col('#56606a'),cHead=col('#1f3b68'),cCrimson=col('#a6192e'),cRoofFlat=col('#aeb4b8'),cPar=col('#c8cdd1'),cTruss=col('#eef1f4');
  const uvM=(s,y)=>[s,y];
  function doorAt(a,b,o,y1,wDoor,hdrCol=cHead){
    const e=sub(b,a),L=len(e),d=nrm(e),s0=(L-wDoor)/2,n=[d[1],-d[0]];
    const leaves=Math.max(2,Math.round(wDoor/6));
    const p0=[a[0]+d[0]*s0+n[0]*.45,a[1]+d[1]*s0+n[1]*.45],p1=[p0[0]+d[0]*wDoor,p0[1]+d[1]*wDoor];
    gD.quad(W3(p0,0),W3(p1,0),W3(p1,y1),W3(p0,y1),[0,0],[leaves,0],[leaves,1],[0,1],col('#ffffff'),o);
    const hb=[a[0]+d[0]*(s0-1),a[1]+d[1]*(s0-1)],he=[a[0]+d[0]*(s0+wDoor+1),a[1]+d[1]*(s0+wDoor+1)];
    const ho=q=>[q[0]+n[0]*.9,q[1]+n[1]*.9];
    gH.quad(W3(ho(hb),y1),W3(ho(he),y1),W3(ho(he),y1+2.0),W3(ho(hb),y1+2.0),flatUV(),flatUV(),flatUV(),flatUV(),hdrCol,o);
    gH.quad(W3(hb,y1),W3(he,y1),W3(ho(he),y1),W3(ho(hb),y1),flatUV(),flatUV(),flatUV(),flatUV(),hdrCol,DN);
    gH.quad(W3(hb,y1+2.0),W3(he,y1+2.0),W3(ho(he),y1+2.0),W3(ho(hb),y1+2.0),flatUV(),flatUV(),flatUV(),flatUV(),hdrCol,UP);
    for(const s of [s0-.6,s0+wDoor+.6]){const q=[a[0]+d[0]*s,a[1]+d[1]*s];gH.box(1.0,y1,1.5,cTrim,M4(q[0],y1/2,-q[1],ang(d)))}
    const t0=[p0[0]+n[0]*.3,p0[1]+n[1]*.3],t1=[p1[0]+n[0]*.3,p1[1]+n[1]*.3];
    gH.quad(W3(t0,.06),W3(t1,.06),W3([t1[0]+n[0]*.6,t1[1]+n[1]*.6],.06),W3([t0[0]+n[0]*.6,t0[1]+n[1]*.6],.06),flatUV(),flatUV(),flatUV(),flatUV(),cTrim,UP)}
  function strip(a,b,y0,y1,inset,proud){
    const e=sub(b,a),L=len(e);if(L<inset*2+3)return;const d=nrm(e),n=[d[1],-d[0]],o=ON(n);
    const p0=[a[0]+d[0]*inset+n[0]*proud,a[1]+d[1]*inset+n[1]*proud],p1=[b[0]-d[0]*inset+n[0]*proud,b[1]-d[1]*inset+n[1]*proud];
    gW.quad(W3(p0,y0),W3(p1,y0),W3(p1,y1),W3(p0,y1),[0,0],[1,0],[1,1],[0,1],col('#ffffff'),o)}

  for(const hg of K('hangar')){try{
    const P=clean(hg.p);if(P.length<3)continue;const h=hg.h||22,key=P[0][0]+':'+P[0][1];
    const isWest=/West/i.test(hg.name||''),hdrC=isWest?cCrimson:cHead;
    const cw=HW[Math.floor(hash(key)*HW.length)],cr=HR[Math.floor(hash(key+'r')*HR.length)];
    const c=ctx.cent([...P,P[0]]),tp=nearTaxi(c);
    const ob=obbOf(P),Lr=ob.L,Wr=ob.W,ratio=Math.abs(sArea(P))/(Lr*Wr),pt=ob.pt;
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
      // External roof box-girder spine trusses on giant wide-body hangars (TBA / West Twin-Bay)
      if(Lr>80){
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
      // Giant external roof spine beam on TBA/TBC multipolygons
      if(Lr>110){
        const pm=pt((ob.u0+ob.u1)/2,(ob.v0+ob.v1)/2);
        gH.box(4.2,4.6,Lr*.82,cTruss,M4(pm[0],h+2.3,-pm[1],ang(ob.U)));
        gH.box(4.5,.6,Lr*.82,hdrC,M4(pm[0],h+4.7,-pm[1],ang(ob.U)));
      }
      let best=-1,bs=-1e9;
      for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=len(sub(b,a));if(L>=16)strip(a,b,h-3.6,h-1.6,2.5,.08);
        if(L>=22&&tp){const d=nrm(sub(b,a)),n=[d[1],-d[0]],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],to=nrm(sub(tp,m));const sc=(n[0]*to[0]+n[1]*to[1])*2+L/60;if(sc>bs){bs=sc;best=i}}}
      if(best>=0){const a=P[best],b=P[(best+1)%P.length],L=len(sub(b,a)),d=nrm(sub(b,a));
        doorAt(a,b,ON([d[1],-d[0]]),Math.min(h*.76,22),Math.min(L*.82,110),hdrC)}
    }}catch(e){console.error('landmarks hangar',e)}}

  /* ======================= 194 GLAZED PASSENGER JET BRIDGES ======================= */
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
    put(gB,new THREE.BoxGeometry(1.3,.65,1.1),cBr2,cm,.7,yb+3.75,.2); // rooftop AC condenser pod
    put(gB,new THREE.BoxGeometry(3.4,3.0,.75),cBell,cm,0,yb+1.55,-cabL/2-.32);
    put(gB,new THREE.BoxGeometry(3.6,.6,.9),cDk,cm,0,yb-.2,-cabL/2+.2);
    for(const s of [-1,1])gW.add(new THREE.BoxGeometry(.05,1.25,cabL-.6).translate(s*1.88,yb+1.75,0),col('#ffffff'),cm);
    const zc=-(s1-2.5),lift=yb-1.2;
    for(const s of [-1,1]){put(gB,new THREE.BoxGeometry(.32,lift,.32),cLeg,m,s*.95,1.1+lift/2,zc);
      put(gB,new THREE.CylinderGeometry(.13,.13,lift*.8,6),cDk,m,s*.95,1.1+lift*.45,zc+.35)}
    put(gB,new THREE.BoxGeometry(2.8,.5,.7),cLeg,m,0,1.0,zc);
    put(gB,new THREE.BoxGeometry(.95,.55,1.9),cYel,m,0,.75,zc); // yellow bogie wheel guard
    put(gB,new THREE.BoxGeometry(2.2,.45,.45),cLeg,m,0,yb-.3,zc);
    const wh=new THREE.CylinderGeometry(.5,.5,.38,12).rotateZ(Math.PI/2);
    for(const s of [-1,1])for(const dz of [-.6,.6])put(gB,wh,cTyre,m,s*.65,.5,zc+dz);
  }catch(e){console.error('landmarks bridge',e)}}

  mk(gH,mats.hangar);mk(gD,mats.door);mk(gB,mats.bridge);mk(gW,mats.win,false);
  if(location.search.includes('dev'))console.log(`[landmarks] ${meshes.length} meshes, ${Math.round(tris/1000)}k triangles`);
  return{terminals,tower};
}
