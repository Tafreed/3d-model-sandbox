// mechanisms detail module for Estadio Santiago Bernabéu (Real Madrid):
// 1. Fully functional 6-Tray Underground Hypogeum Pitch System (-30 m subterranean greenhouse cave,
//    transverse slide rails, hydraulic vertical lift carriages, magenta UV horticultural grow-lights,
//    irrigation booms, retractable UEFA goals, and multi-purpose Concert/Event floor beneath!)
// 2. Fully functional Retractable Roof System (4 monumental tubular megatrusses + 12 articulating
//    translucent PTFE/ETFE pneumatic cushion bays & sliding carrier bridge trusses sealing the bowl!)
import * as THREE from 'three';

export function build(ctx){
  const {ctex,grain,rng,C3,M,stadiumRoot}=ctx;
  const mechGrp=new THREE.Group();mechGrp.name='mechanisms';
  stadiumRoot.add(mechGrp);

  const pitchGrp=new THREE.Group();pitchGrp.name='pitchSystem';mechGrp.add(pitchGrp);
  const caveGrp=new THREE.Group();caveGrp.name='hypogeum';mechGrp.add(caveGrp);
  const roofGrp=new THREE.Group();roofGrp.name='retractableRoof';mechGrp.add(roofGrp);

  /* ==========================================================================
     1. HIGH-RES UEFA CHAMPIONS LEAGUE PITCH TEXTURE (SLICED ACROSS 6 TRAYS!)
     ========================================================================== */
  // Total mobile turf deck: W_DECK = 75.0 m (x in [-37.5, +37.5], 6 trays x 12.5 m), L_DECK = 112.0 m (z in [-56, +56])
  // Official UEFA playing pitch inside: 68.0 m x 105.0 m
  const W_DECK=75.0,L_DECK=112.0,N_TRAYS=6,TRAY_W=W_DECK/N_TRAYS,TRAY_H=1.22;
  const pitchTex=ctex(1536,2304,(x,W,H)=>{
    const r=rng(1902);
    // Base lush Madrid Bermuda hybrid turf + 18 mown transverse stripes
    const nStripes=18;
    const mx=m=>(m/W_DECK+.5)*W,mz=m=>(m/L_DECK+.5)*H;
    x.fillStyle='#245c2a';x.fillRect(0,0,W,H);
    for(let i=0;i<nStripes;i++){
      const z0=-52.5+i*(105/nStripes),z1=z0+(105/nStripes);
      x.fillStyle=i%2===0?'#2e7634':'#26662c';
      x.fillRect(mx(-34.6),mz(z0),mx(34.6)-mx(-34.6),mz(z1)-mz(z0));
    }
    // Subtle cross-mow longitudinal sheen bands
    for(let j=0;j<10;j++){
      const x0=-34+j*6.8;
      x.fillStyle=j%2===0?'rgba(255,255,255,.028)':'rgba(0,0,0,.028)';
      x.fillRect(mx(x0),mz(-52.5),mx(x0+6.8)-mx(x0),mz(52.5)-mz(-52.5));
    }
    grain(x,W,H,r,42000,['#1c4c21','#3c8c42','#2b6d31'],.22,1.8);

    // Subtle dark tray-joint hairline seams at the 5 tray boundaries
    x.fillStyle='rgba(15,35,18,.35)';
    for(let k=1;k<N_TRAYS;k++){
      const sx=mx(-W_DECK/2+k*TRAY_W);
      x.fillRect(sx-1,0,2,H);
    }

    // Crisp white UEFA pitch markings (68 m x 105 m)
    x.strokeStyle='#f5f7f5';x.fillStyle='#f5f7f5';
    x.lineWidth=Math.max(3,W*(0.14/W_DECK));
    const rect=(x0,z0,w,h)=>x.strokeRect(mx(x0),mz(z0),mx(x0+w)-mx(x0),mz(z0+h)-mz(z0));
    // Outer touchlines & goal lines
    rect(-34,-52.5,68,105);
    // Halfway line & center circle (r = 9.15 m)
    x.beginPath();x.moveTo(mx(-34),mz(0));x.lineTo(mx(34),mz(0));x.stroke();
    const rPx=mx(9.15)-mx(0);
    x.beginPath();x.arc(mx(0),mz(0),rPx,0,Math.PI*2);x.stroke();
    x.beginPath();x.arc(mx(0),mz(0),5,0,Math.PI*2);x.fill();

    // North (-52.5) & South (+52.5) Penalty Areas (40.32 x 16.5 m), 6-Yard Boxes (18.32 x 5.5 m), Spots (11 m) & D-Arcs
    for(const sg of [-1,1]){
      const gz=sg*52.5;
      rect(-20.16,sg<0?gz:gz-16.5,40.32,16.5);
      rect(-9.16,sg<0?gz:gz-5.5,18.32,5.5);
      const spZ=gz-sg*11.0;
      x.beginPath();x.arc(mx(0),mz(spZ),4.5,0,Math.PI*2);x.fill();
      // Penalty D-arc outside 16.5 m box
      const dAng=Math.acos(5.5/9.15);
      x.beginPath();
      if(sg<0)x.arc(mx(0),mz(spZ),rPx,Math.PI/2-dAng,Math.PI/2+dAng);
      else x.arc(mx(0),mz(spZ),rPx,-Math.PI/2-dAng,-Math.PI/2+dAng);
      x.stroke();
      // Corner arcs (1 m radius)
      for(const cx of [-34,34]){
        x.beginPath();
        const a0=sg<0?(cx<0?0:Math.PI/2):(cx<0?-Math.PI/2:Math.PI);
        x.arc(mx(cx),mz(gz),mx(1.2)-mx(0),a0,a0+Math.PI/2);
        x.stroke();
      }
    }
  });
  pitchTex.wrapS=pitchTex.wrapT=THREE.ClampToEdgeWrapping;

  /* ==========================================================================
     2. SUB-FLOOR CONCRETE MULTI-PURPOSE EVENT DECK & TRANSVERSE RAILS (y = -1.28 m)
     ========================================================================== */
  const eventTex=ctex(1024,1536,(x,W,H)=>{
    const r=rng(2024);
    x.fillStyle='#2a2e35';x.fillRect(0,0,W,H);
    // Polished concrete expansion grid
    x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=1.5;
    for(let i=0;i<=16;i++){x.beginPath();x.moveTo(i*W/16,0);x.lineTo(i*W/16,H);x.stroke()}
    for(let j=0;j<=24;j++){x.beginPath();x.moveTo(0,j*H/24);x.lineTo(W,j*H/24);x.stroke()}
    grain(x,W,H,r,20000,['#000','#fff'],.08,1.5);
    // Transverse heavy steel slide-rail channels
    x.fillStyle='#59626d';
    for(let k=0;k<14;k++){
      const py=(k+.5)/14*H;
      x.fillRect(0,py-3,W,6);
      x.fillStyle='#99a3ae';x.fillRect(0,py-1,W,2);x.fillStyle='#59626d';
    }
    // Center Event / Concert Arena emblem ring
    x.strokeStyle='rgba(212,175,55,.45)';x.lineWidth=5;
    x.beginPath();x.arc(W/2,H/2,120,0,Math.PI*2);x.stroke();
  });
  eventTex.wrapS=eventTex.wrapT=THREE.ClampToEdgeWrapping;

  // Sub-floor spans from East stand edge (x = +38.5) to the Hypogeum elevator shaft edge (x = -25.0)
  // West of x = -25.0 (x in [-41.0, -25.0]) is the open vertical Hypogeum shaft down to y = -30.0!
  const subFloorW=63.5; // x from -25.0 to +38.5 -> center at +6.75
  const subFloor=new THREE.Mesh(
    new THREE.BoxGeometry(subFloorW,0.5,116),
    M(0xffffff,{map:eventTex,roughness:.68,metalness:.15})
  );
  subFloor.position.set(6.75,-1.52,0);
  subFloor.receiveShadow=true;
  pitchGrp.add(subFloor);

  // Concert / Event Center Stage Assembly (rises on sub-floor when grass trays are stored underground!)
  const concertStage=new THREE.Group();
  concertStage.position.set(6,-1.26,0);
  concertStage.visible=false;
  {
    const stMat=M(0x161920,{roughness:.35,metalness:.55});
    const goldMat=new THREE.MeshStandardMaterial({color:0xf5c542,emissive:0xd49b18,emissiveIntensity:.85,roughness:.25,metalness:.6});
    const cyanMat=new THREE.MeshStandardMaterial({color:0x38bdf8,emissive:0x0ea5e9,emissiveIntensity:.95,roughness:.2});
    // Main 360-degree diamond concert stage + catwalks
    const addSt=(geo,mat,x,y,z,cast=false)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;concertStage.add(m);return m};
    addSt(new THREE.CylinderGeometry(13,14,1.3,8),stMat,0,.65,0,true);
    addSt(new THREE.CylinderGeometry(13.3,13.3,.16,8),goldMat,0,1.32,0);
    addSt(new THREE.BoxGeometry(4.2,1.1,54),stMat,0,.55,0);
    addSt(new THREE.BoxGeometry(4.4,.12,54.2),cyanMat,0,1.12,0);
    // 4 Concert lighting truss towers
    const trMat=M(0x9aa3ad,{metalness:.75,roughness:.28});
    for(const [tx,tz] of [[-11,-11],[11,-11],[-11,11],[11,11]]){
      const p=new THREE.Mesh(new THREE.BoxGeometry(.65,13,.65),trMat);p.position.set(tx,6.5,tz);concertStage.add(p);
      const sp=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),cyanMat);sp.position.set(tx,13.2,tz);concertStage.add(sp);
    }
    addSt(new THREE.TorusGeometry(11.5,.28,8,32).rotateX(Math.PI/2),goldMat,0,12.8,0);
  }
  pitchGrp.add(concertStage);

  /* ==========================================================================
     3. THE 6 ARTICULATED FULL-LENGTH GRASS PITCH TRAYS + UEFA GOALS
     ========================================================================== */
  const traySteelMat=M(0x4a525c,{metalness:.62,roughness:.4});
  const traySoilMat=M(0x3b2d22,{roughness:.95});
  const turfBaseMat=M(0xffffff,{map:pitchTex,roughness:.84,metalness:.02});
  const railWheelMat=M(0xd4a017,{metalness:.55,roughness:.35});

  function makeSlicedTrayGeo(idx){
    // Top grass surface with exact UV slice [idx/6, (idx+1)/6]
    const top=new THREE.PlaneGeometry(TRAY_W-.06,L_DECK,1,1).rotateX(-Math.PI/2);
    const uv=top.attributes.uv;
    const u0=idx/N_TRAYS,u1=(idx+1)/N_TRAYS;
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i); // 0 or 1
      uv.setX(i,u0+u*(u1-u0));
    }
    return top;
  }

  const TRAYS=[];
  for(let i=0;i<N_TRAYS;i++){
    const g=new THREE.Group();
    const xHome=-W_DECK/2+(i+.5)*TRAY_W; // -31.25, -18.75, -6.25, +6.25, +18.75, +31.25
    // Turf top mesh
    const turf=new THREE.Mesh(makeSlicedTrayGeo(i),turfBaseMat);
    turf.position.y=0;
    turf.receiveShadow=true;
    g.add(turf);
    // Rootzone / drainage / heating layer
    const soil=new THREE.Mesh(new THREE.BoxGeometry(TRAY_W-.14,.42,L_DECK-.1),traySoilMat);
    soil.position.y=-.22;
    g.add(soil);
    // Heavy structural steel box-girder tray chassis + 14 bogie wheel beams
    const steel=new THREE.Mesh(new THREE.BoxGeometry(TRAY_W-.08,.78,L_DECK-.04),traySteelMat);
    steel.position.y=-.82;
    steel.castShadow=steel.receiveShadow=true;
    g.add(steel);
    for(let k=0;k<14;k++){
      const bz=-L_DECK/2+(k+.5)*(L_DECK/14);
      const bog=new THREE.Mesh(new THREE.BoxGeometry(TRAY_W-.02,.22,.65),railWheelMat);
      bog.position.set(0,-1.22,bz);
      g.add(bog);
    }
    g.position.set(xHome,0,0);
    pitchGrp.add(g);
    // Shelf depths inside the -30m Hypogeum cave: Tray 0 (westmost) goes deepest (-26.5 m) -> Tray 5 goes to -5.0 m!
    const yShelf=-26.5+i*4.3;
    TRAYS.push({grp:g,idx:i,xHome,yShelf});
  }

  // Retractable UEFA Goals & Corner Flags (fold flat when trays retract!)
  const goalsGrp=new THREE.Group();
  {
    const postMat=M(0xf7f8fa,{roughness:.25,metalness:.2});
    const netMat=new THREE.MeshBasicMaterial({color:0xe8eef5,wireframe:true,transparent:true,opacity:.32});
    for(const sg of [-1,1]){
      const gz=sg*52.5;
      const gg=new THREE.Group();gg.position.set(0,0,gz);
      // 7.32 m x 2.44 m crossbar & posts
      for(const px of [-3.66,3.66]){
        const p1=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,2.44,10),postMat);p1.position.set(px,1.22,0);p1.castShadow=true;gg.add(p1);
        const p2=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.44,8),postMat);p2.position.set(px,1.22,sg*1.9);gg.add(p2);
      }
      const cb=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,7.38,10).rotateZ(Math.PI/2),postMat);cb.position.set(0,2.44,0);cb.castShadow=true;gg.add(cb);
      const net=new THREE.Mesh(new THREE.BoxGeometry(7.3,2.42,1.9,14,6,5),netMat);
      net.position.set(0,1.21,sg*.95);
      gg.add(net);
      goalsGrp.add(gg);
      // Corner flags
      for(const cx of [-34,34]){
        const fp=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.5,6),postMat);
        fp.position.set(cx,.75,gz);goalsGrp.add(fp);
        const fl=new THREE.Mesh(new THREE.PlaneGeometry(.45,.32),M(0xf5c518,{side:THREE.DoubleSide}));
        fl.position.set(cx+.22,1.34,gz);goalsGrp.add(fl);
      }
    }
  }
  pitchGrp.add(goalsGrp);

  /* ==========================================================================
     4. 30-METRE-DEEP UNDERGROUND HYPOGEUM GREENHOUSE CAVE (x in [-42.5, -24.5], y in [-30.0, -1.25])
     ========================================================================== */
  // Visible through the open elevator shaft, from inside via "360° Underground Cave Cam",
  // and from outside Paseo de la Castellana when "Underground Cutaway / X-Ray" is toggled!
  const CAVE_X=-33.2,CAVE_W=18.6,CAVE_L=118.0,CAVE_BOT=-30.0;
  const concCaveMat=M(0x7c828a,{roughness:.88,side:THREE.DoubleSide});
  const darkWallMat=M(0x363b42,{roughness:.9});
  const steelColMat=M(0xd49b18,{metalness:.58,roughness:.36}); // Heavy yellow hydraulic lift columns
  const shelfMat=M(0x58616c,{metalness:.65,roughness:.38});
  const uvGrowMat=new THREE.MeshStandardMaterial({color:0xf472b6,emissive:0xd946ef,emissiveIntensity:1.4,roughness:.2});
  const caveGlassMat=new THREE.MeshPhysicalMaterial({color:0x88c0e0,transparent:true,opacity:.22,roughness:.1,metalness:.1,depthWrite:false,side:THREE.DoubleSide});

  // Cave floor (-30.0 m), East internal retaining wall (x = -24.0), North & South end diaphragm walls (z = +-59.0)
  const addCv=(geo,mat,x,y,z,rec=false)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.receiveShadow=rec;caveGrp.add(m);return m};
  addCv(new THREE.BoxGeometry(CAVE_W+1.6,.8,CAVE_L+1.6),darkWallMat,CAVE_X,CAVE_BOT-.4,0,true);
  addCv(new THREE.BoxGeometry(.9,29.0,CAVE_L+1.2),concCaveMat,CAVE_X+CAVE_W/2+.4,CAVE_BOT+14.5,0);
  for(const sz of [-1,1]){
    addCv(new THREE.BoxGeometry(CAVE_W+1.6,29.0,.9),concCaveMat,CAVE_X,CAVE_BOT+14.5,sz*(CAVE_L/2+.4));
  }
  // West Outer Diaphragm Wall: solid concrete normally, switches to clear X-Ray architectural glass in Cutaway Mode!
  const westSolidWall=new THREE.Mesh(new THREE.BoxGeometry(.9,29.2,CAVE_L+1.6),concCaveMat);
  westSolidWall.position.set(CAVE_X-CAVE_W/2-.4,CAVE_BOT+14.6,0);
  caveGrp.add(westSolidWall);
  const westGlassWall=new THREE.Mesh(new THREE.PlaneGeometry(CAVE_L,28.8).rotateY(-Math.PI/2),caveGlassMat);
  westGlassWall.position.set(CAVE_X-CAVE_W/2-.1,CAVE_BOT+14.5,0);
  westGlassWall.visible=false;
  caveGrp.add(westGlassWall);

  // 10 pairs of Heavy Yellow Hydraulic Vertical Lift Columns (-30 m to -1.3 m) + Animated Elevator Carriages
  for(let k=0;k<10;k++){
    const cz=-52+k*(104/9);
    for(const sx of [-1,1]){
      const colMesh=new THREE.Mesh(new THREE.BoxGeometry(.75,28.8,.75),steelColMat);
      colMesh.position.set(CAVE_X+sx*(TRAY_W/2+1.25),CAVE_BOT+14.4,cz);
      caveGrp.add(colMesh);
    }
  }
  const liftCarriage=new THREE.Group();
  for(let k=0;k<6;k++){
    const cz=-48+k*(96/5);
    const beam=new THREE.Mesh(new THREE.BoxGeometry(TRAY_W+3.0,.55,.85),steelColMat);
    beam.position.set(CAVE_X,-.35,cz);
    liftCarriage.add(beam);
  }
  caveGrp.add(liftCarriage);

  // 6 Underground Greenhouse Shelf Brackets + Magenta/UV Horticultural LED Grow-Light Arrays + Irrigation Booms!
  const shelfLights=[];
  for(let i=0;i<N_TRAYS;i++){
    const ys=-26.5+i*4.3;
    // Left & right cantilevered shelf ledges along the 118 m cave
    for(const sx of [-1,1]){
      const ledge=new THREE.Mesh(new THREE.BoxGeometry(1.6,.38,L_DECK+1),shelfMat);
      ledge.position.set(CAVE_X+sx*(TRAY_W/2+1.0),ys-1.35,0);
      caveGrp.add(ledge);
    }
    // Ceiling-mounted Horticultural UV LED Grow-Light Rigs & Misting Booms 2.4 m above each stored grass tray!
    const growRig=new THREE.Group();
    const yLight=ys+2.45;
    for(let b=0;b<12;b++){
      const bz=-50+b*(100/11);
      const bar=new THREE.Mesh(new THREE.BoxGeometry(TRAY_W-.8,.14,.32),uvGrowMat);
      bar.position.set(CAVE_X,yLight,bz);
      growRig.add(bar);
    }
    // Longitudinal HVAC & irrigation supply pipe
    const pipeM=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,L_DECK-4,8).rotateX(Math.PI/2),shelfMat);
    pipeM.position.set(CAVE_X-TRAY_W*.32,yLight+.22,0);
    growRig.add(pipeM);
    caveGrp.add(growRig);
    shelfLights.push(growRig);
  }
  // Ambient interior cave point lights (horticultural magenta + maintenance warm white)
  const cavePt1=new THREE.PointLight(0xe879f9,0,65,1.2);cavePt1.position.set(CAVE_X,-11,-24);caveGrp.add(cavePt1);
  const cavePt2=new THREE.PointLight(0xe879f9,0,65,1.2);cavePt2.position.set(CAVE_X,-19,24);caveGrp.add(cavePt2);
  const cavePt3=new THREE.PointLight(0xffe4b5,1.5,75,1.1);cavePt3.position.set(CAVE_X,-7,0);caveGrp.add(cavePt3);

  // West Touchline Hydraulic Hatch Cover (seals gap x in [-42.5, -37.5] when pitch is deployed, swings open to let trays drop!)
  const westHatch=new THREE.Mesh(new THREE.BoxGeometry(5.2,.45,L_DECK+2),M(0x285f2e,{roughness:.88}));
  westHatch.position.set(-40.1,-.2,0);
  pitchGrp.add(westHatch);

  /* ==========================================================================
     5. MONUMENTAL FIXED ROOF MEGATRUSTS & ANIMATED RETRACTABLE PTFE/ETFE ROOF
     ========================================================================== */
  // Fixed Megatruss Ring: 2 Longitudinal (E/W at x = +-39 m) & 2 Transverse (N/S at z = +-56 m) tubular trusses at y = 55.5..60.5 m
  const megaMat=M(0xe6ebf0,{metalness:.48,roughness:.32});
  const trackMat=M(0x88929d,{metalness:.72,roughness:.28});
  const Y_ROOF=56.2,TRUSS_H=4.6;
  {
    const parts=[];
    const addBar=(a,b,r=.38)=>{
      const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();
      if(L<.05)return;
      const g=new THREE.CylinderGeometry(r,r,L,8,1);
      const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
      g.applyMatrix4(new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),q,new THREE.Vector3(1,1,1)));
      parts.push(g);
    };
    // Longitudinal East & West Megatrusses (x = +-39 m, z = -76..+76 m) with gentle 3.2 m arch crown!
    const archY=z=>Y_ROOF+3.2*(1-(z/76)**2);
    for(const sx of [-1,1]){
      const x=sx*39.0,N=24;
      for(let i=0;i<N;i++){
        const z0=-76+i*(152/N),z1=-76+(i+1)*(152/N);
        const yb0=archY(z0),yb1=archY(z1),yt0=yb0+TRUSS_H,yt1=yb1+TRUSS_H;
        addBar([x,yb0,z0],[x,yb1,z1],.44);
        addBar([x,yt0,z0],[x,yt1,z1],.48);
        addBar([x,yb0,z0],[x,yt0,z0],.3);
        addBar([x,yb0,z0],[x,yt1,z1],.26);
      }
      // Sliding roof carrier rail beam
      const rail=new THREE.BoxGeometry(.95,.85,122);
      rail.translate(sx*37.2,Y_ROOF+1.2,0);
      roofGrp.add(new THREE.Mesh(rail,trackMat));
    }
    // Transverse North & South Megatrusses (z = +-57 m, x = -56..+56 m)
    for(const sz of [-1,1]){
      const z=sz*57.0,N=18,yb=archY(z);
      for(let i=0;i<N;i++){
        const x0=-56+i*(112/N),x1=-56+(i+1)*(112/N);
        const c0=2.2*(1-(x0/56)**2),c1=2.2*(1-(x1/56)**2);
        addBar([x0,yb+c0,z],[x1,yb+c1,z],.42);
        addBar([x0,yb+TRUSS_H+c0,z],[x1,yb+TRUSS_H+c1,z],.46);
        addBar([x0,yb+c0,z],[x0,yb+TRUSS_H+c0,z],.28);
        addBar([x0,yb+c0,z],[x1,yb+TRUSS_H+c1,z],.24);
      }
    }
    const mg=ctx.mergeGeometries(parts);
    const mm=new THREE.Mesh(mg,megaMat);mm.castShadow=mm.receiveShadow=true;roofGrp.add(mm);
  }

  // Animated Retractable Roof Cushions: 6 North + 6 South Articulating Translucent PTFE/ETFE Arch Bays!
  const ptfeTex=ctex(256,256,(x,W,H)=>{
    const g=x.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#dde6ef');g.addColorStop(.5,'#f7fafc');g.addColorStop(1,'#cfdbe7');
    x.fillStyle=g;x.fillRect(0,0,W,H);
    x.strokeStyle='rgba(110,126,142,.45)';x.lineWidth=2;
    for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*W/8,0);x.lineTo(i*W/8,H);x.stroke()}
  });
  const ptfeMat=new THREE.MeshPhysicalMaterial({
    map:ptfeTex,color:0xf4f8fc,emissive:0x8ab4f8,emissiveIntensity:.06,
    transparent:true,opacity:.91,roughness:.24,metalness:.05,transmission:.14,side:THREE.DoubleSide
  });
  const archRibMat=M(0xd6dde4,{metalness:.6,roughness:.3});

  // Unit arch cushion geometry (width = 76.4 m across x in [-38.2, +38.2], unit depth z in [0, 1], crowned +4.8 m in center)
  const unitCushionGeo=(()=>{
    const NX=22,g=new THREE.PlaneGeometry(76.4,1,NX,1).rotateX(-Math.PI/2).translate(0,0,.5);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const px=p.getX(i),pz=p.getZ(i);
      const arch=4.8*(1-(px/38.2)**2);
      const pillow=Math.sin(pz*Math.PI)*.65; // pneumatic pillow bulge!
      p.setY(i,arch+pillow);
    }
    g.computeVertexNormals();
    return g;
  })();
  const unitRibGeo=(()=>{
    const NX=22,pts=[];
    for(let i=0;i<=NX;i++){
      const x=-38.2+i*(76.4/NX);
      pts.push(new THREE.Vector3(x,4.8*(1-(x/38.2)**2),0));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.34,8,false);
  })();

  const N_BAYS=6; // 6 bays per half (12 total across 114 m opening: each bay expands from 1.4 m parked to 9.5 m closed!)
  const roofHalves=[];
  for(const side of [-1,1]){ // -1 = North half (z = -57 -> 0), +1 = South half (z = +57 -> 0)
    const bays=[],ribs=[];
    for(let b=0;b<N_BAYS;b++){
      const cush=new THREE.Mesh(unitCushionGeo,ptfeMat);
      cush.castShadow=cush.receiveShadow=true;
      roofGrp.add(cush);
      bays.push(cush);
      const rib=new THREE.Mesh(unitRibGeo,archRibMat);
      rib.castShadow=true;
      roofGrp.add(rib);
      ribs.push(rib);
    }
    // Leading heavy bridge girder with Real Madrid navy/gold trim!
    const lead=new THREE.Group();
    lead.add(new THREE.Mesh(unitRibGeo,M(0x1b365d,{metalness:.65,roughness:.28})));
    // Carrier bogies riding on East & West rails
    for(const sx of [-1,1]){
      const bog=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.2,3.4),M(0xd4a017,{metalness:.6,roughness:.3}));
      bog.position.set(sx*37.2,.4,0);lead.add(bog);
    }
    roofGrp.add(lead);
    roofHalves.push({side,bays,ribs,lead});
  }

  /* ==========================================================================
     6. KINEMATIC STATE CONTROLLERS: setRoofClose(0..1), setPitchRetract(0..1), setCutaway(bool)
     ========================================================================== */
  const ss=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

  let curRoof=0,curPitch=0,curCutaway=false;

  function setRoofClose(r){
    curRoof=Math.max(0,Math.min(1,r));
    const e=ss(curRoof);
    // Garage anchor at z = +-57.0 m; leading edge travels from +-48.6 m (parked stack of 6 x 1.4m bays) to 0.0 m (closed seal!)
    const zAnchor=57.0;
    const span=8.4+e*(57.0-8.4); // 8.4 m parked -> 57.0 m closed
    const bayLen=span/N_BAYS;
    for(const {side,bays,ribs,lead} of roofHalves){
      for(let b=0;b<N_BAYS;b++){
        const zStart=side*(zAnchor-(b+1)*bayLen);
        const cush=bays[b];
        cush.position.set(0,Y_ROOF+1.6,Math.min(zStart,zStart+side*bayLen));
        cush.scale.set(1,0.55+0.45*e,bayLen);
        // Pleat fold height boost when accordion-compressed
        ribs[b].position.set(0,Y_ROOF+1.6,side*(zAnchor-b*bayLen));
      }
      lead.position.set(0,Y_ROOF+1.65,side*(zAnchor-span));
    }
  }

  function setPitchRetract(p){
    curPitch=Math.max(0,Math.min(1,p));
    // 1. Fold UEFA goals & corner flags smoothly in first 7%
    const gF=1-ss(curPitch/.07);
    goalsGrp.visible=gF>.02;
    goalsGrp.scale.set(1,Math.max(.01,gF),1);

    // 2. Open West Touchline Hypogeum Hatch (0.02..0.10) & close at end if desired (keep open while >0.03 so shaft is visible)
    const hOpen=ss((curPitch-.01)/.08);
    westHatch.position.set(-40.1-hOpen*3.8,-.2-hOpen*1.4,0);
    westHatch.rotation.z=hOpen*.45;

    // 3. Sequentially retract each of the 6 trays (window of p in [0.06, 0.94])
    let activeLiftY=-1.3;
    let storedCount=0;
    for(let i=0;i<N_TRAYS;i++){
      const tr=TRAYS[i];
      const t0=.06+i*(.84/N_TRAYS),tSpan=.84/N_TRAYS*1.12;
      const loc=Math.max(0,Math.min(1,(curPitch-t0)/tSpan));
      // Phase A (loc 0..0.48): unlock/drop 0.08m & roll westward along transverse rails from xHome to CAVE_X (-33.2)
      // Phase B (loc 0.48..1.0): hydraulic elevator lowers tray vertically from y = -0.15 down to tr.yShelf (-26.5 .. -5.0 m)
      let x=tr.xHome,y=0;
      if(loc<=0){
        x=tr.xHome;y=0;
      } else if(loc<.48){
        const k=ss(loc/.48);
        x=tr.xHome+(CAVE_X-tr.xHome)*k;
        y=-.12*Math.min(1,loc/.12);
        if(k>.75)activeLiftY=y;
      } else {
        const k=ss((loc-.48)/.52);
        x=CAVE_X;
        y=-.12+(tr.yShelf+.12)*k;
        if(k<.98)activeLiftY=y;
        if(k>.65)storedCount++;
      }
      tr.grp.position.set(x,y,0);
      // Keep horticultural UV grow-light rigs illuminated inside the subterranean greenhouse cave!
      shelfLights[i].visible=true;
    }
    liftCarriage.position.y=activeLiftY;

    // 4. Glow underground horticultural UV lights (boosted when trays are stored or cutaway is active)
    const uvOn=storedCount/N_TRAYS;
    const caveGlow=Math.max(2.8,curCutaway?5.2:uvOn*5.0);
    cavePt1.intensity=caveGlow;
    cavePt2.intensity=caveGlow;

    // 5. Reveal Multi-Purpose 360° Concert / Event Arena Stage once all 6 grass trays are safely underground!
    const stageK=ss((curPitch-.88)/.11);
    concertStage.visible=stageK>.01;
    concertStage.position.y=-1.26-(1-stageK)*2.2;
    concertStage.scale.setScalar(.85+.15*stageK);
  }

  function setCutaway(v){
    curCutaway=!!v;
    westSolidWall.visible=!curCutaway;
    westGlassWall.visible=curCutaway;
    setPitchRetract(curPitch);
  }

  ctx.onNight(isN=>{
    ptfeMat.emissiveIntensity=isN?.28:.06;
  });

  setRoofClose(0.0);
  setPitchRetract(0.0);

  return{
    setRoofClose,
    setPitchRetract,
    setCutaway,
    getState:()=>({roof:curRoof,pitch:curPitch,cutaway:curCutaway}),
    caveCenter:new THREE.Vector3(CAVE_X,-15,0),
  };
}
