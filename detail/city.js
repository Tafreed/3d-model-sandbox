// city detail module for Madrid Chamartín, Paseo de la Castellana & AZCA Financial District:
// - AZCA skyscrapers across Paseo de la Castellana (Torre Picasso 157m, Torre Europa 121m, Castellana 81 / BBVA 108m, Torre Titania 104m, Torre Mahou 85m)
// - Classic Madrid Chamartín residential blocks in Spanish terracotta brick, cream limestone & wrought-iron Juliette balconies
// - Paseo de la Castellana hotels, El Corte Inglés & Palacio de Congresos
export function build(ctx){
  const {THREE,hash,C3}=ctx;
  const ALL=ctx.K('bld');if(!ALL.length)return[];

  const col=(h,m=1)=>{const c=C3(h);return[c.r*m,c.g*m,c.b*m]};
  const mul=(c,m)=>[c[0]*m,c[1]*m,c[2]*m];
  const pk=(a,r)=>a[Math.floor(r*a.length)%a.length];

  // Authentic Madrid Chamartín terracotta brick, warm Spanish sandstone, cream plaster & AZCA corporate palettes
  const MADRID_APT=['#b85d43','#a84f38','#dfd6c7','#e8e1d5','#cbbca8','#c46d52','#d5c7b4','#9c4935'].map(h=>col(h));
  const ROOF_MADRID=['#8c4a38','#7d4232','#9c9ea2','#888b8f','#a65842','#76797d'].map(h=>col(h));
  const PLINTH=col('#6e6b65'),WHITE=col('#f2f1ec'),CORTEN=col('#7d4934'),PICASSO=col('#f4f5f7');

  const canv=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
  const tex=(c,mx,my)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.repeat.set(1/mx,1/my);return t};

  // Madrid apartment facade with tall French balcony windows & dark wrought-iron railings
  const MADFAC=(()=>{const r=ctx.rng(28036),wc=canv(512,512),lc=canv(512,512),w=wc.getContext('2d'),l=lc.getContext('2d');
    w.fillStyle='#ffffff';w.fillRect(0,0,512,512);l.fillStyle='#000';l.fillRect(0,0,512,512);
    w.fillStyle='rgba(0,0,0,.05)';for(let y=0;y<512;y+=16)w.fillRect(0,y,512,1.5);
    ctx.grain(w,512,512,r,8500,['#dad4ca','#ffffff','#c4beb4'],.18,1.7);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x0=i*64,y0=j*64,ww=28,hh=40,wx=x0+18,wy=y0+12;
      w.fillStyle='#f4f3ef';w.fillRect(wx-3,wy-3,ww+6,hh+5);
      w.fillStyle=r()<.5?'#2c3642':'#3a4654';w.fillRect(wx,wy,ww,hh);
      w.fillStyle='#f2f1ed';w.fillRect(wx+ww/2-1,wy,2,hh);
      // Spanish dark wrought-iron balcony balustrade across lower half of French window!
      w.fillStyle='#1f2328';w.fillRect(wx-4,wy+hh*.58,ww+8,2.5);w.fillRect(wx-4,wy+hh-2,ww+8,3);
      for(let b=-2;b<=ww+2;b+=5)w.fillRect(wx+b,wy+hh*.58,1.5,hh*.42);
      if(r()<.48){l.fillStyle=r()<.78?'#ffd494':'#e6f0ff';l.fillRect(wx,wy,ww,hh)}
    }
    return{wall:tex(wc,20,27.2),lit:tex(lc,20,27.2)}})();

  const M=ctx.M;
  const mApt=M(0xffffff,{map:MADFAC.wall,vertexColors:true,emissiveMap:MADFAC.lit,emissive:0xffffff,emissiveIntensity:0,roughness:.85});
  const mTower=M(0xffffff,{map:ctx.GLASS.wall,vertexColors:true,emissiveMap:ctx.GLASS.lit,emissive:0xffffff,emissiveIntensity:0,metalness:.46,roughness:.2});
  const mClut=M(0xffffff,{vertexColors:true,roughness:.74});
  ctx.onNight(v=>{mApt.emissiveIntensity=v?.9:0;mTower.emissiveIntensity=v?.98:0});

  class GB{
    constructor(){this.cap=16384;this.n=0;this.P=new Float32Array(this.cap*3);this.N=new Float32Array(this.cap*3);this.C=new Float32Array(this.cap*3);this.U=new Float32Array(this.cap*2)}
    grow(){this.cap*=2;const g=(a,s)=>{const b=new Float32Array(this.cap*s);b.set(a);return b};this.P=g(this.P,3);this.N=g(this.N,3);this.C=g(this.C,3);this.U=g(this.U,2)}
    v(p,nx,ny,nz,c){if(this.n===this.cap)this.grow();const i=this.n++,j=i*3,k=i*2;
      this.P[j]=p[0];this.P[j+1]=p[1];this.P[j+2]=p[2];this.N[j]=nx;this.N[j+1]=ny;this.N[j+2]=nz;this.C[j]=c[0];this.C[j+1]=c[1];this.C[j+2]=c[2];
      if(p.length>3){this.U[k]=p[3];this.U[k+1]=p[4]}else{this.U[k]=1.5;this.U[k+1]=1.65}}
    f(vs,hx,hy,hz,c){let nx=0,ny=0,nz=0;const n=vs.length;
      for(let i=0;i<n;i++){const a=vs[i],b=vs[(i+1)%n];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1])}
      const l=Math.hypot(nx,ny,nz);if(l<1e-9)return;nx/=l;ny/=l;nz/=l;
      const fl=nx*hx+ny*hy+nz*hz<0;if(fl){nx=-nx;ny=-ny;nz=-nz}
      const per=Array.isArray(c[0]);
      for(let i=1;i<n-1;i++){const b=fl?i+1:i,d=fl?i:i+1;this.v(vs[0],nx,ny,nz,per?c[0]:c);this.v(vs[b],nx,ny,nz,per?c[b]:c);this.v(vs[d],nx,ny,nz,per?c[d]:c)}}
    geo(){const g=new THREE.BufferGeometry(),n=this.n;g.setAttribute('position',new THREE.BufferAttribute(this.P.slice(0,n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(this.N.slice(0,n*3),3));
      g.setAttribute('color',new THREE.BufferAttribute(this.C.slice(0,n*3),3));g.setAttribute('uv',new THREE.BufferAttribute(this.U.slice(0,n*2),2));g.computeBoundingSphere();return g}
  }
  const bApt=new GB(),bTower=new GB(),bClut=new GB();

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

  const towers=[];
  for(const r of ALL){
    const pts=[];for(let i=0;i<r.p.length-1;i++){const x=r.p[i][0],z=-r.p[i][1],l=pts[pts.length-1];if(!l||Math.hypot(x-l[0],z-l[1])>.05)pts.push([x,z])}
    while(pts.length>2&&Math.hypot(pts[0][0]-pts[pts.length-1][0],pts[0][1]-pts[pts.length-1][1])<.05)pts.pop();
    if(pts.length<3)continue;
    const h=Math.max(4,r.h||22),key=pts[0][0].toFixed(1)+':'+pts[0][1].toFixed(1),hs=s=>hash(key+s);
    const s=sArea(pts),sg=s>0?1:-1,E=edgesOf(pts,sg),n=pts.length,T=triOf(pts);
    let cx=0,cz=0;for(const p of pts){cx+=p[0];cz+=p[1]}cx/=n;cz/=n;
    const nm=r.name||'';
    const isGlass=r.sky||h>=44||/torre|hotel|corte|congresos|ministerio|cuzco/i.test(nm);
    const W=/Picasso/i.test(nm)?PICASSO:/BBVA/i.test(nm)?CORTEN:isGlass?col('#e4edf5'):pk(MADRID_APT,hs('w'));
    const fb=isGlass?bTower:bApt;

    for(let i=0;i<n;i++){
      const e=E[i];if(e.L<.03)continue;
      wq(bClut,e,0,e.L,0,.6,PLINTH,PLINTH,false);
      wq(fb,e,0,e.L,.6,h,isGlass?W:mul(W,.9),W,true);
    }
    slab(bClut,pts,T,h,pk(ROOF_MADRID,hs('rf')));
    parapet(bClut,pts,E,h,isGlass?1.6:1.0,.26,isGlass?col('#9aa4ae'):mul(W,.85),mul(W,.75),WHITE);
    if(h>=65){
      ctx.light('r',[cx,-cz],h+2.4);
      if(nm)towers.push({rec:r,c:[cx,-cz]});
    } else if(r.desc&&nm){
      towers.push({rec:r,c:[cx,-cz]});
    }
  }

  const add=(gb,mat,cast)=>{if(!gb.n)return;const m=new THREE.Mesh(gb.geo(),mat);m.castShadow=cast;m.receiveShadow=true;ctx.G('city').add(m)};
  add(bApt,mApt,true);add(bTower,mTower,true);add(bClut,mClut,true);
  return towers;
}
