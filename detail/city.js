// city detail module for London Heathrow Airport (EGLL / LHR):
// Authentic West London & Thames Valley British architecture (Hounslow, Hatton, Harlington, Harmondsworth, Stanwell, Poyle):
// - British semi-detached & terraced houses in red brick, London yellow stock brick & cream pebbledash
// - Pitched Welsh slate & clay-tile gabled roofs with brick chimney stacks & terracotta chimney pots
// - Bath Road & Perimeter multi-storey airport hotels with curtain-wall glazing & rooftop plant
// - Multi-storey airport car parks (horizontal concrete decks & crash barriers) & Colnbrook freight warehouses
export function build(ctx){
  const {THREE,hash,C3}=ctx;
  const ALL=ctx.K('bld');if(!ALL.length)return true;
  const FL=3.2;

  const col=(h,m=1)=>{const c=C3(h);return[c.r*m,c.g*m,c.b*m]};
  const mul=(c,m)=>[c[0]*m,c[1]*m,c[2]*m];
  const pk=(a,r)=>a[Math.floor(r*a.length)%a.length];

  // Authentic British brick, London stock brick, render & stone palettes
  const BRICK_UK=['#9d4d3c','#8c4335','#ad5b46','#b99b6b','#c6ab7b','#dfd8ca','#e8e2d5','#a6634e','#84493d','#cdb892'].map(h=>col(h));
  const WALL_APT=['#d6cfc2','#c8bfb0','#b25a46','#9f4e3d','#dedad2','#c2c8cc','#cbb799'].map(h=>col(h));
  const WALL_IND=['#cfd4d8','#bcc3c9','#dde1e4','#9aa3ac','#e5e7e9','#838d97'].map(h=>col(h));
  const SLATE_TILE=['#474e56','#3c424a','#565c63','#824436','#944f3d','#6b483d','#52565a'].map(h=>col(h));
  const ROOF_FLAT=['#9a9ca0','#87898d','#abaeb2','#74777b','#b8babd'].map(h=>col(h));
  const TRIM_CORP=['#1d4582','#a6192e','#2c5e4f','#48525c','#d49b1a'].map(h=>col(h));
  const CHIMNEY=col('#8b4537'),POT=col('#b85d43'),PLINTH=col('#6e6c68'),METAL=col('#adb3b8'),WHITE=col('#eeede8');

  const canv=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
  const tex=(c,mx,my)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.repeat.set(1/mx,1/my);return t};

  // British brick & white-framed casement/sash window facade texture (white mortar tint base so vertex colour gives red/stock brick!)
  const UKFAC=(()=>{const r=ctx.rng(1907),wc=canv(512,512),lc=canv(512,512),w=wc.getContext('2d'),l=lc.getContext('2d');
    w.fillStyle='#ffffff';w.fillRect(0,0,512,512);l.fillStyle='#000';l.fillRect(0,0,512,512);
    // Subtle running-bond brickwork courses
    w.fillStyle='rgba(0,0,0,.06)';for(let y=0;y<512;y+=4)w.fillRect(0,y,512,1);
    ctx.grain(w,512,512,r,10000,['#d8d2c8','#ffffff','#beb8ae'],.22,1.8);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      if(i===0&&j===7)continue;
      const x0=i*64,y0=j*64,ww=32,hh=30,wx=x0+16,wy=y0+18;
      // Crisp white UPVC / painted timber British window frame + stone sill & lintel
      w.fillStyle='#f4f4f2';w.fillRect(wx-3,wy-3,ww+6,hh+6);
      w.fillStyle='#dad6cc';w.fillRect(wx-5,wy+hh+2,ww+10,4);
      w.fillStyle=r()<.5?'#323d47':'#3f4b56';w.fillRect(wx,wy,ww,hh);
      // British mullion & transom crossbars
      w.fillStyle='#f2f2f0';w.fillRect(wx+ww/2-1,wy,2,hh);w.fillRect(wx,wy+hh*.36,ww,2);
      w.fillStyle='rgba(255,255,255,.16)';w.fillRect(wx+1,wy+1,ww*.42,hh-2);
      if(r()<.46){l.fillStyle=r()<.78?'#ffd596':'#e6f0ff';l.fillRect(wx,wy,ww,hh)}
    }
    w.fillStyle='#fff';w.fillRect(0,448,64,64);
    return{wall:tex(wc,22,25.6),lit:tex(lc,22,25.6)}})();

  // British High Street shopfronts (Hounslow / Harlington / West Drayton parades)
  const SHOP=(()=>{const r=ctx.rng(1733),W=1024,H=128,wc=canv(W,H),lc=canv(W,H),w=wc.getContext('2d'),l=lc.getContext('2d');
    w.fillStyle='#e2ded6';w.fillRect(0,0,W,H);l.fillStyle='#000';l.fillRect(0,0,W,H);
    const FAS=['#193b68','#7c1c24','#1f4f3a','#2b3036','#8a6328','#23496d','#4c2848'];
    for(let i=0;i<8;i++){const x0=i*128,top=34;
      const g=w.createLinearGradient(0,top,0,128);g.addColorStop(0,'#728b9a');g.addColorStop(1,'#3e5260');w.fillStyle=g;w.fillRect(x0+8,top,112,92);
      w.fillStyle='#e8e8e4';for(const x of[8,46,84,118])w.fillRect(x0+x,top,3,92);
      if(r()<.75){l.fillStyle='#ffdfa8';l.fillRect(x0+11,top+4,106,84)}
      const fc=pk(FAS,r());w.fillStyle=fc;w.fillRect(x0+6,12,116,20);
      w.fillStyle='#d2cec6';w.fillRect(x0,12,6,116);w.fillRect(x0+122,12,6,116)}
    return{wall:tex(wc,32,4),lit:tex(lc,32,4)}})();

  // Pitched slate / clay-tile roof texture
  const SLATETX=ctx.ctex(256,256,(x,W,H)=>{const r=ctx.rng(5252);x.fillStyle='#e6e6e6';x.fillRect(0,0,W,H);
    for(let y=0;y<H;y+=8){x.fillStyle=y%16?'rgba(0,0,0,.14)':'rgba(255,255,255,.08)';x.fillRect(0,y,W,2);
      for(let i=0;i<W;i+=16){x.fillStyle='rgba(0,0,0,.07)';x.fillRect(i+(y%16?8:0),y,1,8)}}
    ctx.grain(x,W,H,r,9000,['#000','#fff'],.09,1.4)},[8,8]);

  const M=ctx.M;
  const mBrick=M(0xffffff,{map:UKFAC.wall,vertexColors:true,emissiveMap:UKFAC.lit,emissive:0xffffff,emissiveIntensity:0,roughness:.88});
  const mShop=M(0xffffff,{map:SHOP.wall,vertexColors:true,emissiveMap:SHOP.lit,emissive:0xffffff,emissiveIntensity:0,roughness:.68});
  const mHotel=M(0xffffff,{map:ctx.GLASS.wall,vertexColors:true,emissiveMap:ctx.GLASS.lit,emissive:0xffffff,emissiveIntensity:0,metalness:.38,roughness:.24});
  const mRoof=M(0xffffff,{map:SLATETX,vertexColors:true,roughness:.82});
  const mInd=M(0xffffff,{map:ctx.CORR,vertexColors:true,metalness:.28,roughness:.52});
  const mClut=M(0xffffff,{vertexColors:true,roughness:.72});
  ctx.onNight(v=>{mBrick.emissiveIntensity=v?.88:0;mShop.emissiveIntensity=v?1.05:0;mHotel.emissiveIntensity=v?.95:0});

  class GB{
    constructor(uvm){this.cap=16384;this.n=0;this.uvm=uvm;this.P=new Float32Array(this.cap*3);this.N=new Float32Array(this.cap*3);this.C=new Float32Array(this.cap*3);this.U=new Float32Array(this.cap*2)}
    grow(){this.cap*=2;const g=(a,s)=>{const b=new Float32Array(this.cap*s);b.set(a);return b};this.P=g(this.P,3);this.N=g(this.N,3);this.C=g(this.C,3);this.U=g(this.U,2)}
    v(p,nx,ny,nz,c){if(this.n===this.cap)this.grow();const i=this.n++,j=i*3,k=i*2;
      this.P[j]=p[0];this.P[j+1]=p[1];this.P[j+2]=p[2];this.N[j]=nx;this.N[j+1]=ny;this.N[j+2]=nz;this.C[j]=c[0];this.C[j+1]=c[1];this.C[j+2]=c[2];
      if(p.length>3){this.U[k]=p[3];this.U[k+1]=p[4]}else if(this.uvm){this.U[k]=p[0];this.U[k+1]=-p[2]}else{this.U[k]=1.5;this.U[k+1]=1.65}}
    f(vs,hx,hy,hz,c){let nx=0,ny=0,nz=0;const n=vs.length;
      for(let i=0;i<n;i++){const a=vs[i],b=vs[(i+1)%n];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])}
      const l=Math.hypot(nx,ny,nz);if(l<1e-9)return;nx/=l;ny/=l;nz/=l;
      const fl=nx*hx+ny*hy+nz*hz<0;if(fl){nx=-nx;ny=-ny;nz=-nz}
      const per=Array.isArray(c[0]);
      for(let i=1;i<n-1;i++){const b=fl?i+1:i,d=fl?i:i+1;this.v(vs[0],nx,ny,nz,per?c[0]:c);this.v(vs[b],nx,ny,nz,per?c[b]:c);this.v(vs[d],nx,ny,nz,per?c[d]:c)}}
    geo(){const g=new THREE.BufferGeometry(),n=this.n;g.setAttribute('position',new THREE.BufferAttribute(this.P.slice(0,n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(this.N.slice(0,n*3),3));
      g.setAttribute('color',new THREE.BufferAttribute(this.C.slice(0,n*3),3));g.setAttribute('uv',new THREE.BufferAttribute(this.U.slice(0,n*2),2));g.computeBoundingSphere();return g}
  }
  const bBrick=new GB(0),bHotel=new GB(0),bShop=new GB(0),bRoof=new GB(1),bInd=new GB(0),bClut=new GB(0);

  const box=(b,cx,cz,ux,uz,w,d,y0,y1,c,top)=>{const px=-uz,pz=ux,hw=w/2,hd=d/2;
    const P=(su,sp,y)=>[cx+ux*hw*su+px*hd*sp,y,cz+uz*hw*su+pz*hd*sp];
    const a=P(-1,-1,y0),bb=P(1,-1,y0),cc=P(1,1,y0),dd=P(-1,1,y0),e=P(-1,-1,y1),f=P(1,-1,y1),g=P(1,1,y1),h=P(-1,1,y1);
    b.f([e,f,g,h],0,1,0,top||c);
    b.f([a,bb,f,e],-px,0,-pz,c);b.f([bb,cc,g,f],ux,0,uz,c);b.f([cc,dd,h,g],px,0,pz,c);b.f([dd,a,e,h],-ux,0,-uz,c)};

  const pip=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  const segD=(x,z,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;let t=l?((x-ax)*dx+(z-az)*dz)/l:0;t=t<0?0:t>1?1:t;return Math.hypot(x-ax-dx*t,z-az-dz*t)};
  const edgeD=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],d=segD(x,z,a[0],a[1],b[0],b[1]);if(d<m)m=d}return m};
  const sArea=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
  const edgesOf=(P,sg)=>{let U=0;return P.map((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1e-6;
    const e={a,b,L,dx:dx/L,dz:dz/L,nx:sg*dz/L,nz:-sg*dx/L,U};U+=L;return e})};
  const inset=(P,E,t)=>P.map((p,i)=>{const e1=E[(i-1+P.length)%P.length],e2=E[i],dn=Math.max(.35,1+e1.nx*e2.nx+e1.nz*e2.nz);return[p[0]-(e1.nx+e2.nx)*t/dn,p[1]-(e1.nz+e2.nz)*t/dn]});
  const triOf=P=>{try{return THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[])}catch{return[]}};
  const slab=(b,P,T,y,c)=>{for(const t of T)b.f([[P[t[0]][0],y,P[t[0]][1]],[P[t[1]][0],y,P[t[1]][1]],[P[t[2]][0],y,P[t[2]][1]]],0,1,0,c)};
  const wq=(b,e,t0,t1,y0,y1,cb,ct,uv)=>{const ax=e.a[0]+e.dx*t0,az=e.a[1]+e.dz*t0,bx=e.a[0]+e.dx*t1,bz=e.a[1]+e.dz*t1;
    if(y1-y0<.01)return;const u0=e.U+t0,u1=e.U+t1;
    const vs=uv?[[ax,y0,az,u0,y0],[bx,y0,bz,u1,y0],[bx,y1,bz,u1,y1],[ax,y1,az,u0,y1]]:[[ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y1,az]];
    b.f(vs,e.nx,0,e.nz,[cb,cb,ct,ct])};
  const parapet=(b,P,E,y,ph,t,cOut,cIn,cTop)=>{const I=inset(P,E,t),n=P.length;
    for(let i=0;i<n;i++){const e=E[i],a=P[i],c=P[(i+1)%n],ia=I[i],ib=I[(i+1)%n];if(e.L<.05)continue;
      b.f([[a[0],y,a[1]],[c[0],y,c[1]],[c[0],y+ph,c[1]],[a[0],y+ph,a[1]]],e.nx,0,e.nz,[mul(cOut,.92),mul(cOut,.92),cOut,cOut]);
      b.f([[ia[0],y,ia[1]],[ib[0],y,ib[1]],[ib[0],y+ph,ib[1]],[ia[0],y+ph,ib[1]]],-e.nx,0,-e.nz,cIn);
      b.f([[a[0],y+ph,a[1]],[c[0],y+ph,c[1]],[ib[0],y+ph,ib[1]],[ia[0],y+ph,ia[1]]],0,1,0,cTop)}};

  for(const r of ALL){
    const pts=[];for(let i=0;i<r.p.length-1;i++){const x=r.p[i][0],z=-r.p[i][1],l=pts[pts.length-1];if(!l||Math.hypot(x-l[0],z-l[1])>.05)pts.push([x,z])}
    while(pts.length>2&&Math.hypot(pts[0][0]-pts[pts.length-1][0],pts[0][1]-pts[pts.length-1][1])<.05)pts.pop();
    if(pts.length<3)continue;
    const h=Math.max(2.8,r.h||6.8),key=pts[0][0].toFixed(1)+':'+pts[0][1].toFixed(1),hs=s=>hash(key+s);
    const R=ctx.rng(Math.floor(hs('uk')*2147483647));
    const s=sArea(pts),A=Math.abs(s),sg=s>0?1:-1,E=edgesOf(pts,sg),n=pts.length,T=triOf(pts);
    let cx=0,cz=0;for(const p of pts){cx+=p[0];cz+=p[1]}cx/=n;cz/=n;
    let le=E[0];for(const e of E)if(e.L>le.L)le=e;const ux=le.dx,uz=le.dz,px=-uz,pz=ux;
    let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of pts){const u=p[0]*ux+p[1]*uz,v=p[0]*px+p[1]*pz;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
    const rect=A/((u1-u0)*(v1-v0)||1),bt=r.bt||'',nm=r.name||'';

    // Classify British building archetype
    let kind='house';
    if(bt==='parking'||/parking|car park/i.test(nm))kind='mscp';
    else if(bt==='hotel'||/hotel|inn|marriott|hilton|sheraton|radisson|sofitel|ibis|renaissance|waterside|business centre/i.test(nm)||(h>=17&&A>800))kind='hotel';
    else if(bt==='warehouse'||bt==='industrial'||bt==='commercial'||bt==='data_center'||(A>1100&&h<17))kind='ind';
    else if(bt==='apartments'||h>=11.5)kind='apt';
    else if(A<36||h<4.2)kind='shed';

    if(kind==='mscp'){
      // Multi-storey airport car park: horizontal concrete floor slabs & spandrel crash barriers every 3.2 m
      const cConc=col('#c6c3ba'),cDk=col('#464a4f');
      for(const e of E)wq(bClut,e,0,e.L,0,h,cDk,cDk,false);
      for(let y=1.2;y<=h;y+=3.2)for(const e of E)wq(bClut,e,0,e.L,y,Math.min(h,y+1.15),cConc,WHITE,false);
      slab(bRoof,pts,T,h,col('#8d9094'));
      box(bClut,cx,cz,ux,uz,5.5,4.2,h,h+3.2,cConc,col('#9ca0a4'));
      continue;
    }

    const W=kind==='hotel'?col('#ffffff'):kind==='ind'?pk(WALL_IND,hs('w')):kind==='apt'?pk(WALL_APT,hs('w')):pk(BRICK_UK,hs('w'));
    const fb=kind==='hotel'?bHotel:kind==='ind'?bInd:bBrick;

    for(let i=0;i<n;i++){
      const e=E[i];if(e.L<.03)continue;
      if(kind==='apt'&&r.bt==='retail'&&e.L>4){wq(bShop,e,0,e.L,0,3.8,[1,1,1],[1,1,1],true);wq(fb,e,0,e.L,3.8,h,mul(W,.9),W,true)}
      else{
        wq(bClut,e,0,e.L,0,.4,PLINTH,PLINTH,false);
        wq(fb,e,0,e.L,.4,h,kind==='hotel'?W:mul(W,.88),W,true);
      }
      if(kind==='ind'&&h>7){const trimC=pk(TRIM_CORP,hs('tr'));wq(bClut,e,0,e.L,h-1.3,h-.2,trimC,trimC,false)}
    }

    // British pitched slate/tile gabled roofs + brick chimney stacks on houses & terraces!
    if(kind==='house'&&rect>.74&&(v1-v0)<16&&(u1-u0)>=4.5){
      const ov=.32,span=v1-v0,rz=Math.min(3.4,span*.34),vm=(v0+v1)/2,rc=pk(SLATE_TILE,hs('rt'));
      const P=(u,v,y)=>[u*ux+v*px,y,u*uz+v*pz];const sl=rz/(span/2||1),ye=h-ov*sl;
      for(const s2 of[-1,1]){const ve=s2<0?v0-ov:v1+ov;
        bRoof.f([P(u0-ov,ve,ye),P(u1+ov,ve,ye),P(u1+ov,vm,h+rz),P(u0-ov,vm,h+rz)],px*s2,1,pz*s2,[rc,rc,mul(rc,1.08),mul(rc,1.08)]);
        bBrick.f([P(s2<0?u0:u1,v0,h),P(s2<0?u0:u1,v1,h),P(s2<0?u0:u1,vm,h+rz)],ux*s2,0,uz*s2,W)}
      slab(bClut,pts,T,h-.02,mul(W,.8));
      // Brick chimney stack(s) along the ridge with terracotta chimney pots!
      const nCh=Math.max(1,Math.min(4,Math.round((u1-u0)/9)));
      for(let k=0;k<nCh;k++){
        const cu=u0+(u1-u0)*(k+.5)/nCh,chx=cu*ux+vm*px,chz=cu*uz+vm*pz;
        if(pip(pts,chx,chz)){
          box(bClut,chx,chz,ux,uz,.85,.65,h+rz-.6,h+rz+1.05,CHIMNEY,col('#686460'));
          box(bClut,chx-ux*.18,chz-uz*.18,ux,uz,.2,.2,h+rz+1.05,h+rz+1.4,POT);
          box(bClut,chx+ux*.18,chz+uz*.18,ux,uz,.2,.2,h+rz+1.05,h+rz+1.4,POT);
        }
      }
    } else if(kind==='ind'){
      const rc=pk(WALL_IND,hs('rf'));
      for(const t of T)bInd.f(t.map(i=>[pts[i][0],h,pts[i][1],pts[i][0]*px+pts[i][1]*pz,pts[i][0]*ux+pts[i][1]*uz]),0,1,0,mul(rc,.9));
      parapet(bClut,pts,E,h,.85,.22,pk(TRIM_CORP,hs('tr')),METAL,WHITE);
      if(A>600){for(let k=0;k<2;k++){const x=cx+(R()-.5)*(u1-u0)*.3,z=cz+(R()-.5)*(v1-v0)*.3;if(pip(pts,x,z)&&edgeD(pts,x,z)>3)box(bClut,x,z,ux,uz,3.6,2.2,h,h+1.6,METAL,col('#7d848b'))}}
    } else {
      slab(bRoof,pts,T,h,pk(kind==='house'?SLATE_TILE:ROOF_FLAT,hs('rf')));
      if(h>=8)parapet(bClut,pts,E,h,kind==='hotel'?1.35:.9,.24,kind==='hotel'?col('#9aa2a8'):mul(W,.85),mul(W,.72),WHITE);
      if(kind==='hotel'&&A>500){
        box(bClut,cx,cz,ux,uz,Math.min(12,(u1-u0)*.3),Math.min(7,(v1-v0)*.3),h,h+3.2,col('#bfc5ca'),col('#8b9298'));
        if(h>=24)ctx.light('r',[cx,-cz],h+4.2);
      }
    }
  }

  const add=(gb,mat,cast)=>{if(!gb.n)return;const m=new THREE.Mesh(gb.geo(),mat);m.castShadow=cast;m.receiveShadow=true;ctx.G('city').add(m)};
  add(bBrick,mBrick,true);add(bHotel,mHotel,true);add(bShop,mShop,false);add(bRoof,mRoof,true);add(bInd,mInd,true);add(bClut,mClut,true);
  return true;
}
