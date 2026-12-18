// landmarks detail module: terminals, ATC tower, hangars and jet bridges (see detail/CONTRACT.md)
import * as THREE from 'three';

export function build(ctx){
  const {ang,hash,rng,mergeGeometries,G,K,ctex,C3,grain}=ctx;
  const grp=G('bldg');
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=a=>Math.hypot(a[0],a[1]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l]};
  const W3=(p,y)=>[p[0],y,-p[1]];               // data [e,n] -> world [x,y,z]
  const ON=n=>[n[0],0,-n[1]];                    // data normal -> world normal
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
    // add a three.js geometry (optionally transformed by a Matrix4), coloured k
    add(geo,k,m){let g=geo.index?geo.toNonIndexed():geo.clone();if(m)g.applyMatrix4(m);
      if(!g.attributes.normal)g.computeVertexNormals();
      const n=g.attributes.position.count;
      if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));
      const c=new Float32Array(n*3);for(let i=0;i<n;i++){c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
      g.setAttribute('color',new THREE.BufferAttribute(c,3));
      for(const a of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(a))g.deleteAttribute(a);
      g.morphAttributes={};g.clearGroups();this.parts.push(g)}
    // fast translated copy of a prepared non-indexed template
    addT(t,k,x,y,z){const p=t.attributes.position.array,n=t.attributes.normal.array,u=t.attributes.uv.array;
      for(let i=0;i<p.length;i+=3){this.P.push(p[i]+x,p[i+1]+y,p[i+2]+z);this.N.push(n[i],n[i+1],n[i+2]);this.C.push(k.r,k.g,k.b)}
      for(let i=0;i<u.length;i++)this.U.push(u[i])}
    box(w,h,d,k,m){this.add(new THREE.BoxGeometry(w,h,d),k,m)}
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

  /* ---------- 2D polygon helpers (data plane, open rings, CCW) ---------- */
  const sArea=P=>{let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
  function clean(p){
    let q=p.slice();if(q.length>1&&len(sub(q[0],q[q.length-1]))<.01)q.pop();
    let r=[];for(const x of q)if(!r.length||len(sub(x,r[r.length-1]))>.4)r.push(x);
    while(r.length>3&&len(sub(r[0],r[r.length-1]))<.4)r.pop();
    for(let ch=true;ch&&r.length>3;){ch=false;
      for(let i=0;i<r.length&&r.length>3;i++){const a=r[(i-1+r.length)%r.length],b=r[i],c=r[(i+1)%r.length];
        const e1=nrm(sub(b,a)),e2=nrm(sub(c,b));if(Math.abs(e1[0]*e2[1]-e1[1]*e2[0])<.012&&e1[0]*e2[0]+e1[1]*e2[1]>0){r.splice(i,1);ch=true;i--}}}
    if(sArea(r)<0)r.reverse();return r}
  // drop vertices deviating less than tol from the line of their neighbours (greedy)
  function simplify(P,tol){const r=P.slice();
    for(;r.length>4;){let bi=-1,bd=tol;
      for(let i=0;i<r.length;i++){const a=r[(i-1+r.length)%r.length],b=r[i],c=r[(i+1)%r.length],d=sub(c,a),L=len(d);if(L<1e-6)continue;
        const dev=Math.abs(d[0]*(b[1]-a[1])-d[1]*(b[0]-a[0]))/L;if(dev<bd){bd=dev;bi=i}}
      if(bi<0)break;r.splice(bi,1)}return r}
  // outward offset with clamped miter (d<0 = inward)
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

  // vertical ring of faces between offset rings Q0 (at y0) and Q1 (at y1); u = metres along the original ring P
  function ring(gb,P,Q0,Q1,y0,y1,k,uvf,inv){const n=P.length;let s=0;
    for(let i=0;i<n;i++){const j=(i+1)%n,e=sub(P[j],P[i]),L=len(e);if(L<1e-6)continue;const nn=nrm(e),o=ON(inv?[-nn[1],nn[0]]:[nn[1],-nn[0]]);
      const u0=uvf(s,y0),u1=uvf(s+L,y0),u2=uvf(s+L,y1),u3=uvf(s,y1);
      gb.quad(W3(Q0[i],y0),W3(Q0[j],y0),W3(Q1[j],y1),W3(Q1[i],y1),u0,u1,u2,u3,k,o);s+=L}}
  // horizontal ring between polygons A and B at height y, facing dir
  function hring(gb,A,B,y,k,dir){const n=A.length,z=[.016,1.56];
    for(let i=0;i<n;i++){const j=(i+1)%n;gb.quad(W3(A[i],y),W3(A[j],y),W3(B[j],y),W3(B[i],y),z,z,z,z,k,dir)}}
  function cap(gb,P,y,k,dir,uvf){const t=triang(P);if(!t)return false;
    for(const [a,b,c] of t)gb.tri(W3(P[a],y),W3(P[b],y),W3(P[c],y),uvf(P[a]),uvf(P[b]),uvf(P[c]),k,dir);return true}
  const flatUV=()=>[.016,1.56];

  /* ---------- textures & materials ---------- */
  // curtain wall: 6 m wide x one floor tall; u = metres/6, v = height/floor
  const glassTex=lit=>ctex(256,256,(x,W,H)=>{const r=rng(lit?7101:7100);
    for(let i=0;i<8;i++){const x0=i*W/8;
      if(lit){const on=r()<.82;const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,on?'#fff0cf':'#3a3226');g.addColorStop(1,on?'#f3cf92':'#20180f');x.fillStyle=g}
      else{const g=x.createLinearGradient(0,0,0,H);const t=r()*14;g.addColorStop(0,`rgb(${150+t},${172+t},${182+t})`);g.addColorStop(.55,`rgb(${96+t},${121+t},${134+t})`);g.addColorStop(1,`rgb(${76+t},${98+t},${110+t})`);x.fillStyle=g}
      x.fillRect(x0,0,W/8+1,H)}
    if(!lit){x.globalAlpha=.16;x.fillStyle='#fff';x.beginPath();x.moveTo(W*.1,0);x.lineTo(W*.42,0);x.lineTo(W*.12,H);x.lineTo(0,H);x.fill();x.globalAlpha=1}
    x.fillStyle=lit?'#000':'#c4c9cc';for(let i=0;i<=4;i++)x.fillRect(i*W/4-2,0,4,H);
    x.fillStyle=lit?'#000':'#aab0b4';for(let i=0;i<8;i++)x.fillRect(i*W/8-1,0,2,H);
    x.fillStyle=lit?'#000':'#c4c9cc';x.fillRect(0,H*.32-2,W,3);x.fillRect(0,0,W,4);x.fillRect(0,H-4,W,4)},[1,1]);
  const glassW=glassTex(false),glassL=glassTex(true);
  // roof: 24 m module, standing seams, coffers with small skylights
  const roofTex=lit=>ctex(512,512,(x,W,H)=>{const r=rng(lit?7201:7200);
    x.fillStyle=lit?'#000':'#dde0e1';x.fillRect(0,0,W,H);
    if(!lit){for(let i=0;i<W;i+=W/48){x.fillStyle='rgba(120,128,134,.22)';x.fillRect(i,0,1.5,H)}
      grain(x,W,H,r,9000,['#fff','#9da4a8'],.07,1.6)}
    const m=W/4;
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){const cx=i*m+m/2,cy=j*m+m/2;
      if(!lit){x.fillStyle='rgba(90,98,104,.22)';x.fillRect(i*m,j*m,m,2);x.fillRect(i*m,j*m,2,m);
        x.fillStyle='#eef0f0';x.fillRect(cx-m*.3,cy-m*.3,m*.6,m*.6)}
      const s=m*.28;x.fillStyle=lit?(r()<.85?'#ffe2b0':'#6a5a40'):'#5d7480';x.fillRect(cx-s/2,cy-s/2,s,s);
      if(!lit){x.fillStyle='rgba(255,255,255,.35)';x.fillRect(cx-s/2,cy-s/2,s,s*.3);x.strokeStyle='#b9bfc2';x.lineWidth=2;x.strokeRect(cx-s/2,cy-s/2,s,s);
        x.beginPath();x.moveTo(cx,cy-s/2);x.lineTo(cx,cy+s/2);x.moveTo(cx-s/2,cy);x.lineTo(cx+s/2,cy);x.stroke()}}},[36,36]);
  // plain standing-seam metal roof with a long ridge rooflight every 48 m (T1, GA)
  const roofPlain=lit=>ctex(512,512,(x,W,H)=>{const r=rng(lit?7211:7210);x.fillStyle=lit?'#000':'#d3d6d6';x.fillRect(0,0,W,H);
    if(!lit){for(let i=0;i<W;i+=W/64){x.fillStyle='rgba(110,118,124,.28)';x.fillRect(i,0,1.5,H)}grain(x,W,H,r,8000,['#fff','#8e969a'],.08,1.6);
      x.fillStyle='rgba(90,96,100,.25)';x.fillRect(0,H/2,W,2);x.fillRect(0,0,W,2)}
    x.fillStyle=lit?'#ffdcae':'#5b707b';x.fillRect(W*.47,0,W*.06,H);
    if(!lit){x.fillStyle='rgba(255,255,255,.3)';x.fillRect(W*.47,0,W*.015,H);x.fillStyle='#b7bdc0';for(let j=0;j<H;j+=H/16)x.fillRect(W*.47,j,W*.06,2)}},[48,48]);
  const roofW=roofTex(false),roofL=roofTex(true),roofPW=roofPlain(false),roofPL=roofPlain(true);
  // hangar door leaf: 6 m wide x full door height
  const doorTex=ctex(256,256,(x,W,H)=>{const r=rng(7300);x.fillStyle='#d3d7da';x.fillRect(0,0,W,H);
    for(let j=0;j<H;j+=6){x.fillStyle=j%12?'rgba(255,255,255,.35)':'rgba(110,118,124,.25)';x.fillRect(0,j,W,3)}
    grain(x,W,H,r,3000,['#8d9599','#fff'],.08,1.5);
    x.fillStyle='#7d8489';x.fillRect(0,0,5,H);x.fillRect(W-3,0,3,H);
    x.fillStyle='#9aa1a6';x.fillRect(0,H*.48,W,5);x.fillStyle='#5f666b';x.fillRect(0,H-10,W,10);
    x.fillStyle='rgba(60,66,70,.55)';x.fillRect(W*.82,H*.62,W*.1,H*.3)},[1,1]);
  doorTex.repeat.set(1,1);

  const mats={
    tglass:new THREE.MeshStandardMaterial({map:glassW,emissiveMap:glassL,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,metalness:.5,roughness:.16}),
    solid:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.62,metalness:.12}),
    roof:new THREE.MeshStandardMaterial({map:roofW,emissiveMap:roofL,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:.45,metalness:.3}),
    roofP:new THREE.MeshStandardMaterial({map:roofPW,emissiveMap:roofPL,emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:.42,metalness:.35}),
    concrete:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.86,metalness:0}),
    cab:new THREE.MeshStandardMaterial({color:0x3d6470,roughness:.06,metalness:.75,emissive:0x8fc7cc,emissiveIntensity:0}),
    metal:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.4,metalness:.6}),
    hangar:new THREE.MeshStandardMaterial({color:0xffffff,map:ctx.CORR,vertexColors:true,metalness:.25,roughness:.5}),
    door:new THREE.MeshStandardMaterial({color:0xffffff,map:doorTex,metalness:.35,roughness:.5}),
    win:new THREE.MeshStandardMaterial({color:0x34444f,roughness:.12,metalness:.65,emissive:0xffd9a0,emissiveIntensity:0}),
    bridge:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness:.45,roughness:.36}),
  };
  ctx.onNight(v=>{mats.tglass.emissiveIntensity=v?.95:0;mats.roof.emissiveIntensity=v?.35:0;mats.roofP.emissiveIntensity=v?.35:0;mats.win.emissiveIntensity=v?.7:0;mats.cab.emissiveIntensity=v?.35:0});

  const terms=K('term').map(t=>({rec:t,P:clean(t.p)})).filter(t=>t.P.length>=3);
  const gW=new GB(); // shared lit window strips (hangars + bridges)

  /* ======================= TERMINALS ======================= */
  const colTmpl={};
  function terminal({rec:t,P}){
    const h=t.h||15,big=h>=28,fl=Math.max(2,Math.round(h/5.5)),fh=h/fl,gf=Math.min(4.6,fh*.85);
    const gG=new GB(),gS=new GB(),gR=new GB();
    const cGlass=col('#ffffff'),cGround=col('#7c868c'),cBand=col('#c9ced1'),cFin=col('#d6dadc'),cPlinth=col('#a39e94'),
      cFascia=col('#e4e6e6'),cSoffit=col('#c3c6c6'),cCol=col('#eeeeea'),cPlant=col('#a9adaf'),cPlantTop=col('#8e9396'),cFan=col('#5c6266'),cCanopy=col('#d9dcdd');
    const uvG=(s,y)=>[s/6,y/fh];
    // glass body: dark ground floor + upper curtain wall
    const Z=off(P,0);
    ring(gG,P,Z,Z,0,gf,cGround,uvG);ring(gG,P,Z,Z,gf,h,cGlass,uvG);
    // stone plinth
    const Pp=off(P,.12);if(validOff(P,Pp)){ring(gS,P,Pp,Pp,0,.6,cPlinth,flatUV);hring(gS,Z,Pp,.6,cPlinth,UP)}
    // ground floor canopy (falls back to a slim band where the offset would self-intersect)
    let cn=1.6,Qc=off(P,cn);if(!validOff(P,Qc)){cn=.4;Qc=off(P,cn)}
    if(validOff(P,Qc)){ring(gS,P,Qc,Qc,gf,gf+.45,cCanopy,flatUV);hring(gS,Z,Qc,gf+.45,cCanopy,UP);hring(gS,Z,Qc,gf,cSoffit,DN)}
    // spandrel / floor bands
    const Qb=off(P,.35);
    if(validOff(P,Qb))for(let k=1;k<fl;k++){const y=k*fh;ring(gS,P,Qb,Qb,y-.55,y+.3,cBand,flatUV);hring(gS,Z,Qb,y+.3,cBand,UP);hring(gS,Z,Qb,y-.55,cBand,DN)}
    // vertical aluminium fins on the upper glass every 3 m
    for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],e=sub(b,a),L=len(e);if(L<4)continue;
      const d=nrm(e),n=[d[1],-d[0]],o=ON(n),side1=ON([-d[0],-d[1]]),side2=ON(d);
      for(let s=1.5;s<L-1;s+=3){const p=[a[0]+d[0]*s,a[1]+d[1]*s];
        const l0=[p[0]-d[0]*.07,p[1]-d[1]*.07],r0=[p[0]+d[0]*.07,p[1]+d[1]*.07],l1=[l0[0]+n[0]*.5,l0[1]+n[1]*.5],r1=[r0[0]+n[0]*.5,r0[1]+n[1]*.5];
        const y0=gf+.5,y1=h-.1,z=[.016,1.56];
        gS.quad(W3(l1,y0),W3(r1,y0),W3(r1,y1),W3(l1,y1),z,z,z,z,cFin,o);
        gS.quad(W3(l0,y0),W3(l1,y0),W3(l1,y1),W3(l0,y1),z,z,z,z,cFin,side1);
        gS.quad(W3(r1,y0),W3(r0,y0),W3(r0,y1),W3(r1,y1),z,z,z,z,cFin,side2)}}
    // roof slab with overhang
    const O=big?4.5:h>=18?3.6:2.2,th=big?2.4:1.7;
    const Pd=simplify(P,1.2);let Pr=null,used=0;
    for(const d of [O,O*.75,O*.5,1.4,0]){const Q=off(Pd,d);if((d===0||validOff(Pd,Q))&&triang(Q)){Pr=Q;used=d;break}}
    if(!Pr){Pr=P;used=0}
    const yb=h,yt=h+th;
    ring(gS,Pr,Pr,Pr,yb,yt-.5,cFascia,flatUV);
    const Pl=off(Pr,-.35);
    ring(gS,Pr,Pr,Pr,yt-.5,yt+.35,cFascia,flatUV);hring(gS,Pr,Pl,yt+.35,cFascia,UP);ring(gS,Pr,Pl,Pl,yt,yt+.35,cFascia,flatUV,true);
    cap(gS,Pr,yb,cSoffit,DN,()=>[.016,1.56]);
    const rk=t.name==='Terminal 2'?col('#ffffff'):col('#e6e8e8');
    cap(gR,Pr,yt,rk,UP,p=>[p[0],p[1]]);
    // slim columns under the overhang
    if(used>=1.4){const Pc=off(Pd,used*.55);if(validOff(Pd,Pc)){
      const r=big?.45:.32,key=r+':'+h;const tp=colTmpl[key]||(colTmpl[key]=tmpl(new THREE.CylinderGeometry(r,r,h,10,1,true).translate(0,h/2,0)));
      for(let i=0;i<Pc.length;i++){const a=Pc[i],b=Pc[(i+1)%Pc.length],e=sub(b,a),L=len(e);if(L<5)continue;const d=nrm(e),nn=Math.max(1,Math.round((L-4)/(big?14:12)));
        for(let k=0;k<=nn;k++){const s=2+(L-4)*k/nn,p=[a[0]+d[0]*s,a[1]+d[1]*s];gS.addT(tp,cCol,p[0],0,-p[1])}}}}
    // rooftop plant rooms and fans
    const R=rng(Math.floor(hash(t.name)*1e9)),step=big?42:h>=18?34:14;
    let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;for(const p of P){minx=Math.min(minx,p[0]);maxx=Math.max(maxx,p[0]);miny=Math.min(miny,p[1]);maxy=Math.max(maxy,p[1])}
    const fan=tmpl(new THREE.CylinderGeometry(1.1,1.1,.9,12));
    for(let x=minx+step/2;x<maxx;x+=step)for(let y=miny+step/2;y<maxy;y+=step){
      const p=[x+(R()-.5)*step*.5,y+(R()-.5)*step*.5];if(R()>.5)continue;
      const w=(big?9:6)+R()*(big?12:8),d=(big?6:4)+R()*(big?8:5),hh=2.2+R()*1.8;
      if(!inside(p,P)||edgeD(p,P)<Math.max(w,d)*.7+6)continue;
      const ry=R()<.5?0:Math.PI/2+.0;
      gS.box(w,hh,d,cPlant,M4(p[0],yt+hh/2,-p[1],ry));
      gS.box(w+.3,.3,d+.3,cPlantTop,M4(p[0],yt+hh+.15,-p[1],ry));
      const nf=Math.floor(w/3.2);for(let f=0;f<nf;f++){const fx=-w/2+1.6+f*3.2;const c=Math.cos(ry),s=Math.sin(ry);
        gS.addT(fan,cFan,p[0]+fx*c,yt+hh+.75,-p[1]-fx*s)}}
    const meshesT=[mk(gG,mats.tglass),mk(gS,mats.solid),mk(gR,t.name==='Terminal 2'?mats.roof:mats.roofP)].filter(Boolean);
    return {rec:t,meshes:meshesT}}
  const terminals=[];
  for(const t of terms){try{terminals.push(terminal(t))}catch(e){console.error('landmarks terminal',t.rec.name,e)}}

  /* ======================= ATC TOWER ======================= */
  let tower=null;
  const tw=K('tower')[0];
  if(tw){
    const c=ctx.cent(tw.p),X=c[0],Zc=-c[1];
    const gC=new GB(),gGl=new GB(),gM=new GB();
    const cCon=col('#d8d3c9'),cFin=col('#ebe8e1'),cPod=col('#cfcac0'),cDark=col('#4b5358'),cRail=col('#b9bec1'),cMet=col('#8e959a'),cWhite=col('#f3f3f0'),cRoof=col('#c9cbca');
    const at=(x,y,z,ry=0)=>M4(X+x,y,Zc+z,ry);
    // podium: two-storey base building + round lobby drum
    gC.box(32,11,21,cPod,at(0,5.5,0));
    gC.box(32.6,.9,21.6,cFin,at(0,11.45,0));
    for(const y of [3.2,8.2])gGl.box(32.15,2.6,21.15,cDark,at(0,y,0));
    gC.box(10,2.2,6,cRail,at(-8,13,4));gC.box(6,1.6,5,cRail,at(9,12.7,-5));
    gC.add(new THREE.CylinderGeometry(8.4,8.4,15,32),cPod,at(0,7.5,0));
    gC.add(new THREE.CylinderGeometry(8.9,8.9,.8,32),cFin,at(0,15.2,0));
    gGl.add(new THREE.CylinderGeometry(8.45,8.45,4.6,32,1,true),cDark,at(0,9.4,0));
    // tapered shaft with six fins
    gC.add(new THREE.CylinderGeometry(4.3,5.4,51,20,1,true),cCon,at(0,12+25.5,0));
    for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6;const s=new THREE.Shape();s.moveTo(4.6,0);s.lineTo(6.6,0);s.lineTo(5.0,62);s.lineTo(3.9,62);s.closePath();
      const g=new THREE.ExtrudeGeometry(s,{depth:.8,bevelEnabled:false}).translate(0,0,-.4);g.rotateY(-a);gC.add(g,cFin,at(0,0,0))}
    // vertical slot window up the shaft
    gGl.add(new THREE.BoxGeometry(1.5,42,1.2),cDark,at(0,38,4.6));
    // mid-height balcony ring
    gC.add(new THREE.CylinderGeometry(7.6,7.2,.8,32),cFin,at(0,40,0));
    gM.add(new THREE.TorusGeometry(7.45,.06,4,40).rotateX(Math.PI/2),cRail,at(0,41.5,0));
    const post=tmpl(new THREE.CylinderGeometry(.05,.05,1.1,4));
    for(let k=0;k<28;k++){const a=k*Math.PI*2/28;gM.addT(post,cRail,X+Math.sin(a)*7.45,40.95,Zc+Math.cos(a)*7.45)}
    // equipment floors under the cab
    gC.add(new THREE.CylinderGeometry(7.3,4.4,2.4,32,1,true),cCon,at(0,63.2,0));
    gC.add(new THREE.CylinderGeometry(7.3,7.3,6,32,1,true),cCon,at(0,67.4,0));
    gGl.add(new THREE.CylinderGeometry(7.36,7.36,2.4,32,1,true),cDark,at(0,67.6,0));
    gC.add(new THREE.CylinderGeometry(8.8,7.3,1,32),cFin,at(0,70.9,0));
    // catwalk deck + railing
    gC.add(new THREE.CylinderGeometry(11.2,10.6,.7,40),cFin,at(0,71.75,0));
    gM.add(new THREE.TorusGeometry(11.05,.06,4,60).rotateX(Math.PI/2),cRail,at(0,73.2,0));
    gM.add(new THREE.TorusGeometry(11.05,.04,4,60).rotateX(Math.PI/2),cRail,at(0,72.65,0));
    for(let k=0;k<44;k++){const a=k*Math.PI*2/44;gM.addT(post,cRail,X+Math.sin(a)*11.05,72.65,Zc+Math.cos(a)*11.05)}
    // faceted outward-slanted glass cab with mullions
    const cy0=72.1,cy1=79.3,r0=8.4,r1=9.9,nF=12;
    const cabG=new THREE.CylinderGeometry(r1,r0,cy1-cy0,nF,1,true).toNonIndexed();cabG.computeVertexNormals();
    const cabM=new THREE.Mesh(cabG.translate(X,(cy0+cy1)/2,Zc),mats.cab);cabM.castShadow=true;cabM.receiveShadow=true;grp.add(cabM);meshes.push(cabM);tris+=cabG.attributes.position.count/3;
    const beam=(a,b,w,k)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();
      const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
      gM.add(new THREE.BoxGeometry(w,L,w),k,new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),q,new THREE.Vector3(1,1,1)))};
    const vp=(k,y)=>{const a=k*Math.PI*2/nF,f=(y-cy0)/(cy1-cy0),r=r0+(r1-r0)*f+.06;return[X+Math.sin(a)*r,y,Zc+Math.cos(a)*r]};
    for(let k=0;k<nF;k++){beam(vp(k,cy0),vp(k,cy1),.28,cDark);for(const y of [cy0+.15,cy0+1.1,cy1-.15])beam(vp(k,y),vp(k+1,y),.2,cDark)}
    // overhanging roof, plant drum, radome and antennas
    gC.add(new THREE.CylinderGeometry(11.6,10.1,1.5,40),cFin,at(0,80.05,0));
    gC.add(new THREE.CylinderGeometry(11.7,11.7,.25,40),cRoof,at(0,80.9,0));
    gC.add(new THREE.CylinderGeometry(5.6,5.9,2.2,24),cRoof,at(0,82.1,0));
    gC.box(2.4,1.2,1.8,cRail,at(7,81.6,2));gC.box(1.8,1,1.6,cRail,at(-6.5,81.5,-3));
    gC.add(new THREE.CylinderGeometry(.7,.9,1.4,12),cMet,at(0,83.9,0));
    gC.add(new THREE.SphereGeometry(1.9,20,14),cWhite,at(0,86.1,0));
    for(const [x,z,hh] of [[3.6,1.2,9],[-2.6,3,7.5],[-2.2,-3.2,8.2],[1.8,-3.6,6]]){
      gM.add(new THREE.CylinderGeometry(.09,.14,hh,6),cMet,at(x,83.2+hh/2,z));
      gM.add(new THREE.BoxGeometry(1.4,.08,.08),cMet,at(x,83.2+hh*.7,z));
      gM.add(new THREE.CylinderGeometry(.45,.45,.12,10).rotateZ(Math.PI/2),cWhite,at(x+.3,83.2+hh*.55,z))}
    const m1=mk(gC,mats.concrete),m2=mk(gGl,mats.win),m3=mk(gM,mats.metal);
    ctx.light('r',c,92.5);ctx.light('r',c,81.2);
    const TH=(tw.h||86)>20?(tw.h||86):86,ts=TH/86;for(const m of [m1,m2,cabM,m3].filter(Boolean))m.scale.y=ts;
    tower={c,meshes:[m1,m2,cabM,m3].filter(Boolean),height:TH}}

  /* ======================= HANGARS ======================= */
  const gH=new GB(),gD=new GB();
  const taxi=ctx.taxiPts||[];
  const nearTaxi=p=>{let b=null,bd=1e9;for(const q of taxi){const d=(q[0]-p[0])**2+(q[1]-p[1])**2;if(d<bd){bd=d;b=q}}return b};
  const HW=['#dfe1e0','#e5dfd2','#cbd5db','#d8dad6','#e9e9e5'].map(col),HR=['#a3a9ae','#b9bec1','#8f979d','#c9cccc'].map(col);
  const cTrim=col('#7c8388'),cHead=col('#6a7176'),cRoofFlat=col('#b4b7b5'),cPar=col('#c7cacb');
  const uvM=(s,y)=>[s,y];
  function doorAt(a,b,o,y1,wDoor){ // door slab in front of wall a->b (data), centred, width wDoor, height y1
    const e=sub(b,a),L=len(e),d=nrm(e),s0=(L-wDoor)/2,n=[d[1],-d[0]];
    const leaves=Math.max(2,Math.round(wDoor/6));
    const p0=[a[0]+d[0]*s0+n[0]*.45,a[1]+d[1]*s0+n[1]*.45],p1=[p0[0]+d[0]*wDoor,p0[1]+d[1]*wDoor];
    gD.quad(W3(p0,0),W3(p1,0),W3(p1,y1),W3(p0,y1),[0,0],[leaves,0],[leaves,1],[0,1],col('#ffffff'),o);
    // header beam + jambs
    const hb=[a[0]+d[0]*(s0-1),a[1]+d[1]*(s0-1)],he=[a[0]+d[0]*(s0+wDoor+1),a[1]+d[1]*(s0+wDoor+1)];
    const ho=q=>[q[0]+n[0]*.8,q[1]+n[1]*.8];
    gH.quad(W3(ho(hb),y1),W3(ho(he),y1),W3(ho(he),y1+1.6),W3(ho(hb),y1+1.6),[.016,1.56],[.016,1.56],[.016,1.56],[.016,1.56],cHead,o);
    gH.quad(W3(hb,y1),W3(he,y1),W3(ho(he),y1),W3(ho(hb),y1),[.016,1.56],[.016,1.56],[.016,1.56],[.016,1.56],cHead,DN);
    gH.quad(W3(hb,y1+1.6),W3(he,y1+1.6),W3(ho(he),y1+1.6),W3(ho(hb),y1+1.6),[.016,1.56],[.016,1.56],[.016,1.56],[.016,1.56],cHead,UP);
    for(const s of [s0-.6,s0+wDoor+.6]){const q=[a[0]+d[0]*s,a[1]+d[1]*s];const M=M4(q[0],y1/2,-q[1],ang(d));gH.box(.9,y1,1.4,cTrim,M)}
    // door track at the ground
    const t0=[p0[0]+n[0]*.3,p0[1]+n[1]*.3],t1=[p1[0]+n[0]*.3,p1[1]+n[1]*.3];
    gH.quad(W3(t0,.06),W3(t1,.06),W3([t1[0]+n[0]*.6,t1[1]+n[1]*.6],.06),W3([t0[0]+n[0]*.6,t0[1]+n[1]*.6],.06),[.016,1.56],[.016,1.56],[.016,1.56],[.016,1.56],cTrim,UP)}
  function strip(a,b,y0,y1,inset,proud){ // window strip along wall a->b
    const e=sub(b,a),L=len(e);if(L<inset*2+3)return;const d=nrm(e),n=[d[1],-d[0]],o=ON(n);
    const p0=[a[0]+d[0]*inset+n[0]*proud,a[1]+d[1]*inset+n[1]*proud],p1=[b[0]-d[0]*inset+n[0]*proud,b[1]-d[1]*inset+n[1]*proud];
    gW.quad(W3(p0,y0),W3(p1,y0),W3(p1,y1),W3(p0,y1),[0,0],[1,0],[1,1],[0,1],col('#ffffff'),o)}
  for(const hg of K('hangar')){try{
    const P=clean(hg.p);if(P.length<3)continue;const h=hg.h||18,key=P[0][0]+':'+P[0][1];
    const cw=HW[Math.floor(hash(key)*HW.length)],cr=HR[Math.floor(hash(key+'r')*HR.length)];
    const c=ctx.cent([...P,P[0]]),tp=nearTaxi(c);
    // oriented bounding box from the longest edge
    let bi=0,bl=0;for(let i=0;i<P.length;i++){const l=len(sub(P[(i+1)%P.length],P[i]));if(l>bl){bl=l;bi=i}}
    let U=nrm(sub(P[(bi+1)%P.length],P[bi])),Vv=[-U[1],U[0]];
    let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of P){const u=p[0]*U[0]+p[1]*U[1],v=p[0]*Vv[0]+p[1]*Vv[1];u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
    if(v1-v0>u1-u0){[U,Vv]=[Vv,[-U[0],-U[1]]];[u0,u1,v0,v1]=[v0,v1,-u1,-u0]}
    const Lr=u1-u0,Wr=v1-v0,ratio=Math.abs(sArea(P))/(Lr*Wr);
    const pt=(u,v)=>[U[0]*u+Vv[0]*v,U[1]*u+Vv[1]*v];
    if(ratio>.8&&Wr>=14&&Lr>=18){
      const He=h*.75,rise=h-He,vault=hash(key+'v')<.6,ov=.9;
      const A=pt(u0,v0),B=pt(u1,v0),C=pt(u1,v1),D=pt(u0,v1);
      // walls (CCW in data: A,B,C,D if U x V > 0)
      const R4=[A,B,C,D];const Pq=sArea(R4)>0?R4:[A,D,C,B];
      ring(gH,Pq,Pq,Pq,0,He,cw,uvM);
      // plinth band
      ring(gH,Pq,off(Pq,.08),off(Pq,.08),0,1.2,cTrim,flatUV);
      // roof profile across v
      const N=vault?14:2,prof=[];const mid=(v0+v1)/2,half=Wr/2+ov;
      const rad=(half*half+rise*rise)/(2*rise);
      for(let k=0;k<=N;k++){const v=mid-half+2*half*k/N,x=v-mid;
        const y=vault?He-.35+Math.sqrt(Math.max(0,rad*rad-x*x))-(rad-rise):He-.35+rise*(1-Math.abs(x)/half);prof.push([v,y])}
      let acc=0;
      for(let k=0;k<N;k++){const [va,ya]=prof[k],[vb,yb]=prof[k+1],sl=Math.hypot(vb-va,yb-ya);
        const a0=W3(pt(u0-ov,va),ya),a1=W3(pt(u1+ov,va),ya),b1=W3(pt(u1+ov,vb),yb),b0=W3(pt(u0-ov,vb),yb);
        const nx=-(yb-ya),ny=vb-va;const nW=ON(pt(0,nx/sl)).map((q,i)=>i===1?ny/sl:q);
        gH.quad(a0,a1,b1,b0,[0,acc],[Lr,acc],[Lr,acc+sl],[0,acc+sl],cr,nW);
        const dn=[-nW[0],-nW[1],-nW[2]],e=.25;
        gH.quad([a0[0],a0[1]-e,a0[2]],[a1[0],a1[1]-e,a1[2]],[b1[0],b1[1]-e,b1[2]],[b0[0],b0[1]-e,b0[2]],[0,acc],[Lr,acc],[Lr,acc+sl],[0,acc+sl],cr,dn);acc+=sl}
      // roof edge fascia along gables
      for(const [uu,s] of [[u0-ov,-1],[u1+ov,1]]){const o=ON(U.map(q=>q*s));
        for(let k=0;k<N;k++){const [va,ya]=prof[k],[vb,yb]=prof[k+1];
          gH.quad(W3(pt(uu,va),ya-.25),W3(pt(uu,vb),yb-.25),W3(pt(uu,vb),yb),W3(pt(uu,va),ya),[.016,1.56],[.016,1.56],[.016,1.56],[.016,1.56],cTrim,o)}}
      // closed gable ends
      for(const [uu,s] of [[u0,-1],[u1,1]]){const o=ON(U.map(q=>q*s)),ctr=W3(pt(uu,mid),He);
        for(let k=0;k<N;k++){let [va,ya]=prof[k],[vb,yb]=prof[k+1];va=Math.max(v0,Math.min(v1,va));vb=Math.max(v0,Math.min(v1,vb));if(vb-va<1e-3)continue;
          ya=Math.max(He,ya);yb=Math.max(He,yb);
          gH.tri(ctr,W3(pt(uu,va),ya),W3(pt(uu,vb),yb),[va-v0,He],[va-v0,ya],[vb-v0,yb],cw,o)}
        // gable clerestory
        strip(pt(uu,s<0?v1:v0),pt(uu,s<0?v0:v1),He-3.4,He-1.6,3,.07)}
      // doors on the long side facing the taxiway
      const doorV=tp?((tp[0]-c[0])*Vv[0]+(tp[1]-c[1])*Vv[1]>0?v1:v0):v0;
      const a=doorV===v1?pt(u1,v1):pt(u0,v0),b=doorV===v1?pt(u0,v1):pt(u1,v0);
      const dd=nrm(sub(b,a)),o=ON([dd[1],-dd[0]]);
      const yD=Math.min(He-2.4,Math.max(8,He*.82));
      if(Lr>95){const half2=(Lr-6)/2;doorAt(a,[a[0]+dd[0]*half2,a[1]+dd[1]*half2],o,yD,half2*.86);
        const a2=[a[0]+dd[0]*(half2+6),a[1]+dd[1]*(half2+6)];doorAt(a2,b,o,yD,half2*.86)}
      else doorAt(a,b,o,yD,Lr*.84);
      // back wall clerestory
      const ba=doorV===v1?pt(u0,v0):pt(u1,v1),bb=doorV===v1?pt(u1,v0):pt(u0,v1);
      strip(ba,bb,He-3.4,He-1.6,3,.07);
      // roof ventilators along the ridge
      const nv=Math.max(2,Math.floor(Lr/18));for(let k=0;k<nv;k++){const u=u0+Lr*(k+.5)/nv,p=pt(u,mid);gH.box(2.2,1.1,2.2,cTrim,M4(p[0],h-.1,-p[1],ang(U)))}
    }else{
      // flat roof with parapet
      ring(gH,P,P,P,0,h+1.1,cw,uvM);
      const Pin=off(P,-.35);
      if(validOff(P,Pin)||sArea(Pin)>0){ring(gH,P,Pin,Pin,h,h+1.1,cPar,flatUV,true);hring(gH,P,Pin,h+1.1,cPar,UP)}
      cap(gH,Pin.length?Pin:P,h,cRoofFlat,UP,()=>[.016,1.56]);
      ring(gH,P,off(P,.08),off(P,.08),0,1.2,cTrim,flatUV);
      // clerestory strips and a door on the edge facing the taxiway
      let best=-1,bs=-1e9;
      for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=len(sub(b,a));if(L>=16)strip(a,b,h-3.4,h-1.6,2.5,.07);
        if(L>=18&&tp){const d=nrm(sub(b,a)),n=[d[1],-d[0]],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],to=nrm(sub(tp,m));const sc=(n[0]*to[0]+n[1]*to[1])*2+L/60;if(sc>bs){bs=sc;best=i}}}
      if(best>=0){const a=P[best],b=P[(best+1)%P.length],L=len(sub(b,a)),d=nrm(sub(b,a));
        doorAt(a,b,ON([d[1],-d[0]]),Math.min(h*.72,16),Math.min(L*.75,60))}
      // a few roof vents
      const R=rng(Math.floor(hash(key+'q')*1e9));for(let k=0;k<3;k++){const p=[c[0]+(R()-.5)*Lr*.4,c[1]+(R()-.5)*Wr*.4];if(inside(p,P)&&edgeD(p,P)>4)gH.box(2.4,1.2,1.8,cTrim,M4(p[0],h+.6,-p[1],ang(U)))}
    }}catch(e){console.error('landmarks hangar',e)}}

  /* ======================= JET BRIDGES ======================= */
  const gB=new GB();
  const cBr=col('#d7dadc'),cBr2=col('#c4c8cb'),cDk=col('#3a3f43'),cTyre=col('#1d1f21'),cLeg=col('#9aa1a6'),cBell=col('#2b2e31'),cRot=col('#cfd3d6');
  const brs=K('bridge').map(b=>b.p.filter((q,i,a)=>!i||len(sub(q,a[i-1]))>.3)).filter(p=>p.length>=2);
  const vkey=p=>Math.round(p[0]*.5)+','+Math.round(p[1]*.5);
  const vcount=new Map();for(const p of brs)for(const q of p){const k=vkey(q);vcount.set(k,(vcount.get(k)||0)+1)}
  const termD=p=>{let m=1e9;for(const t of terms){if(inside(p,t.P))return 0;m=Math.min(m,edgeD(p,t.P))}return m};
  const rotDone=new Set(),FL=4.5;
  const Mseg=(a,b)=>new THREE.Matrix4().makeRotationY(ang(sub(b,a))).setPosition(a[0],0,-a[1]);
  const put=(gb,geo,k,m,x,y,z,ry=0)=>gb.add(geo,k,new THREE.Matrix4().multiplyMatrices(m,M4(x,y,z,ry)));
  const winStrip=(m,L,z0,w,yb)=>{for(const s of [-1,1])gW.add(new THREE.BoxGeometry(.05,1.05,Math.max(.5,L)).translate(s*(w/2+.02),yb+1.55,z0-L/2),col('#ffffff'),m)};
  for(let p of brs){try{
    const sc=q=>termD(q)-(vcount.get(vkey(q))>1?1000:0);
    if(sc(p[p.length-1])<sc(p[0]))p=p.slice().reverse();
    const n=p.length;
    // fixed walkway segments up to the rotunda
    for(let i=0;i<n-2;i++){const a=p[i],b=p[i+1],L=len(sub(b,a));if(L<.5)continue;const m=Mseg(a,b);
      put(gB,new THREE.BoxGeometry(2.9,3.1,L+.4),cBr,m,0,FL+1.55,-L/2);
      put(gB,new THREE.BoxGeometry(3.05,.25,L+.4),cBr2,m,0,FL+3.15,-L/2);
      winStrip(m,L-1,-.5,2.9,FL);
      const st=i===0&&termD(a)<3?7:3;for(let s=st;s<L-2;s+=14){put(gB,new THREE.BoxGeometry(.5,FL,.5),cLeg,m,0,FL/2,-s);put(gB,new THREE.BoxGeometry(3,.45,.6),cLeg,m,0,FL-.2,-s)}
      if(i>0)put(gB,new THREE.CylinderGeometry(1.75,1.75,3.2,12),cBr,m,0,FL+1.6,0)}
    // rotunda
    const a=p[n-2],b=p[n-1],L=len(sub(b,a));if(L<3)continue;const m=Mseg(a,b);
    if(!rotDone.has(vkey(a))){rotDone.add(vkey(a));
      put(gB,new THREE.CylinderGeometry(2.6,2.6,3.6,16),cRot,m,0,FL+1.7,0);
      put(gB,new THREE.CylinderGeometry(2.75,2.75,.3,16),cBr2,m,0,FL+3.6,0);
      put(gB,new THREE.CylinderGeometry(.55,.7,FL-.1,10),cLeg,m,0,(FL-.1)/2,0);
      put(gB,new THREE.CylinderGeometry(1.1,1.1,.2,10),cLeg,m,0,.1,0)}
    // telescoping tunnel sections (inner smallest), cab at the aircraft end
    const s0=1.9,cabL=2.6,s1=L-cabL,T=s1-s0;
    const ns=T>22?3:T>9?2:1,sl=T/ns;
    for(let k=0;k<ns;k++){const w=2.75+.22*k,hh=2.75+.16*k,yb=FL-.08*k,z0=-(s0+sl*k-(k?.5:0)),Ls=sl+(k?.5:0)+(k===ns-1?.3:0);
      put(gB,new THREE.BoxGeometry(w,hh,Ls),k%2?cBr2:cBr,m,0,yb+hh/2,z0-Ls/2);
      put(gB,new THREE.BoxGeometry(w+.12,.18,.35),cBr2,m,0,yb+hh+.02,z0-Ls+.2);
      winStrip(m,Ls-.8,z0-.4,w,yb)}
    // cab (swung towards the aircraft door) and canopy bellows
    const sw=(hash(a[0]+':'+a[1]+':'+b[0])-.5)*.5,yb=FL-.08*(ns-1);
    const cm=new THREE.Matrix4().multiplyMatrices(m,M4(0,0,-s1-cabL/2+.2,sw));
    put(gB,new THREE.BoxGeometry(3.7,3.3,cabL),cBr,cm,0,yb+1.65,0);
    put(gB,new THREE.BoxGeometry(3.9,.2,cabL+.2),cBr2,cm,0,yb+3.35,0);
    put(gB,new THREE.BoxGeometry(3.4,3.0,.7),cBell,cm,0,yb+1.55,-cabL/2-.3);
    put(gB,new THREE.BoxGeometry(3.6,.6,.9),cDk,cm,0,yb-.2,-cabL/2+.2);
    for(const s of [-1,1])gW.add(new THREE.BoxGeometry(.05,1.2,cabL-.6).translate(s*1.88,yb+1.75,0),col('#ffffff'),cm);
    // drive column with wheel bogie under the outer section
    const zc=-(s1-2.6),lift=yb-1.2;
    for(const s of [-1,1]){put(gB,new THREE.BoxGeometry(.32,lift,.32),cLeg,m,s*.95,1.1+lift/2,zc);
      put(gB,new THREE.CylinderGeometry(.13,.13,lift*.8,6),cDk,m,s*.95,1.1+lift*.45,zc+.35)}
    put(gB,new THREE.BoxGeometry(2.8,.5,.7),cLeg,m,0,1.0,zc);
    put(gB,new THREE.BoxGeometry(.9,.55,1.8),cDk,m,0,.75,zc);
    put(gB,new THREE.BoxGeometry(2.2,.45,.45),cLeg,m,0,yb-.3,zc);
    const wh=new THREE.CylinderGeometry(.48,.48,.38,12).rotateZ(Math.PI/2);
    for(const s of [-1,1])for(const dz of [-.6,.6])put(gB,wh,cTyre,m,s*.65,.48,zc+dz);
  }catch(e){console.error('landmarks bridge',e)}}

  mk(gH,mats.hangar);mk(gD,mats.door);mk(gB,mats.bridge);mk(gW,mats.win,false);
  if(location.search.includes('dev'))console.log(`[landmarks] ${meshes.length} meshes, ${Math.round(tris/1000)}k triangles`);
  return {terminals,tower};
}
