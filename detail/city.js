// city detail module: the ~1,570 suburban buildings around CSMIA (Vile Parle, Andheri, Kurla, Santacruz).
// See detail/CONTRACT.md. One small typed-array geometry builder, everything merged into 7 meshes.
export function build(ctx){
  const t0=performance.now();
  const {THREE,hash,C3}=ctx;
  const ALL=ctx.K('bld');if(!ALL.length)return true;
  /* full detail for the buildings nearest the airfield (and the tallest); plain textured blocks beyond that budget */
  const NDET=(ctx.AP&&ctx.AP.cityDetail)||1e9;
  const byD=ALL.map(b=>{const c=ctx.cent(b.p);return[b,Math.hypot(c[0],c[1])-b.h*12]}).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  const recs=byD.slice(0,NDET),SIMPLE=byD.slice(NDET);
  if(SIMPLE.length){const geos=[];for(const b of SIMPLE){const k=b.p[0]+':'+b.p[1],small=b.h<9&&ctx.area(b.p)<160;
      const g=ctx.extr(b.p,b.h,ctx.pick(ctx.WALLS,k+'w'),small?ctx.pick(ctx.ROOFS.tin,k):ctx.pick(ctx.ROOFS.flat,k));if(g)geos.push(g)}
    if(geos.length){const m=new ctx.THREE.Mesh(ctx.mergeGeometries(geos),ctx.MAT.bld);m.castShadow=m.receiveShadow=true;ctx.G('city').add(m)}}
  const FL=3.3;

  /* ---------- colours (linear [r,g,b] for vertex colours) ---------- */
  const col=(h,m=1)=>{const c=C3(h);return[c.r*m,c.g*m,c.b*m]};
  const mul=(c,m)=>[c[0]*m,c[1]*m,c[2]*m];
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const pk=(a,r)=>a[Math.floor(r*a.length)%a.length];
  const JP=!!(ctx.AP&&ctx.AP.style==='jp'),WALL_JP=['#f2f0ea','#e9e5dc','#d9d6cf','#cfcac0','#e6dccb','#bfc3c4','#d8cdbd','#a9a49b','#efe8da','#c9c1b3','#b7ada0','#8f8b85'].map(h=>col(h));
  const WALL_RES=JP?WALL_JP:[...ctx.WALLS.map(c=>[c.r,c.g,c.b]),...['#e8d9c4','#d9c3a5','#c7cfc0','#e4c9b8','#cfd9e0','#ead7a3','#d6b9a8','#b9b6ad','#efe9dc','#d8cfc0'].map(h=>col(h))];
  const WALL_SLUM=JP?WALL_JP:['#d8c9a3','#9fc0d6','#e3b5aa','#bcd4a4','#e8d58f','#7fa7c4','#d9a5a0','#c2b49a','#9a978f','#a8c9b8','#e6c3d6','#c9a66b','#8fb3a3'].map(h=>col(h));
  const WALL_IND=['#cfcac0','#b8b9b5','#d9d2c2','#a9b0b4','#c4bfb2','#9ea6a3'].map(h=>col(h));
  const ACCENT=['#b5654a','#5a7fa3','#7d3b3b','#6c6f73','#8c7a5b','#3f6b5e','#c9a24a'].map(h=>col(h));
  const ROOF_FLAT=[...ctx.ROOFS.flat.map(c=>[c.r,c.g,c.b]),col('#d8d5cc'),col('#cfccc3'),col('#8f5a46'),col('#6f6c66')];
  const TIN=['#7d5a40','#9da3a6','#a9a59b','#b3afa4','#3f6f9e','#6e6a62','#7e3f32','#8c8a83','#6f5a48','#55707f'].map(h=>col(h,1.12));
  const TARP=['#2d6aa8','#3576b5','#24588d','#1f4f86','#4a86c2','#c8c8c0','#3b7a57','#c76b2a'].map(h=>col(h));
  const TANK=[['#1b1c1e',.55],['#24589a',.2],['#e6e2d6',.12],['#3d6b48',.07],['#d9c27a',.06]].map(([h,w])=>[col(h),w]);
  const AWN=['#b8352a','#2e7d32','#1f5fa8','#e0a526','#d35400','#6d4c41','#7b8a8f','#efe6cf','#00838f','#8e2449'].map(h=>col(h));
  const tankCol=r=>{let a=0;for(const [c,w] of TANK){a+=w;if(r<a)return c}return TANK[0][0]};
  const DARK=col('#2b2a28'),PLINTH=col('#77736b'),SOFFIT=col('#6d6a63'),METAL=col('#b8bdc0'),WHITE=col('#e9e7e0'),DOOR=col('#4a3b30');

  /* ---------- textures and materials ---------- */
  const canv=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
  const tex=(c,mx,my)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.repeat.set(1/mx,1/my);return t};
  /* older walk-up facade: same 3 m x 3.3 m bay grid as FAC (blank bay at i=0, j=7), windows with grilles, sunshades, AC boxes, monsoon streaks */
  const OLD=(()=>{const r=ctx.rng(907),wc=canv(512,512),lc=canv(512,512),w=wc.getContext('2d'),l=lc.getContext('2d');
    w.fillStyle='#fff';w.fillRect(0,0,512,512);l.fillStyle='#000';l.fillRect(0,0,512,512);
    ctx.grain(w,512,512,r,9000,['#e4e0d6','#ffffff','#d2cec4'],.35,2);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){if(i===0&&j===7)continue;const x0=i*64,y0=j*64;
      const ww=Math.round(64*(.42+r()*.18)),hh=Math.round(64*(.38+r()*.08)),wx=x0+(64-ww)/2|0,wy=y0+20;
      w.fillStyle='#e7e3da';w.fillRect(wx-3,wy-3,ww+6,hh+6);
      w.fillStyle=r()<.5?'#3a434b':'#4b545b';w.fillRect(wx,wy,ww,hh);
      w.fillStyle='rgba(255,255,255,.14)';w.fillRect(wx,wy,ww*.4,hh);
      if(r()<.65){w.strokeStyle=r()<.5?'#cfcabf':'#8a8a86';w.lineWidth=1.3;w.beginPath();for(let x=wx+4;x<wx+ww;x+=5){w.moveTo(x,wy);w.lineTo(x,wy+hh)}
        w.moveTo(wx,wy+hh*.35);w.lineTo(wx+ww,wy+hh*.35);w.moveTo(wx,wy+hh*.7);w.lineTo(wx+ww,wy+hh*.7);w.stroke()}
      w.fillStyle='rgba(40,36,30,.38)';w.fillRect(wx-6,wy-9,ww+12,5);w.fillStyle='rgba(255,255,255,.55)';w.fillRect(wx-6,wy-10,ww+12,1.5);
      w.fillStyle='rgba(60,55,45,.22)';w.fillRect(wx-3,wy+hh+3,ww+6,3);
      if(r()<.2){const ax=r()<.5?wx-17:wx+ww+3;w.fillStyle='#dedbd3';w.fillRect(ax,wy+hh-12,14,11);w.fillStyle='#8e8c86';for(let k=0;k<4;k++)w.fillRect(ax+2,wy+hh-10+k*2.5,10,1)}
      for(let k=0;k<3;k++)if(r()<.55){const sx=x0+r()*60,sw=2+r()*6,sl=18+r()*40,sy=wy+hh+4;const g=w.createLinearGradient(0,sy,0,Math.min(y0+64,sy+sl));
        g.addColorStop(0,'rgba(58,52,44,.22)');g.addColorStop(1,'rgba(58,52,44,0)');w.fillStyle=g;w.fillRect(sx,sy,sw,Math.min(y0+64,sy+sl)-sy)}
      if(r()<.42){l.fillStyle=r()<.72?'#ffcf8a':'#e9f0ff';l.fillRect(wx,wy,ww,hh)}}
    w.fillStyle='#fff';w.fillRect(0,448,64,64);
    return{wall:tex(wc,24,26.4),lit:tex(lc,24,26.4)}})();
  /* ground-floor shopfronts: 8 bays of 4 m in 32 m x 4 m; shutters, open shops, glass fronts, plain fascia boards (no text) */
  const SHOP=(()=>{const r=ctx.rng(733),W=1024,H=128,wc=canv(W,H),lc=canv(W,H),w=wc.getContext('2d'),l=lc.getContext('2d');
    w.fillStyle='#e6e0d3';w.fillRect(0,0,W,H);l.fillStyle='#000';l.fillRect(0,0,W,H);
    const FAS=['#c0392b','#1f5fa8','#2e7d32','#e0a526','#f2efe6','#6a1b9a','#d35400','#1b1b1b','#00838f','#f5f5f5','#b71c1c'];
    const GOODS=['#d94f3d','#f2c94c','#2d9cdb','#27ae60','#f2994a','#eb5757','#9b51e0','#ffffff','#56ccf2','#6fcf97'];
    for(let i=0;i<8;i++){const x0=i*128,top=35,t=r();
      if(t<.42){w.fillStyle=pk(['#8d9396','#7f8a8c','#5d7464','#566e8a','#9a8f7c','#a4a7a6'],r());w.fillRect(x0+8,top,112,93);
        w.fillStyle='rgba(0,0,0,.22)';for(let y=top+2;y<128;y+=3)w.fillRect(x0+8,y,112,1);w.fillStyle='rgba(255,255,255,.12)';for(let y=top+3;y<128;y+=6)w.fillRect(x0+8,y,112,1);
        w.fillStyle='#3a3a3a';w.fillRect(x0+56,122,16,3)}
      else if(t<.8){w.fillStyle='#2e2925';w.fillRect(x0+8,top,112,93);l.fillStyle='#ffd9a0';l.fillRect(x0+8,top,112,93);
        for(let s=0;s<4;s++){const y=top+8+s*17;w.fillStyle='#6b5a48';w.fillRect(x0+10,y+12,108,2);for(let x=x0+12;x<x0+116;x+=4+r()*5){w.fillStyle=pk(GOODS,r());const gh=5+r()*7;w.fillRect(x,y+12-gh,2+r()*4,gh)}}
        w.fillStyle='#bfb6a6';w.fillRect(x0+20,108,88,20);w.fillStyle='#8f877a';w.fillRect(x0+20,108,88,3)}
      else{const g=w.createLinearGradient(0,top,0,128);g.addColorStop(0,'#7f98a6');g.addColorStop(1,'#4b6170');w.fillStyle=g;w.fillRect(x0+8,top,112,93);
        w.fillStyle='rgba(255,255,255,.16)';w.beginPath();w.moveTo(x0+20,top);w.lineTo(x0+60,top);w.lineTo(x0+30,128);w.lineTo(x0+8,128);w.fill();
        w.fillStyle='#c9ccce';for(const x of[8,64,118])w.fillRect(x0+x,top,3,93);l.fillStyle='#fff1d6';l.fillRect(x0+11,top,53,93);l.fillRect(x0+67,top,51,93)}
      const fc=pk(FAS,r());w.fillStyle=fc;w.fillRect(x0+6,14,116,20);w.fillStyle='rgba(255,255,255,.35)';w.fillRect(x0+6,14,116,2);w.fillStyle='rgba(0,0,0,.25)';w.fillRect(x0+6,32,116,2);
      if(r()<.55){l.fillStyle=fc;l.fillRect(x0+6,14,116,20)}
      w.fillStyle='#d3cdc0';w.fillRect(x0,14,6,114);w.fillRect(x0+122,14,6,114);w.fillStyle='#8b857a';w.fillRect(x0,124,W,4)}
    ctx.grain(w,W,H,r,5000,['#000','#fff'],.08,1.5);
    return{wall:tex(wc,32,4),lit:tex(lc,32,4)}})();
  /* roof slabs: weathered concrete, waterproofing patches, black monsoon algae, cracks */
  const ROOFTX=ctx.ctex(512,512,(x,W,H)=>{const r=ctx.rng(4242);x.fillStyle='#f0efec';x.fillRect(0,0,W,H);
    ctx.blot(x,W,H,r,40,'#000',.08,70);ctx.blot(x,W,H,r,70,'#2c2a26',.12,18);ctx.blot(x,W,H,r,25,'#fff',.15,50);
    for(let i=0;i<14;i++){x.fillStyle=`rgba(${r()<.5?'255,255,255':'60,58,54'},${.08+r()*.1})`;x.fillRect(r()*W,r()*H,20+r()*90,20+r()*90)}
    x.strokeStyle='rgba(40,38,34,.25)';x.lineWidth=1;for(let i=0;i<10;i++){x.beginPath();let px=r()*W,py=r()*H;x.moveTo(px,py);for(let k=0;k<6;k++){px+=(r()-.5)*50;py+=(r()-.5)*50;x.lineTo(px,py)}x.stroke()}
    ctx.grain(x,W,H,r,30000,['#000','#fff','#8a8378'],.12,1.6)},[26,26]);
  const M=ctx.M;
  const mOld=M(0xffffff,{map:OLD.wall,vertexColors:true,emissiveMap:OLD.lit,emissive:0xffffff,emissiveIntensity:0,roughness:.9});
  const mShop=M(0xffffff,{map:SHOP.wall,vertexColors:true,emissiveMap:SHOP.lit,emissive:0xffffff,emissiveIntensity:0,roughness:.7});
  const mGlass=M(0xffffff,{map:ctx.GLASS.wall,vertexColors:true,emissiveMap:ctx.GLASS.lit,emissive:0xffffff,emissiveIntensity:0,metalness:.35,roughness:.3});
  const mRoof=M(0xffffff,{map:ROOFTX,vertexColors:true,roughness:.95});
  const mTin=M(0xffffff,{map:ctx.CORR,vertexColors:true,metalness:.3,roughness:.6});
  const mClut=M(0xffffff,{vertexColors:true,roughness:.7});
  ctx.onNight(v=>{mOld.emissiveIntensity=v?.85:0;mShop.emissiveIntensity=v?1.1:0;mGlass.emissiveIntensity=v?.9:0});

  /* ---------- geometry builder: flat-shaded convex faces into growable typed arrays ---------- */
  class GB{
    constructor(uvm){this.cap=16384;this.n=0;this.uvm=uvm;this.P=new Float32Array(this.cap*3);this.N=new Float32Array(this.cap*3);this.C=new Float32Array(this.cap*3);this.U=new Float32Array(this.cap*2)}
    grow(){this.cap*=2;const g=(a,s)=>{const b=new Float32Array(this.cap*s);b.set(a);return b};this.P=g(this.P,3);this.N=g(this.N,3);this.C=g(this.C,3);this.U=g(this.U,2)}
    v(p,nx,ny,nz,c){if(this.n===this.cap)this.grow();const i=this.n++,j=i*3,k=i*2;
      this.P[j]=p[0];this.P[j+1]=p[1];this.P[j+2]=p[2];this.N[j]=nx;this.N[j+1]=ny;this.N[j+2]=nz;this.C[j]=c[0];this.C[j+1]=c[1];this.C[j+2]=c[2];
      if(p.length>3){this.U[k]=p[3];this.U[k+1]=p[4]}else if(this.uvm){this.U[k]=p[0];this.U[k+1]=-p[2]}else{this.U[k]=1.5;this.U[k+1]=1.65}}
    /* planar convex polygon; (hx,hy,hz) says which side faces out; c is one colour or one per vertex */
    f(vs,hx,hy,hz,c){let nx=0,ny=0,nz=0;const n=vs.length;
      for(let i=0;i<n;i++){const a=vs[i],b=vs[(i+1)%n];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])}
      const l=Math.hypot(nx,ny,nz);if(l<1e-9)return;nx/=l;ny/=l;nz/=l;
      const fl=nx*hx+ny*hy+nz*hz<0;if(fl){nx=-nx;ny=-ny;nz=-nz}
      const per=Array.isArray(c[0]);
      for(let i=1;i<n-1;i++){const b=fl?i+1:i,d=fl?i:i+1;this.v(vs[0],nx,ny,nz,per?c[0]:c);this.v(vs[b],nx,ny,nz,per?c[b]:c);this.v(vs[d],nx,ny,nz,per?c[d]:c)}}
    geo(){const g=new THREE.BufferGeometry(),n=this.n;g.setAttribute('position',new THREE.BufferAttribute(this.P.slice(0,n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(this.N.slice(0,n*3),3));
      g.setAttribute('color',new THREE.BufferAttribute(this.C.slice(0,n*3),3));g.setAttribute('uv',new THREE.BufferAttribute(this.U.slice(0,n*2),2));g.computeBoundingSphere();return g}
  }
  const bA=new GB(0),bB=new GB(0),bG=new GB(0),bShop=new GB(0),bRoof=new GB(1),bTin=new GB(0),bC=new GB(0);
  /* oriented box: centre (cx,cz), long axis (ux,uz), w along it, d across, y0..y1; skip bits 1:-p 2:+u 4:+p 8:-u, 16 adds a bottom */
  const box=(b,cx,cz,ux,uz,w,d,y0,y1,c,top,skip=0)=>{const px=-uz,pz=ux,hw=w/2,hd=d/2;
    const P=(su,sp,y)=>[cx+ux*hw*su+px*hd*sp,y,cz+uz*hw*su+pz*hd*sp];
    const a=P(-1,-1,y0),bb=P(1,-1,y0),cc=P(1,1,y0),dd=P(-1,1,y0),e=P(-1,-1,y1),f=P(1,-1,y1),g=P(1,1,y1),h=P(-1,1,y1);
    b.f([e,f,g,h],0,1,0,top||c);
    if(!(skip&1))b.f([a,bb,f,e],-px,0,-pz,c);if(!(skip&2))b.f([bb,cc,g,f],ux,0,uz,c);
    if(!(skip&4))b.f([cc,dd,h,g],px,0,pz,c);if(!(skip&8))b.f([dd,a,e,h],-ux,0,-uz,c);if(skip&16)b.f([a,bb,cc,dd],0,-1,0,c)};
  /* smooth-sided cylinder (water tank) with a low dome */
  const cyl=(b,cx,cz,y0,r,h,seg,c,top,dome=0)=>{const y1=y0+h,ring=[];for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2;ring.push([Math.cos(a),Math.sin(a)])}
    for(let i=0;i<seg;i++){const p=ring[i],q=ring[i+1];const A=[cx+p[0]*r,y0,cz+p[1]*r],B=[cx+q[0]*r,y0,cz+q[1]*r],Cq=[cx+q[0]*r,y1,cz+q[1]*r],D=[cx+p[0]*r,y1,cz+p[1]*r];
      /* ring runs clockwise seen from above (x east, z south), so A,D,C / A,C,B face outwards */
      b.v(A,p[0],0,p[1],c);b.v(D,p[0],0,p[1],c);b.v(Cq,q[0],0,q[1],c);b.v(A,p[0],0,p[1],c);b.v(Cq,q[0],0,q[1],c);b.v(B,q[0],0,q[1],c)}
    const apex=[cx,y1+dome,cz];for(let i=0;i<seg;i++){const p=ring[i],q=ring[i+1];b.f([[cx+p[0]*r,y1,cz+p[1]*r],[cx+q[0]*r,y1,cz+q[1]*r],apex],0,1,0,top||c)}};

  /* ---------- polygon helpers (world x,z) ---------- */
  const pip=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  const segD=(x,z,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;let t=l?((x-ax)*dx+(z-az)*dz)/l:0;t=t<0?0:t>1?1:t;return Math.hypot(x-ax-dx*t,z-az-dz*t)};
  const edgeD=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],d=segD(x,z,a[0],a[1],b[0],b[1]);if(d<m)m=d}return m};
  const sArea=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
  const edgesOf=(P,sg)=>{let U=0;return P.map((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1e-6;
    const e={a,b,L,dx:dx/L,dz:dz/L,nx:sg*dz/L,nz:-sg*dx/L,U};U+=L;return e})};
  const inset=(P,E,t)=>P.map((p,i)=>{const e1=E[(i-1+P.length)%P.length],e2=E[i],dn=Math.max(.35,1+e1.nx*e2.nx+e1.nz*e2.nz);return[p[0]-(e1.nx+e2.nx)*t/dn,p[1]-(e1.nz+e2.nz)*t/dn]});
  const triOf=P=>{try{return THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[])}catch{return[]}};
  const slab=(b,P,T,y,c)=>{for(const t of T)b.f([[P[t[0]][0],y,P[t[0]][1]],[P[t[1]][0],y,P[t[1]][1]],[P[t[2]][0],y,P[t[2]][1]]],0,1,0,c)};

  /* ---------- spatial grids: buildings (neighbour test) and roads (street-facing shops) ---------- */
  const CS=40,gk=(i,j)=>(i+3000)*8192+(j+3000),BG=new Map(),RG=new Map();
  const gadd=(M,x0,z0,x1,z1,v)=>{for(let i=Math.floor(x0/CS);i<=Math.floor(x1/CS);i++)for(let j=Math.floor(z0/CS);j<=Math.floor(z1/CS);j++){const k=gk(i,j);let a=M.get(k);if(!a)M.set(k,a=[]);a.push(v)}};
  const BL=[];
  for(const r of recs){const pts=[];for(let i=0;i<r.p.length-1;i++){const x=r.p[i][0],z=-r.p[i][1],l=pts[pts.length-1];if(!l||Math.hypot(x-l[0],z-l[1])>.05)pts.push([x,z])}
    while(pts.length>2&&Math.hypot(pts[0][0]-pts[pts.length-1][0],pts[0][1]-pts[pts.length-1][1])<.05)pts.pop();
    if(pts.length<3)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of pts){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
    const o={r,pts,x0,x1,z0,z1,id:BL.length};BL.push(o);gadd(BG,x0,z0,x1,z1,o)}
  const occupied=(x,z,self)=>{const a=BG.get(gk(Math.floor(x/CS),Math.floor(z/CS)));if(!a)return false;
    for(const o of a)if(o!==self&&x>=o.x0&&x<=o.x1&&z>=o.z0&&z<=o.z1&&pip(o.pts,x,z))return true;return false};
  for(const r of ctx.K('road')){if(r.br||(r.ly|0)>0||/^m/.test(r.c||''))continue;
    for(let i=0;i<r.p.length-1;i++){const s=[r.p[i][0],-r.p[i][1],r.p[i+1][0],-r.p[i+1][1]];gadd(RG,Math.min(s[0],s[2]),Math.min(s[1],s[3]),Math.max(s[0],s[2]),Math.max(s[1],s[3]),s)}}
  const nearRoad=(x,z,rad)=>{for(let i=Math.floor((x-rad)/CS);i<=Math.floor((x+rad)/CS);i++)for(let j=Math.floor((z-rad)/CS);j<=Math.floor((z+rad)/CS);j++){const a=RG.get(gk(i,j));if(!a)continue;
    for(const s of a)if(segD(x,z,s[0],s[1],s[2],s[3])<rad)return true}return false};

  /* ---------- wall quad along edge e between heights (per end: y0a,y0b bottom; y1a,y1b top) ---------- */
  const wq=(b,e,t0,t1,y0a,y0b,y1a,y1b,cb,ct,uv)=>{const ax=e.a[0]+e.dx*t0,az=e.a[1]+e.dz*t0,bx=e.a[0]+e.dx*t1,bz=e.a[1]+e.dz*t1;
    if(y1a-y0a<.01&&y1b-y0b<.01)return;
    const u0=e.U+t0,u1=e.U+t1;
    const vs=uv?[[ax,y0a,az,u0,y0a],[bx,y0b,bz,u1,y0b],[bx,y1b,bz,u1,y1b],[ax,y1a,az,u0,y1a]]:[[ax,y0a,az],[bx,y0b,bz],[bx,y1b,bz],[ax,y1a,az]];
    b.f(vs,e.nx,0,e.nz,[cb,cb,ct,ct])};
  /* parapet ring on top of a flat roof at y */
  const parapet=(b,P,E,y,ph,t,cOut,cIn,cTop)=>{const I=inset(P,E,t),n=P.length;
    for(let i=0;i<n;i++){const e=E[i],a=P[i],c=P[(i+1)%n],ia=I[i],ib=I[(i+1)%n];if(e.L<.05)continue;
      b.f([[a[0],y,a[1]],[c[0],y,c[1]],[c[0],y+ph,c[1]],[a[0],y+ph,a[1]]],e.nx,0,e.nz,[mul(cOut,.92),mul(cOut,.92),cOut,cOut]);
      b.f([[ia[0],y,ia[1]],[ib[0],y,ib[1]],[ib[0],y+ph,ib[1]],[ia[0],y+ph,ia[1]]],-e.nx,0,-e.nz,cIn);
      b.f([[a[0],y+ph,a[1]],[c[0],y+ph,c[1]],[ib[0],y+ph,ib[1]],[ia[0],y+ph,ia[1]]],0,1,0,cTop)}};
  /* random free spot inside polygon P, at least m from its edges and clear of earlier items */
  const spot=(P,R,m,rad,used,x0,x1,z0,z1,tries=14)=>{for(let k=0;k<tries;k++){const x=x0+(x1-x0)*R(),z=z0+(z1-z0)*R();
      if(!pip(P,x,z)||edgeD(P,x,z)<m+rad)continue;let ok=true;for(const u of used)if(Math.hypot(u[0]-x,u[1]-z)<u[2]+rad+.25){ok=false;break}
      if(ok){used.push([x,z,rad]);return[x,z]}}return null};
  const boxIn=(P,cx,cz,ux,uz,w,d,m)=>{const px=-uz,pz=ux;for(const su of[-1,1])for(const sp of[-1,1]){const x=cx+ux*w/2*su+px*d/2*sp,z=cz+uz*w/2*su+pz*d/2*sp;if(!pip(P,x,z)||edgeD(P,x,z)<m)return false}return true};

  /* ---------- rooftop clutter ---------- */
  const tank=(b,x,z,y,R,big)=>{const r=(big?.75:.55)+R()*.3,h=(big?1.4:1.1)+R()*.5;const c=tankCol(R());
    const st=R()<.2;if(st)box(b,x,z,1,0,r*2+.2,r*2+.2,y,y+.35,col('#8d8a83'));const yy=y+(st?.35:0);
    cyl(b,x,z,yy,r,h,8,c,mul(c,1.12),.18)};
  const dish=(b,x,z,y,R)=>{const r=.45+R()*.35,a=R()*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a);
    box(b,x,z,1,0,.08,.08,y,y+1.1,METAL);const cx=x+dx*.1,cz=z+dz*.1,cy=y+1.1+r*.6;const ring=[];
    for(let i=0;i<6;i++){const t=i/6*Math.PI*2,ox=Math.cos(t)*r,oy=Math.sin(t)*r;ring.push([cx-dz*ox+dx*.18,cy+oy*.8,cz+dx*ox+dz*.18])}
    b.f(ring,dx,.3,dz,WHITE);b.f(ring.slice().reverse(),-dx,-.3,-dz,mul(WHITE,.8))};
  const mast=(b,x,z,y,R,lit)=>{const h=8+R()*6;box(b,x,z,1,0,2.6,2.2,y,y+2.4,col('#d9d8d2'),col('#bfbeb8'));
    for(let k=0;k<3;k++){const s=.7-k*.17;box(b,x+2.2,z,1,0,s,s,y+k*h/3,y+(k+1)*h/3,METAL)}
    for(let k=0;k<3;k++){const a=k/3*Math.PI*2,ax=Math.cos(a),az=Math.sin(a);box(b,x+2.2+ax*.45,z+az*.45,-az,ax,.35,.12,y+h-1.8,y+h-.1,WHITE)}
    if(lit)ctx.light('r',[x+2.2,-z],y+h+.3)};
  const vent=(b,x,z,y)=>{cyl(b,x,z,y,.32,.55,6,col('#c9cdd0'),col('#e2e5e6'),.2)};

  /* ---------- per building ---------- */
  const isHotel=/sahara|hilton|hotel|corporate|business|tech|trade|towers?\b/i,isInd=/industr|udyog|estate|engineer|works|factory|godown|warehouse|compan|pvt|private|limited|\bltd/i,isHous=/chs|hsg|soc|society|apart|apt|niwas|bhavan|sadan|co-?op|heights|residen/i;
  const stats={res:0,slum:0,ind:0,glass:0,bung:0,shops:0,balc:0,stilt:0,setback:0,tanks:0};
  for(const o of BL){
    const {r,pts}=o,h=Math.max(2.5,r.h||6),key=pts[0][0].toFixed(1)+':'+pts[0][1].toFixed(1),hs=s=>hash(key+s);
    const R=ctx.rng(Math.floor(hs('seed')*2147483647));
    const s=sArea(pts),A=Math.abs(s),sg=s>0?1:-1,E=edgesOf(pts,sg),n=pts.length,T=triOf(pts);
    let cx=0,cz=0;for(const p of pts){cx+=p[0];cz+=p[1]}cx/=n;cz/=n;
    let le=E[0];for(const e of E)if(e.L>le.L)le=e;const ux=le.dx,uz=le.dz,px=-uz,pz=ux;
    let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of pts){const u=p[0]*ux+p[1]*uz,v=p[0]*px+p[1]*pz;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
    const rect=A/((u1-u0)*(v1-v0)||1),name=r.name||'';
    let kind='res';
    if(h>=24&&A>900&&(isHotel.test(name)||(!name&&h>=30&&A>1400&&hs('g')<.35))&&!/maratha/i.test(name))kind='glass';
    else if(h<16&&!isHous.test(name)&&(isInd.test(name)||(A>1500&&h<13)))kind='ind';
    else if(JP&&h<11&&A<450)kind=rect>.72?'bung':'res';
    else if((h<9.5&&A<300)||(h<5.5&&A<700))kind='slum';
    else if(h<10&&A>=90&&A<450&&rect>.86&&hs('bung')<.3)kind='bung';
    stats[kind]++;
    const sel=kind==='slum'?WALL_SLUM:kind==='ind'?WALL_IND:WALL_RES;
    let W=mul(pk(sel,hs('w')),.88+hs('d')*.12);if(/maratha/i.test(name))W=col('#c8a27c');
    const fb=kind==='glass'?bG:kind==='slum'||kind==='ind'?bB:(h>=20?(hs('f')<.7?bA:bB):(hs('f')<.7?bB:bA));
    const sb=fb===bG?bA:fb;
    const Wd=mul(W,.86),Wpar=mul(W,.8);
    const used=[];

    /* roof form */
    let roofForm='flat',topY=null,rise=0;
    if(kind==='slum'){const t=hs('roof');roofForm=t<.55?'tin':t<.85?'sheets':'flat'}
    else if(kind==='bung')roofForm='gable';
    if(roofForm==='tin'){rise=.35+R()*.5;const dir=R()<.5?1:-1;topY=(x,z)=>{const v=(x*px+z*pz-v0)/((v1-v0)||1);return h+rise*(dir>0?v:1-v)}}

    /* setback: upper storeys stepped in on some tall towers */
    let hTop=h,upper=null;
    if((kind==='res'||kind==='glass')&&h>=28&&A>250&&hs('sb')<.4){const k=.72+R()*.12,h1=Math.max(FL*4,Math.round(h*(.6+R()*.15)/FL)*FL);
      const U=pts.map(p=>[cx+(p[0]-cx)*k,cz+(p[1]-cz)*k]);if(h1<h-FL*2&&U.every(p=>pip(pts,p[0],p[1])&&edgeD(pts,p[0],p[1])>1.5)){upper=U;hTop=h1;stats.setback++}}

    /* ground floor: shops on street-facing edges, or open stilt parking */
    const shopE=new Array(n).fill(false);let shops=false,stilt=false;
    if(kind==='res'&&h>=6&&h<=48&&A>=70&&A<=3000&&hs('shop')<.55){for(let i=0;i<n;i++){const e=E[i];if(e.L<3.5)continue;const mx=(e.a[0]+e.b[0])/2,mz=(e.a[1]+e.b[1])/2;
      if(!occupied(mx+e.nx*1.5,mz+e.nz*1.5,o)&&nearRoad(mx+e.nx*6,mz+e.nz*6,13)){shopE[i]=true;shops=true}}if(shops)stats.shops++}
    let SI=null;
    if(!shops&&kind==='res'&&h>=12&&A>=150&&A<=1800&&hs('stilt')<.4){SI=inset(pts,E,1.1);const sa=sArea(SI);if(Math.sign(sa)===sg&&Math.abs(sa)>A*.45&&SI.every(p=>pip(pts,p[0],p[1]))){stilt=true;stats.stilt++}else SI=null}

    /* walls */
    const g0=kind==='slum'?0:stilt?FL:.45;
    for(let i=0;i<n;i++){const e=E[i];if(e.L<.02)continue;
      const ya=topY?topY(e.a[0],e.a[1]):hTop,yb=topY?topY(e.b[0],e.b[1]):hTop;
      let base=g0;
      if(shopE[i]){wq(bShop,e,0,e.L,0,0,4,4,[1,1,1],[1,1,1],true);base=4}
      else if(kind!=='slum'&&!stilt)wq(sb,e,0,e.L,0,0,g0,g0,PLINTH,mul(PLINTH,1.08),false);
      if(fb===bB&&kind!=='slum'&&hTop-base>4){const gy=hTop-1.4;wq(fb,e,0,e.L,base,base,gy,gy,mul(W,.84),W,true);wq(fb,e,0,e.L,gy,gy,ya,yb,W,mul(W,.8),true)}
      else wq(fb,e,0,e.L,base,base,ya,yb,fb===bG?W:mul(W,.86),W,true)}
    if(stilt){const SE=edgesOf(SI,sg);
      for(let i=0;i<n;i++){const e=SE[i];wq(sb,e,0,e.L,0,0,FL,FL,mul(DARK,1.2),DARK,false);
        const a=pts[i],c=pts[(i+1)%n],ia=SI[i],ib=SI[(i+1)%n];sb.f([[a[0],FL,a[1]],[c[0],FL,c[1]],[ib[0],FL,ib[1]],[ia[0],FL,ia[1]]],0,-1,0,SOFFIT);
        const oe=E[i],k=Math.max(1,Math.round(oe.L/5));for(let j=0;j<k;j++){const t=j/k*oe.L;const x=oe.a[0]+oe.dx*t-oe.nx*.25+oe.dx*(j?0:.25),z=oe.a[1]+oe.dz*t-oe.nz*.25+oe.dz*(j?0:.25);
          box(sb,x,z,oe.dx,oe.dz,.5,.5,0,FL,mul(W,.9))}}
      slab(sb,SI,triOf(SI),.03,col('#5c5a55'))}

    /* top storeys of a setback tower */
    let RP=pts,RE=E,RT=T,top=hTop;
    if(upper){const UE=edgesOf(upper,sg);
      slab(bRoof,pts,T,hTop,pk(ROOF_FLAT,hs('rf')));parapet(sb,pts,E,hTop,1.1,.22,Wpar,mul(W,.7),mul(W,.95));
      for(const e of UE)wq(fb,e,0,e.L,hTop,hTop,h,h,fb===bG?W:mul(W,.9),W,true);
      for(let k=0;k<4;k++){const p=spot(pts,R,.6,.8,used,o.x0,o.x1,o.z0,o.z1);if(p&&!pip(upper,p[0],p[1])&&edgeD(upper,p[0],p[1])>1)tank(bC,p[0],p[1],hTop,R)}
      RP=upper;RE=UE;RT=T;top=h}

    /* roofs */
    const rx0=Math.min(...RP.map(p=>p[0])),rx1=Math.max(...RP.map(p=>p[0])),rz0=Math.min(...RP.map(p=>p[1])),rz1=Math.max(...RP.map(p=>p[1]));
    if(roofForm==='tin'){const ov=.35,c=pk(TIN,hs('tin')),Cn=[[u0-ov,v0-ov],[u1+ov,v0-ov],[u1+ov,v1+ov],[u0-ov,v1+ov]].map(([u,v])=>{const x=u*ux+v*px,z=u*uz+v*pz;return[x,topY(x,z),z,u,v]});
      const up=Cn.map(p=>[p[0],p[1]+.06,p[2],p[3],p[4]]);bTin.f(up,0,1,0,c);bTin.f(Cn,0,-1,0,mul(c,.6));
      for(let k=0;k<4;k++){const a=up[k],b=up[(k+1)%4],a0=Cn[k],b0=Cn[(k+1)%4];const ex=(a[0]+b[0])/2-cx,ez=(a[2]+b[2])/2-cz;bTin.f([a0,b0,b,a],ex,0,ez,mul(c,.7))}
      const np=R()<.6?1+(R()*2|0):0;for(let k=0;k<np;k++){const pu=u0+(u1-u0)*(.15+R()*.55),pv=v0+(v1-v0)*(.1+R()*.5),pw=1.2+R()*2,pd=1+R()*1.8,pc=R()<.5?pk(TARP,R()):pk(TIN,R());
        const q=[[pu,pv],[pu+pw,pv],[pu+pw,pv+pd],[pu,pv+pd]].map(([u,v])=>{const x=u*ux+v*px,z=u*uz+v*pz;return[x,topY(x,z)+.1+k*.02,z,u,v]});(pc[2]>pc[0]*1.3?bC:bTin).f(q,0,1,0,pc)}
      for(let k=0;k<1+(R()*3|0);k++){const u=u0+(u1-u0)*R(),v=v0+(v1-v0)*R(),x=u*ux+v*px,z=u*uz+v*pz;if(pip(pts,x,z))cyl(bC,x,z,topY(x,z)+.06,.28,.14,5,col('#1d1d1d'),col('#2a2a2a'))}
      if(R()<.25){const p=spot(pts,R,.3,.55,used,o.x0,o.x1,o.z0,o.z1);if(p){stats.tanks++;tank(bC,p[0],p[1],topY(p[0],p[1])+.06,R)}}}
    else if(roofForm==='gable'){const ov=.45,span=v1-v0,rz=Math.min(3.5,span*.32),vm=(v0+v1)/2,c=col(pk(JP?['#4b5059','#3b4451','#5d6168','#2f3337','#6b4d3e','#545a52']:['#a5553a','#9a4b33','#b0623f','#8c4a36'],hs('tile')));
      const P=(u,v,y)=>[u*ux+v*px,y,u*uz+v*pz];const sl=rz/(span/2),ye=h-ov*sl;
      for(const s of[-1,1]){const ve=s<0?v0-ov:v1+ov;bRoof.f([P(u0-ov,ve,ye),P(u1+ov,ve,ye),P(u1+ov,vm,h+rz),P(u0-ov,vm,h+rz)],px*s,1,pz*s,[c,c,mul(c,1.08),mul(c,1.08)]);
        sb.f([P(s<0?u0:u1,v0,h),P(s<0?u0:u1,v1,h),P(s<0?u0:u1,vm,h+rz)],ux*s,0,uz*s,W)}
      slab(sb,pts,T,h-.02,Wd)}
    else{
      const flatC=kind==='ind'?null:roofForm==='sheets'?pk([...ctx.ROOFS.flat.map(c=>[c.r,c.g,c.b])],hs('rf')):pk(ROOF_FLAT,hs('rf'));
      if(kind==='ind'){const c=pk(['#8f969a','#7d8a92','#a3a39c','#6f7f8c','#8b7d6b','#9aa0a0','#5f7f95'].map(x=>col(x)),hs('rf'));
        for(const t of RT)bTin.f(t.map(i=>[RP[i][0],top,RP[i][1],RP[i][0]*px+RP[i][1]*pz,RP[i][0]*ux+RP[i][1]*uz]),0,1,0,c)}
      else slab(bRoof,RP,RT,top,flatC);
      const pH=kind==='slum'?(R()<.5?.45:0):kind==='glass'?1.4:h>=6?.9+R()*.3:0;
      const crown=kind==='res'&&top>=25&&!upper&&hs('crown')<.45;
      if(pH>0)parapet(kind==='glass'?bA:sb,RP,RE,top,crown?2.2:pH,.22,crown?pk(ACCENT,hs('ac')):kind==='glass'?col('#9aa0a4'):Wpar,mul(W,.7),kind==='glass'?col('#b6bbbe'):mul(W,.95));
      if(roofForm==='sheets'){const ns=2+(R()*3|0);for(let k=0;k<ns;k++){const p=spot(pts,R,-.2,.6,[],o.x0,o.x1,o.z0,o.z1);if(!p)continue;
        const a=Math.atan2(uz,ux)+(R()-.5)*.6,ax=Math.cos(a),az=Math.sin(a),w=1.6+R()*2.4,d=1.2+R()*2,yb=h+.06+k*.03,lift=.08+R()*.25,tc=R()<.55;const c=tc?pk(TARP,R()):pk(TIN,R());
        const q=[[-1,-1,0],[1,-1,0],[1,1,lift],[-1,1,lift]].map(([su,sp,l])=>[p[0]+ax*w/2*su-az*d/2*sp,yb+l,p[1]+az*w/2*su+ax*d/2*sp,su*w/2,sp*d/2]);
        const b=tc?bC:bTin;b.f(q,0,1,0,c);b.f(q,0,-1,0,mul(c,.5));if(tc)for(let j=0;j<2;j++)box(bC,q[j*2][0]*.8+p[0]*.2,q[j*2][2]*.8+p[1]*.2,1,0,.3,.3,yb+(j?lift:0),yb+(j?lift:0)+.2,col('#55524c'))}}
      /* stair / lift head room, with an overhead tank or plastic tanks on it */
      let hr=null;
      if(kind!=='slum'&&top>12&&A>110){const w=3+R()*1.6,d=2.6+R()*1.2,hh=top>24?3.6:2.9;
        for(let k=0;k<10&&!hr;k++){const x=k?cx+(R()-.5)*(rx1-rx0)*.5:cx,z=k?cz+(R()-.5)*(rz1-rz0)*.5:cz;if(boxIn(RP,x,z,ux,uz,w,d,.6))hr=[x,z]}
        if(hr){const [x,z]=hr;box(sb,x,z,ux,uz,w,d,top,top+hh,mul(W,.95),mul(W,.75));used.push([x,z,Math.hypot(w,d)/2]);
          const dx=x+px*(d/2+.02),dz=z+pz*(d/2+.02);bC.f([[dx-ux*.45,top,dz-uz*.45],[dx+ux*.45,top,dz+uz*.45],[dx+ux*.45,top+2.1,dz+uz*.45],[dx-ux*.45,top+2.1,dz-uz*.45]],px,0,pz,DOOR);
          const ht=top+hh;
          if(top>20&&R()<.55){box(sb,x,z,ux,uz,w*.9,d*.9,ht,ht+1.6,mul(col('#bdb9b0'),.95),col('#a8a49b'));if(R()<.5){stats.tanks++;tank(bC,x,z,ht+1.6,R)}}
          else if(!JP){const nt=1+(R()<.5?1:0);for(let k=0;k<nt;k++){stats.tanks++;tank(bC,x+ux*(nt>1?(k?.9:-.9):0),z+uz*(nt>1?(k?.9:-.9):0),ht,R)}}
          if(top>=30)ctx.light('r',[x,-z],ht+2)}}
      else if(top>=30)ctx.light('r',[cx,-cz],top+2);
      /* plastic water tanks */
      const nt=JP&&kind!=='ind'?0:kind==='glass'?0:kind==='slum'?(R()<.4?1:0):kind==='ind'?(R()*2|0):Math.min(4,1+Math.floor(A/420*(.4+R())));
      for(let k=0;k<nt;k++){const p=spot(RP,R,.35,.9,used,rx0,rx1,rz0,rz1);if(p){stats.tanks++;tank(bC,p[0],p[1],top,R,kind!=='slum')}}
      /* condensers / plant boxes on big roofs */
      if((kind==='glass'||kind==='ind'||A>650)&&kind!=='slum'){const nm=kind==='glass'?3+(R()*4|0):1+(R()*3|0);
        for(let k=0;k<nm;k++){const big=R()<.4,w=big?3+R()*2:1.1,d=big?1.6+R()*.6:.9,p=spot(RP,R,.6,Math.hypot(w,d)/2,used,rx0,rx1,rz0,rz1);
          if(p){box(bC,p[0],p[1],ux,uz,w,d,top,top+(big?1.9:1),col(big?'#c9ccca':'#dcdcd6'),col(big?'#7f8487':'#b9bab5'));if(big)for(const s of[-.25,.25])cyl(bC,p[0]+ux*w*s,p[1]+uz*w*s,top+1.9,.5,.08,6,col('#55595c'))}}}
      if(kind==='ind'){const step=7;for(let a=u0+3;a<u1-2;a+=step)for(let b=v0+3;b<v1-2;b+=step){const x=a*ux+b*px,z=a*uz+b*pz;if(pip(RP,x,z)&&edgeD(RP,x,z)>1.2&&hash(key+a+b)<.3)vent(bC,x,z,top)}}
      /* TV dishes and the odd telecom mast */
      if(kind==='res'&&top>=6&&hs('dish')<.45){const nd=1+(R()*3|0);for(let k=0;k<nd;k++){const p=spot(RP,R,.3,.6,used,rx0,rx1,rz0,rz1);if(p)dish(bC,p[0],p[1],top,R)}}
      if((kind==='res'||kind==='glass')&&top>=18&&A>250&&hs('mast')<.08){const p=spot(RP,R,1.5,2.6,used,rx0,rx1,rz0,rz1);if(p)mast(bC,p[0]-2.2,p[1],top,R,true)}}

    /* balcony bands on about a third of the apartment towers */
    if(kind==='res'&&hTop>14&&hs('balc')<.36){const L2=E.map((e,i)=>i).filter(i=>E[i].L>=6).sort((a,b)=>E[b].L-E[a].L).slice(0,2);
      const bc=hs('bcol')<.45?WHITE:hs('bcol')<.75?mul(W,1.04):pk(ACCENT,hs('acc'));let any=false;
      for(const i of L2){const e=E[i],mx=(e.a[0]+e.b[0])/2,mz=(e.a[1]+e.b[1])/2;if(occupied(mx+e.nx*2,mz+e.nz*2,o))continue;any=true;
        const D=1.25,t0=.9,t1=e.L-.9,w=t1-t0,cxm=e.a[0]+e.dx*(t0+t1)/2+e.nx*D/2,czm=e.a[1]+e.dz*(t0+t1)/2+e.nz*D/2,f0=shopE[i]||stilt?2:1;
        let yTop=0;
        for(let f=f0;f*FL<=hTop-2.6&&f<26;f++){const y=f*FL;
          box(sb,cxm,czm,e.dx,e.dz,w,D,y-.16,y,mul(W,.95),mul(W,.9),sg>0?4:1);
          sb.f([[cxm-e.dx*w/2-e.nx*D/2,y-.16,czm-e.dz*w/2-e.nz*D/2],[cxm+e.dx*w/2-e.nx*D/2,y-.16,czm+e.dz*w/2-e.nz*D/2],[cxm+e.dx*w/2+e.nx*D/2,y-.16,czm+e.dz*w/2+e.nz*D/2],[cxm-e.dx*w/2+e.nx*D/2,y-.16,czm-e.dz*w/2+e.nz*D/2]],0,-1,0,mul(W,.62));
          box(sb,cxm+e.nx*(D/2-.07),czm+e.nz*(D/2-.07),e.dx,e.dz,w,.14,y,y+1.05,bc,mul(bc,1.05));yTop=y}
        if(yTop)for(const s of[-1,1])box(sb,cxm+e.dx*(w/2+.08)*s,czm+e.dz*(w/2+.08)*s,e.dx,e.dz,.16,D,f0*FL-.16,yTop+FL-.3,mul(W,.92),mul(W,.85))}
      if(any)stats.balc++}

    /* awnings over street-facing shopfronts */
    if(shops)for(let i=0;i<n;i++){if(!shopE[i])continue;const e=E[i],k=Math.floor(e.L/4);
      for(let j=0;j<k;j++){if(R()<.35)continue;const ac=pk(AWN,R()),t0=(e.L-k*4)/2+j*4+.2,t1=t0+3.6,D=1.1+R()*.4,yh=3.45,yl=2.85+R()*.15;
        const P=(t,o,y)=>[e.a[0]+e.dx*t+e.nx*o,y,e.a[1]+e.dz*t+e.nz*o];
        const a=P(t0,.02,yh),b=P(t1,.02,yh),c=P(t1,D,yl),d=P(t0,D,yl);
        bC.f([a,b,c,d],e.nx*.5,1,e.nz*.5,[ac,ac,mul(ac,.9),mul(ac,.9)]);bC.f([a,b,c,d],-e.nx*.3,-1,-e.nz*.3,mul(ac,.55));
        bC.f([d,c,P(t1,D,yl-.28),P(t0,D,yl-.28)],e.nx,0,e.nz,mul(ac,.85));
        for(const [t,s] of[[t0,-1],[t1,1]])bC.f([P(t,.02,yh),P(t,D,yl),P(t,D,yl-.28),P(t,.02,yl-.28)],e.dx*s,0,e.dz*s,mul(ac,.7))}}
  }

  /* ---------- meshes ---------- */
  const out=[[bA,ctx.MAT.bld,true],[bB,mOld,true],[bG,mGlass,true],[bShop,mShop,true],[bRoof,mRoof,true],[bTin,mTin,true],[bC,mClut,false]];
  let tris=0,calls=0;const grp=ctx.G('city');
  for(const [b,m,sh] of out){if(!b.n)continue;const me=new THREE.Mesh(b.geo(),m);me.castShadow=sh;me.receiveShadow=true;me.name='city';grp.add(me);tris+=b.n/3;calls++}
  console.info(`city.js: ${BL.length} buildings, ${calls} meshes, ${Math.round(tris/1000)}k triangles, ${(performance.now()-t0).toFixed(0)} ms`,JSON.stringify(stats),out.map(x=>Math.round(x[0].n/3)).join('/'));
  return true;
}
