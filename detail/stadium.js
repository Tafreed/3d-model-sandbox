// stadium detail module for Estadio Santiago Bernabéu (Real Madrid · Madrid, Spain):
// - Sculpted 2024 wraparound brushed stainless-steel louver facade with diagonal creases & night lantern glow
// - 4 corner spiral ramp towers (Torres A, B, C, D) & Paseo de la Castellana cantilevered entrance canopy
// - 5-tier 85,000-seat steep Madridista seating bowl ("REAL MADRID" mosaic, Presidential Box, 2 VIP skybox rings)
// - 360° Rooftop Skywalk & Skybar panoramic terrace + fixed silver-metallic outer roof bowl
// - Continuous 360° Halo LED Video Scoreboard + 2 mid-tier 360° LED fascia ribbons (live animated telemetry!)
// - Animated 4-cable 360° Aerial Spidercam gliding inside the bowl + under-roof LED floodlight ring
import * as THREE from 'three';

export function build(ctx){
  const {ctex,grain,rng,C3,M,mergeGeometries,stadiumRoot}=ctx;
  const bowlGrp=new THREE.Group();bowlGrp.name='bowl';stadiumRoot.add(bowlGrp);
  const facadeGrp=new THREE.Group();facadeGrp.name='facade';stadiumRoot.add(facadeGrp);
  const haloGrp=new THREE.Group();haloGrp.name='halo360';stadiumRoot.add(haloGrp);

  // Rounded-rectangle superellipse helper matching the Bernabéu's stadium bowl & wraparound skin
  function sring(N,rx,rz,exp=3.4,asym=false){
    const pts=[];
    for(let i=0;i<=N;i++){
      const th=i/N*Math.PI*2;
      const c=Math.cos(th),s=Math.sin(th);
      let x=Math.sign(c)*(Math.abs(c)**(2/exp))*rx;
      let z=Math.sign(s)*(Math.abs(s)**(2/exp))*rz;
      if(asym){
        // Signature 2024 L35/GMP organic asymmetric swell on West (Castellana, x<0) & East (Padre Damián, x>0) plaza overhang!
        if(x<0)x-=6.5*Math.cos(s*Math.PI*.48)**2;
        if(x>0)x+=9.5*Math.cos(s*Math.PI*.45)**2;
        z+=2.2*Math.sin(th*2);
      }
      pts.push([x,z,th]);
    }
    return pts;
  }

  function loftRings(rA,yA,rB,yB,uScale=1,v0=0,v1=1,flip=false){
    const N=rA.length-1,pos=[],uv=[],idx=[];
    const yOf=(val,i)=>typeof val==='function'?val(rA[i][2],rA[i][0],rA[i][1]):val;
    for(let i=0;i<=N;i++){
      const [ax,az]=rA[i],[bx,bz]=rB[i];
      pos.push(ax,yOf(yA,i),az, bx,yOf(yB,i),bz);
      uv.push(i/N*uScale,v0, i/N*uScale,v1);
    }
    for(let i=0;i<N;i++){
      const a=i*2,b=a+1,c=a+2,d=a+3;
      if(flip)idx.push(a,c,b,b,c,d);
      else idx.push(a,b,c,b,d,c);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  /* ==========================================================================
     1. 5-TIER 85,000-SEAT MADRIDISTA SEATING BOWL + VIP SKYBOXES
     ========================================================================== */
  // High-res seating bowl texture: Real Madrid Navy-Cobalt seats (#0e2b68), amber stair aisles,
  // vomitory portals, and crisp white "REAL MADRID" & "BERNABÉU" seat mosaic lettering!
  const seatsTex=ctex(2048,512,(x,W,H)=>{
    const r=rng(1947);
    x.fillStyle='#0d2963';x.fillRect(0,0,W,H);
    // Individual stepped seat rows & subtle crowd/seat speckle
    for(let y=0;y<H;y+=6){
      x.fillStyle=y%12===0?'#13367c':'#0a2152';
      x.fillRect(0,y,W,3.5);
      x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,y+4.5,W,1.5);
    }
    grain(x,W,H,r,36000,['#1e4696','#081940','#d8e2f2'],.22,1.6);
    // Radial concrete/amber safety stair aisles every 64 px (32 aisles around 360°)
    for(let i=0;i<32;i++){
      const ax=i*64+30;
      x.fillStyle='#c99b3b';x.fillRect(ax,0,4,H);
      // Vomitory tunnel mouths mid-tier
      if(i%2===0){
        x.fillStyle='#10141c';x.fillRect(ax-8,H*.42,20,32);
        x.strokeStyle='#cfd6df';x.lineWidth=2;x.strokeRect(ax-8,H*.42,20,32);
      }
    }
    // Crisp white seat mosaic text along East Lateral (u ~ 0.0 / 1.0) & West Lateral (u ~ 0.5)
    x.font='700 84px "Barlow Condensed", Arial, sans-serif';
    x.fillStyle='#f4f6fa';x.textAlign='center';x.textBaseline='middle';
    x.fillText('REAL MADRID',W*.5,H*.56);
    x.fillText('REAL',W*.94,H*.56);
    x.fillText('MADRID',W*.06,H*.56);
    x.font='700 54px "Barlow Condensed", Arial, sans-serif';
    x.fillStyle='#f5c542';
    x.fillText('★  15  ★',W*.25,H*.56);
    x.fillText('★  15  ★',W*.75,H*.56);
  });
  const seatsMat=M(0xffffff,{map:seatsTex,roughness:.78,metalness:.05,side:THREE.DoubleSide});
  const concBowlMat=M(0xbec4cc,{roughness:.85,side:THREE.DoubleSide});
  const vipGlassMat=new THREE.MeshStandardMaterial({
    color:0x36526e,emissive:0xffcf86,emissiveIntensity:.55,roughness:.12,metalness:.7,side:THREE.DoubleSide
  });

  const NB=128;
  // Pitch perimeter wall & LED advertising boards around the 77m x 114m pitch well
  // Note: West lower wall sits at x = -43.2 m (clear behind the -30m Hypogeum shaft!) while East/N/S sit close to touchlines!
  const TIERS=[
    // [rx0, rz0, y0,  rx1, rz1, y1]
    [43.5, 58.0, 0.8,   55.5, 69.5,  9.8],  // Grada Baja
    [56.0, 70.0, 11.4,  66.5, 80.0, 19.6],  // Tribuna
    [67.2, 80.8, 22.0,  76.5, 89.8, 30.2],  // Primer & Segundo Anfiteatro
    [77.2, 90.6, 32.6,  86.5, 99.5, 40.8],  // Tercer Anfiteatro
    [87.0, 100.0,42.2,  96.5, 109.2,50.2],  // Cuarto Anfiteatro (legendary steep upper bowl!)
  ];

  const seatGeos=[],concGeos=[],vipGeos=[];
  // Pitch-level concrete perimeter wall (-1.3 m to +1.3 m)
  const rWell=sring(NB,43.2,57.8,4.0);
  concGeos.push(loftRings(rWell,-1.5,rWell,1.2,8,0,1,true));

  for(let t=0;t<TIERS.length;t++){
    const [rx0,rz0,y0,rx1,rz1,y1]=TIERS[t];
    const r0=sring(NB,rx0,rz0,3.6),r1=sring(NB,rx1,rz1,3.5);
    seatGeos.push(loftRings(r0,y0,r1,y1,1,0,1,true));
    // Vertical riser wall / VIP glass skybox ring between tiers!
    if(t<TIERS.length-1){
      const next=TIERS[t+1];
      const rn=sring(NB,next[0],next[1],3.6);
      concGeos.push(loftRings(r1,y1,rn,y1+.35,4,0,1,true));
      if(t===0||t===1||t===2){
        vipGeos.push(loftRings(rn,y1+.35,rn,next[2]-.55,16,0,1,true));
      } else {
        concGeos.push(loftRings(rn,y1+.35,rn,next[2],4,0,1,true));
      }
    }
  }
  // 360° Rooftop Skywalk & Skybar Promenade at y = 50.4..55.4 m!
  const rSkyIn=sring(NB,95.5,108.2,3.4),rSkyOut=sring(NB,104.5,114.5,3.3,true);
  concGeos.push(loftRings(rSkyIn,50.4,rSkyOut,50.4,6,0,1,true));
  vipGeos.push(loftRings(rSkyIn,50.4,rSkyIn,54.2,24,0,1,true));

  bowlGrp.add(Object.assign(new THREE.Mesh(mergeGeometries(seatGeos),seatsMat),{castShadow:true,receiveShadow:true}));
  bowlGrp.add(Object.assign(new THREE.Mesh(mergeGeometries(concGeos),concBowlMat),{castShadow:true,receiveShadow:true}));
  bowlGrp.add(Object.assign(new THREE.Mesh(mergeGeometries(vipGeos),vipGlassMat),{receiveShadow:true}));

  // Technical Area Team Dugouts (East touchline apron, clear of West Hypogeum elevator shaft!)
  {
    const dugMat=M(0x14223d,{metalness:.4,roughness:.3});
    const gls=new THREE.MeshPhysicalMaterial({color:0xa8d0f0,transparent:true,opacity:.45,roughness:.1});
    for(const dz of [-14,14]){
      const b=new THREE.Mesh(new THREE.BoxGeometry(2.1,1.9,9.5),dugMat);
      b.position.set(39.6,.95,dz);bowlGrp.add(b);
      const c=new THREE.Mesh(new THREE.BoxGeometry(2.3,2.05,9.7),gls);
      c.position.set(39.5,1.05,dz);bowlGrp.add(c);
    }
  }

  /* ==========================================================================
     2. CONTINUOUS 360° HALO LED VIDEO SCOREBOARD + MID-TIER LED RIBBONS
     ========================================================================== */
  // Live animated CanvasTexture updated dynamically!
  const haloCanvas=document.createElement('canvas');haloCanvas.width=2048;haloCanvas.height=192;
  const hx=haloCanvas.getContext('2d');
  const haloTex=new THREE.CanvasTexture(haloCanvas);
  haloTex.wrapS=THREE.RepeatWrapping;haloTex.colorSpace=THREE.SRGBColorSpace;haloTex.anisotropy=8;

  function drawHaloBoard(sec,roofPct,pitchPct){
    const W=2048,H=192;
    const g=hx.createLinearGradient(0,0,W,0);
    g.addColorStop(0,'#061436');g.addColorStop(.25,'#0f2d72');g.addColorStop(.5,'#081b4b');g.addColorStop(.75,'#0f2d72');g.addColorStop(1,'#061436');
    hx.fillStyle=g;hx.fillRect(0,0,W,H);
    // Animated golden & cyan light pulse sweep around 360°!
    const sweep=((sec*180)%W);
    const pg=hx.createLinearGradient(sweep-180,0,sweep+180,0);
    pg.addColorStop(0,'rgba(56,189,248,0)');pg.addColorStop(.5,'rgba(56,189,248,.38)');pg.addColorStop(1,'rgba(245,197,66,0)');
    hx.fillStyle=pg;hx.fillRect(0,0,W,H);

    // Top & bottom gold LED trim bars
    hx.fillStyle='#f5c542';hx.fillRect(0,0,W,10);hx.fillRect(0,H-10,W,10);
    hx.fillStyle='#38bdf8';hx.fillRect(0,12,W,4);hx.fillRect(0,H-16,W,4);

    // Repeat 4 scoreboard faces around the 360° ring (East, South, West, North)
    const mm=String(88+(Math.floor(sec/60)%3)).padStart(2,'0'),ss2=String(Math.floor(sec)%60).padStart(2,'0');
    const roofTxt=roofPct>95?'CLOSED':roofPct<5?'OPEN':`${Math.round(roofPct)}%`;
    const pitchTxt=pitchPct>92?'HYPOGEUM STORED':pitchPct<5?'MATCH TURF':`MOVING ${Math.round(pitchPct)}%`;
    for(let k=0;k<4;k++){
      const cx=k*(W/4)+W/8;
      // Score pill
      hx.fillStyle='rgba(4,10,26,.78)';
      hx.fillRect(cx-220,26,440,140);
      hx.strokeStyle='#f5c542';hx.lineWidth=3;hx.strokeRect(cx-220,26,440,140);
      hx.font='700 54px "Barlow Condensed", Arial, sans-serif';
      hx.textAlign='center';hx.textBaseline='middle';
      hx.fillStyle='#ffffff';
      hx.fillText(`REAL MADRID   3  -  1   VISITORS`,cx,72);
      hx.font='700 32px "Barlow Condensed", Arial, sans-serif';
      hx.fillStyle='#7ee0ff';
      hx.fillText(`${mm}:${ss2}  ·  ROOF: ${roofTxt}  ·  PITCH: ${pitchTxt}`,cx,130);
    }
    haloTex.needsUpdate=true;
  }
  drawHaloBoard(0,0,0);

  const haloLedMat=new THREE.MeshStandardMaterial({
    map:haloTex,emissiveMap:haloTex,emissive:0xffffff,emissiveIntensity:1.25,roughness:.22,metalness:.1,side:THREE.DoubleSide
  });
  const haloBackMat=M(0x1b222c,{metalness:.6,roughness:.35,side:THREE.DoubleSide});

  // 360° Cantilevered Inward-Tilted Halo Video Ring (y = 48.0..54.4 m, rx = 43.5..46.2 m, rz = 59.5..62.2 m)
  {
    const rBot=sring(NB,43.0,59.0,3.6),rTop=sring(NB,45.8,61.8,3.6);
    const rBackBot=sring(NB,44.4,60.4,3.6),rBackTop=sring(NB,47.2,63.2,3.6);
    // Inner LED screen facing the bowl & pitch
    const ledGeo=loftRings(rBot,48.0,rTop,54.4,1,0,1,true);
    haloGrp.add(new THREE.Mesh(ledGeo,haloLedMat));
    // Rear structural casing & steel suspension struts up to the fixed roof megatruss
    haloGrp.add(new THREE.Mesh(loftRings(rBackBot,48.0,rBackTop,54.4,1,0,1,false),haloBackMat));
    haloGrp.add(new THREE.Mesh(loftRings(rTop,54.4,rBackTop,54.4,1,0,1,true),haloBackMat));
    // 2 Mid-tier 360° LED Ribbon Boards (at y = 19.8..21.3 m and y = 30.5..32.0 m) + Pitchside LED Ad Ribbon (y = 0.0..1.1 m)
    const rRib1=sring(NB,66.6,80.2,3.55),rRib2=sring(NB,76.7,90.0,3.5);
    haloGrp.add(new THREE.Mesh(loftRings(rRib1,19.8,rRib1,21.4,2,0,1,true),haloLedMat));
    haloGrp.add(new THREE.Mesh(loftRings(rRib2,30.4,rRib2,32.0,2,0,1,true),haloLedMat));
    haloGrp.add(new THREE.Mesh(loftRings(rWell,0.0,rWell,1.15,3,0,1,true),haloLedMat));

    // Under-roof LED Stadium Sports Floodlight Ring (72 high-output LED floodlight banks around the halo top!)
    const floodGeo=[];
    for(let i=0;i<72;i++){
      const [fx,fz]=rBackTop[Math.round(i/72*NB)];
      floodGeo.push(new THREE.BoxGeometry(1.8,.65,.9).translate(fx,55.1,fz));
    }
    const floodMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff6e0,emissiveIntensity:1.5,roughness:.2});
    haloGrp.add(new THREE.Mesh(mergeGeometries(floodGeo),floodMat));
  }

  /* ==========================================================================
     3. ANIMATED 4-CABLE 360° AERIAL SPIDERCAM INSIDE THE STADIUM BOWL
     ========================================================================== */
  const spiderGrp=new THREE.Group();stadiumRoot.add(spiderGrp);
  const spiderRig=new THREE.Group();spiderGrp.add(spiderRig);
  {
    const bodyM=M(0x161a20,{metalness:.7,roughness:.25});
    const goldM=M(0xf5c542,{metalness:.8,roughness:.2});
    const lensM=new THREE.MeshStandardMaterial({color:0x111111,emissive:0x38bdf8,emissiveIntensity:.9,roughness:.05,metalness:.9});
    const tallyM=new THREE.MeshStandardMaterial({color:0xff2a2a,emissive:0xff2020,emissiveIntensity:1.6});
    // Upper cable dolly & pan-tilt 360° gyro gimbal + broadcast cinema lens
    const mkSp=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);spiderRig.add(m);return m};
    mkSp(new THREE.CylinderGeometry(.75,.55,.45,16),bodyM,0,.85,0);
    mkSp(new THREE.TorusGeometry(.62,.08,8,24),goldM,0,.15,0);
    mkSp(new THREE.SphereGeometry(.46,16,12),bodyM,0,.15,0);
    mkSp(new THREE.CylinderGeometry(.22,.26,.55,14).rotateX(Math.PI/2),lensM,0,.1,.38);
    mkSp(new THREE.SphereGeometry(.09,8,8),tallyM,0,.52,.32);
  }
  const ANCHORS=[[-38,55.5,-55],[38,55.5,-55],[38,55.5,55],[-38,55.5,55]];
  const cableMat=new THREE.LineBasicMaterial({color:0xcbd5e1,transparent:true,opacity:.65});
  const cableLines=ANCHORS.map(a=>{
    const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...a),new THREE.Vector3(0,18,0)]);
    const ln=new THREE.Line(g,cableMat);
    spiderGrp.add(ln);
    return{ln,anchor:a};
  });

  function updateSpidercam(sec){
    // Smooth 3D figure-8 aerial broadcast sweep over the pitch
    const t=sec*.22;
    const sx=Math.sin(t)*21;
    const sz=Math.sin(t*2)*32;
    const sy=15.5+Math.cos(t*1.3)*4.2;
    spiderRig.position.set(sx,sy,sz);
    // Look smoothly toward the active ball/action zone on the pitch
    const lookX=Math.cos(t*.9)*12,lookZ=Math.sin(t*1.1)*26;
    spiderRig.lookAt(stadiumRoot.localToWorld(new THREE.Vector3(lookX,1.2,lookZ)));
    for(const {ln,anchor} of cableLines){
      const pos=ln.geometry.attributes.position;
      pos.setXYZ(0,anchor[0],anchor[1],anchor[2]);
      pos.setXYZ(1,sx,sy+.95,sz);
      pos.needsUpdate=true;
    }
    return{localPos:new THREE.Vector3(sx,sy,sz),localLook:new THREE.Vector3(lookX,1.5,lookZ)};
  }

  /* ==========================================================================
     4. FUTURISTIC 2024 WRAPAROUND BRUSHED STAINLESS-STEEL LOUVER FACADE
        + FIXED METALLIC CROWN ROOF + 4 SPIRAL RAMP TOWERS + X-RAY CUTAWAY
     ========================================================================== */
  // Brushed stainless-steel horizontal slat louver texture + night warm-gold/royal-blue concourse glow between slats!
  const steelFacadeTex=(lit)=>ctex(512,512,(x,W,H)=>{
    const r=rng(lit?2025:2024);
    if(lit){
      x.fillStyle='#05070c';x.fillRect(0,0,W,H);
      for(let y=0;y<H;y+=8){
        const open=(Math.sin(y*.05)+Math.cos(y*.13))>-.25;
        if(open){
          x.fillStyle=(y%48<8)?'#3b82f6':(r()<.78?'#ffcf7d':'#fbbf24');
          x.fillRect(0,y+5,W,2.4);
        }
      }
      // Diagonal architectural LED light crease!
      x.strokeStyle='#60a5fa';x.lineWidth=4;
      x.beginPath();x.moveTo(0,H*.82);x.lineTo(W,H*.18);x.stroke();
      return;
    }
    const g=x.createLinearGradient(0,0,W,H);
    g.addColorStop(0,'#d8dde3');g.addColorStop(.35,'#eef2f6');g.addColorStop(.68,'#c4ccd4');g.addColorStop(1,'#e3e7ec');
    x.fillStyle=g;x.fillRect(0,0,W,H);
    // Horizontal curved stainless-steel louver slats & ventilation shadow gaps
    for(let y=0;y<H;y+=8){
      x.fillStyle='rgba(255,255,255,.45)';x.fillRect(0,y,W,2.5);
      x.fillStyle='rgba(30,38,48,.52)';x.fillRect(0,y+5.2,W,2.2);
    }
    // Vertical structural rib joints every 32 px
    x.fillStyle='rgba(90,100,112,.28)';
    for(let i=0;i<W;i+=32)x.fillRect(i,0,1.5,H);
    // Sculptural diagonal crease highlight across the metallic skin
    x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=5;
    x.beginPath();x.moveTo(0,H*.82);x.lineTo(W,H*.18);x.stroke();
    grain(x,W,H,r,14000,['#fff','#8e97a2'],.08,1.5);
  });
  const facadeW=steelFacadeTex(false),facadeL=steelFacadeTex(true);
  facadeW.repeat.set(1,1);facadeL.repeat.set(1,1);

  const skinMat=new THREE.MeshStandardMaterial({
    map:facadeW,emissiveMap:facadeL,emissive:0xffffff,emissiveIntensity:.12,
    metalness:.76,roughness:.24,side:THREE.DoubleSide
  });
  // Separate material for the lower West Castellana skin so "Underground Cutaway" can turn it into X-Ray glass!
  const skinCutawayMat=skinMat.clone();
  const crownMat=M(0xdce2e8,{metalness:.68,roughness:.26,side:THREE.DoubleSide});
  const plinthDarkMat=M(0x1f252e,{metalness:.4,roughness:.45});

  // Sculpted 3-band curved stainless-steel envelope:
  // - Base colonnade & glass concourse entrance lobby (y = 0 -> 8.5 m)
  // - Flaring sculptural belly (y = 8.5 -> 36 m, bulging out to rx = 114, rz = 118)
  // - Sweeping upper wraparound crown curving inward over the 360° Skywalk to the fixed roof ring (y = 36 -> 59.5 m -> 56.8 m at inner megatruss!)
  {
    const NF=144;
    const rFoot=sring(NF,103,110,3.2,true);
    const rWaist=sring(NF,115,119,3.1,true);
    const rShoulder=sring(NF,111,116,3.2,true);
    const rRim=sring(NF,101,111,3.35,true);
    const rFixedInner=sring(NF,41.5,58.0,3.8,false);

    // Split lower envelope (0..36 m) into West (x < -15, cutaway-capable!) and East/North/South so X-Ray mode reveals the -30m Hypogeum!
    // Simpler & cleaner: build full upper crown + split lower waist ring by azimuth!
    const yRimFn=(th,x,z)=>58.2+3.6*Math.cos(th*2)+2.2*(x<0?1:0); // Taller dramatic West Castellana prow!
    const yShFn=(th,x)=>38.5+2.0*Math.cos(th*2)+(x<0?1.5:0);

    // Entrance glazed colonnade (0 -> 8.2 m)
    const lobbyGlass=loftRings(rFoot,-.2,rFoot,8.2,24,0,1,false);
    facadeGrp.add(new THREE.Mesh(lobbyGlass,vipGlassMat));

    // Split 0..NF segments into West Castellana sector (cos(th) < -0.25) vs Main sector for X-Ray Cutaway!
    function sectorLoft(rA,yA,rB,yB,westOnly,uRep=14,v0=0,v1=1){
      const pos=[],uv=[],idx=[];
      const yOf=(val,i)=>typeof val==='function'?val(rA[i][2],rA[i][0],rA[i][1]):val;
      let vCount=0;
      for(let i=0;i<NF;i++){
        const midX=(rA[i][0]+rA[i+1][0])/2;
        const isWest=midX<-28;
        if(isWest!==westOnly)continue;
        const i0=i,i1=i+1;
        pos.push(
          rA[i0][0],yOf(yA,i0),rA[i0][1], rB[i0][0],yOf(yB,i0),rB[i0][1],
          rA[i1][0],yOf(yA,i1),rA[i1][1], rB[i1][0],yOf(yB,i1),rB[i1][1]
        );
        uv.push(i0/NF*uRep,v0, i0/NF*uRep,v1, i1/NF*uRep,v0, i1/NF*uRep,v1);
        idx.push(vCount,vCount+1,vCount+2, vCount+1,vCount+3,vCount+2);
        vCount+=4;
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setIndex(idx);g.computeVertexNormals();return g;
    }

    // Main 3-sided brushed steel wraparound facade
    const mainLower=mergeGeometries([
      sectorLoft(rFoot,8.0,rWaist,23.5,false,16,0,.45),
      sectorLoft(rWaist,23.5,rShoulder,yShFn,false,16,.45,.82),
    ]);
    facadeGrp.add(Object.assign(new THREE.Mesh(mainLower,skinMat),{castShadow:true,receiveShadow:true}));

    // West Castellana brushed steel facade (turns ghostly translucent in Underground Cutaway mode!)
    const westLower=mergeGeometries([
      sectorLoft(rFoot,8.0,rWaist,23.5,true,16,0,.45),
      sectorLoft(rWaist,23.5,rShoulder,yShFn,true,16,.45,.82),
    ]);
    const westSkinMesh=new THREE.Mesh(westLower,skinCutawayMat);
    westSkinMesh.castShadow=westSkinMesh.receiveShadow=true;
    facadeGrp.add(westSkinMesh);

    // Upper sweeping metallic crown (yShoulder -> yRim) + Fixed Outer Roof Deck sloping cleanly into the 41.5x58m Megatruss opening!
    const upperSkin=loftRings(rShoulder,yShFn,rRim,yRimFn,16,.75,1.0,false);
    facadeGrp.add(Object.assign(new THREE.Mesh(upperSkin,skinMat),{castShadow:true,receiveShadow:true}));

    const fixedRoofDeck=loftRings(rRim,yRimFn,rFixedInner,57.2,12,0,1,false);
    // Also add underside soffit of fixed roof so looking up from the 360° Pitch Camera looks realistic!
    const fixedRoofSoffit=loftRings(rRim,(th,x,z)=>yRimFn(th,x,z)-1.4,rFixedInner,55.8,12,0,1,true);
    facadeGrp.add(Object.assign(new THREE.Mesh(mergeGeometries([fixedRoofDeck,fixedRoofSoffit]),crownMat),{castShadow:true,receiveShadow:true}));

    // 4 Historic Corner Spiral Ramp Towers (Torres A, B, C, D) clad in curved metallic louver rings
    for(const [tx,tz] of [[-86,-88],[88,-88],[88,88],[-86,88]]){
      const tw=new THREE.Mesh(new THREE.CylinderGeometry(11.5,12.2,48,24),plinthDarkMat);
      tw.position.set(tx,24,tz);tw.castShadow=true;facadeGrp.add(tw);
      for(let y=6;y<=44;y+=6.2){
        const ringM=new THREE.Mesh(new THREE.CylinderGeometry(12.5,12.5,2.2,24),crownMat);
        ringM.position.set(tx,y,tz);facadeGrp.add(ringM);
      }
    }

    // Iconic Illuminated "ESTADIO SANTIAGO BERNABÉU" & Real Madrid Crest Badge on the West Castellana Prow!
    const badgeTex=ctex(1024,192,(x,W,H)=>{
      x.fillStyle='rgba(10,20,44,.0)';x.clearRect(0,0,W,H);
      // Golden Royal Crest emblem circle + cross/crown
      x.strokeStyle='#f5c542';x.lineWidth=7;
      x.beginPath();x.arc(110,104,54,0,Math.PI*2);x.stroke();
      x.fillStyle='#0f2d72';x.beginPath();x.arc(110,104,48,0,Math.PI*2);x.fill();
      x.fillStyle='#f5c542';x.font='700 54px "Barlow Condensed", sans-serif';x.textAlign='center';x.textBaseline='middle';
      x.fillText('RM',110,108);
      x.fillRect(92,32,36,14);x.fillRect(106,18,8,16); // Crown
      // Crisp illuminated brushed-white & gold stadium title
      x.textAlign='left';
      x.fillStyle='#ffffff';x.font='700 78px "Barlow Condensed", sans-serif';
      x.fillText('SANTIAGO BERNABÉU',192,88);
      x.fillStyle='#f5c542';x.font='700 34px "Barlow Condensed", sans-serif';
      x.fillText('REAL MADRID C.F.  ·  EST. 1947',195,146);
    });
    const badgeMat=new THREE.MeshStandardMaterial({map:badgeTex,emissiveMap:badgeTex,emissive:0xffffff,emissiveIntensity:1.2,transparent:true,depthWrite:false,side:THREE.DoubleSide});
    const westSign=new THREE.Mesh(new THREE.PlaneGeometry(54,10.2).rotateY(-Math.PI/2),badgeMat);
    westSign.position.set(-121.8,44.5,0);
    facadeGrp.add(westSign);
    const eastSign=new THREE.Mesh(new THREE.PlaneGeometry(50,9.5).rotateY(Math.PI/2),badgeMat);
    eastSign.position.set(124.8,43.0,0);
    facadeGrp.add(eastSign);

    // Granite & Travertine Pedestrian Esplanade Plinth around the stadium perimeter (leaving the [-43..+43] x [-57.8..+57.8] pitch well & -30m Hypogeum shaft 100% open!)
    // East + North + South plazas stay solid; West Castellana plaza hides in Cutaway Mode so you can also see into the -30m cave from Paseo de la Castellana!
    const esplanadeMat=M(0xd6d2c9,{roughness:.82});
    const espEast=new THREE.Mesh(new THREE.BoxGeometry(87,.36,248),esplanadeMat);
    espEast.position.set(86.5,-.18,0);espEast.receiveShadow=true;facadeGrp.add(espEast);
    const espNorth=new THREE.Mesh(new THREE.BoxGeometry(86,.36,66.2),esplanadeMat);
    espNorth.position.set(0,-.18,-90.9);espNorth.receiveShadow=true;facadeGrp.add(espNorth);
    const espSouth=new THREE.Mesh(new THREE.BoxGeometry(86,.36,66.2),esplanadeMat);
    espSouth.position.set(0,-.18,90.9);espSouth.receiveShadow=true;facadeGrp.add(espSouth);
    const espWest=new THREE.Mesh(new THREE.BoxGeometry(93,.36,248),esplanadeMat);
    espWest.position.set(-89.5,-.18,0);espWest.receiveShadow=true;facadeGrp.add(espWest);

    ctx.setStadiumCutaway=v=>{
      skinCutawayMat.transparent=v;
      skinCutawayMat.opacity=v?.16:1.0;
      skinCutawayMat.depthWrite=!v;
      skinCutawayMat.needsUpdate=true;
      espWest.visible=!v;
    };
  }

  ctx.onNight(isN=>{
    skinMat.emissiveIntensity=isN?1.15:.12;
    skinCutawayMat.emissiveIntensity=isN?1.15:.12;
    vipGlassMat.emissiveIntensity=isN?1.1:.45;
    haloLedMat.emissiveIntensity=isN?1.45:1.15;
  });

  return{
    drawHaloBoard,
    updateSpidercam,
    spiderRig,
    bowlGrp,
    facadeGrp,
    haloGrp,
  };
}
