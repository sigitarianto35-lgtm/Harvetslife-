const socket=io();
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x87ceeb);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,1000);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setSize(innerWidth,innerHeight); document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x6b8e23,1.1));
const sun=new THREE.DirectionalLight(0xffffff,.8); sun.position.set(100,150,50); scene.add(sun);

const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshLambertMaterial({color:0x7cb342}));
ground.rotation.x=-Math.PI/2; scene.add(ground);

let isProducerPreview=false;
const state={nama:'Petani Baru',gender:'PRIA',stamina:100,coin:1000,water:15,x:-180,z:-150,speed:.35};
const inventory=[
 {id:'cangkul',name:'Cangkul Besi',cat:'BARANG',icon:'⛏️',qty:1,price:120,desc:'Alat untuk mengolah petak rumput.'},
 {id:'gembor',name:'Gembor 15x Siram',cat:'BARANG',icon:'💧',qty:1,price:80,desc:'Menyimpan maksimal 15 kali siram.'},
 {id:'keranjang',name:'Keranjang Panen',cat:'BARANG',icon:'🧺',qty:1,price:60,desc:'Alat untuk mengumpulkan hasil panen.'},
 {id:'wortel',name:'Bibit Wortel',cat:'BARANG',icon:'🥕',qty:9,price:55,desc:'Tumbuh 2 menit nyata.'},
 {id:'tomat',name:'Bibit Tomat',cat:'BARANG',icon:'🍅',qty:5,price:65,desc:'Tumbuh 2,5 menit nyata.'},
 {id:'jagung',name:'Bibit Jagung',cat:'BARANG',icon:'🌽',qty:5,price:70,desc:'Tumbuh 3 menit nyata.'},
 {id:'pupuk',name:'Pupuk Organik',cat:'BARANG',icon:'🪴',qty:5,price:25,desc:'Mempercepat pertumbuhan dan meningkatkan peluang kualitas panen.'},
 {id:'roti',name:'Roti Bekal',cat:'MAKANAN',icon:'🍞',qty:3,price:20,desc:'Memulihkan stamina saat dikonsumsi.'}
];

function farmer(color=0x1976d2){
 const g=new THREE.Group();
 const skin=new THREE.MeshLambertMaterial({color:0xffccbc});
 const cloth=new THREE.MeshLambertMaterial({color});
 const dark=new THREE.MeshLambertMaterial({color:0x263238});
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.75,8,16),cloth); body.position.y=1;
 const head=new THREE.Mesh(new THREE.SphereGeometry(.43,16,16),skin); head.position.y=1.9;
 const hat=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.12,16),new THREE.MeshLambertMaterial({color:0xfbc02d})); hat.position.y=2.3;
 const leftArm=new THREE.Mesh(new THREE.CapsuleGeometry(.11,.5,6,10),skin); leftArm.position.set(-.48,1.15,0);
 const rightArm=leftArm.clone(); rightArm.position.set(.48,1.15,0);
 const leftLeg=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.55,6,10),dark); leftLeg.position.set(-.18,.42,0);
 const rightLeg=leftLeg.clone(); rightLeg.position.set(.18,.42,0);
 g.add(body,head,hat,leftArm,rightArm,leftLeg,rightLeg);
 g.userData={body,leftArm,rightArm,leftLeg,rightLeg}; return g;
}
function npc(name,x,z,color,job='petani'){
 const g=farmer(color); g.position.set(x,0,z); g.userData.name=name; g.userData.job=job; scene.add(g);
 const propMat=(c)=>new THREE.MeshLambertMaterial({color:c});
 // Aksesori kerja agar profesi NPC mudah dikenali dari kejauhan.
 if(job==='jual'){const basket=new THREE.Mesh(new THREE.CylinderGeometry(.35,.28,.35,12),propMat(0x8d5524));basket.position.set(.62,.72,.1);g.add(basket);}
 if(job==='benih'){const bag=new THREE.Mesh(new THREE.BoxGeometry(.42,.48,.25),propMat(0x8bc34a));bag.position.set(.58,1.05,.05);g.add(bag);}
 if(job==='alat'){const tool=new THREE.Mesh(new THREE.BoxGeometry(.12,1.2,.12),propMat(0x795548));tool.position.set(.62,1.1,.05);tool.rotation.z=-.35;g.add(tool);}
 if(job==='tutorial'){const book=new THREE.Mesh(new THREE.BoxGeometry(.42,.34,.12),propMat(0x1976d2));book.position.set(.55,1.15,.05);g.add(book);}
 if(job==='pupuk'){const sack=new THREE.Mesh(new THREE.BoxGeometry(.4,.52,.3),propMat(0x9e9e9e));sack.position.set(.6,.85,.05);g.add(sack);}
 if(job==='rumah'){const key=new THREE.Mesh(new THREE.TorusGeometry(.16,.045,6,12),propMat(0xffc107));key.position.set(.58,1.2,.1);g.add(key);}
 if(job==='pesanan'){const box=new THREE.Mesh(new THREE.BoxGeometry(.42,.42,.42),propMat(0xff9800));box.position.set(.6,.8,.05);g.add(box);}
 const c=document.createElement('canvas'); c.width=360;c.height=90; const ctx=c.getContext('2d');
 ctx.fillStyle='rgba(45,30,15,.82)';ctx.roundRect(4,4,352,82,16);ctx.fill();
 ctx.fillStyle='white';ctx.font='bold 27px Arial';ctx.textAlign='center';ctx.fillText(name,180,39);
 ctx.font='20px Arial';ctx.fillStyle='#ffe082';ctx.fillText(job.toUpperCase(),180,68);
 const tex=new THREE.CanvasTexture(c), mat=new THREE.SpriteMaterial({map:tex,transparent:true});
 const label=new THREE.Sprite(mat); label.scale.set(7,1.75,1); label.position.y=3.1; g.add(label); return g;
}
function makeNpcBuilding(n){
 const group=new THREE.Group(); group.position.set(n.x+9,0,n.z+2); scene.add(group);
 const mat=c=>new THREE.MeshLambertMaterial({color:c});
 const wall=new THREE.Mesh(new THREE.BoxGeometry(13,6,10),mat(n.wall||0xf1dfb7));wall.position.y=3;group.add(wall);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(9.5,4.5,4),mat(n.roof||0x9b4b32));roof.position.y=8;roof.rotation.y=Math.PI/4;roof.scale.z=.8;group.add(roof);
 const door=new THREE.Mesh(new THREE.BoxGeometry(1.8,3.4,.22),mat(0x68452d));door.position.set(0,1.7,5.12);group.add(door);
 const winMat=mat(0x8bd3e6);[-4.2,4.2].forEach(x=>{const w=new THREE.Mesh(new THREE.BoxGeometry(2,1.7,.18),winMat);w.position.set(x,3.6,5.12);group.add(w)});
 const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;const ctx=signCanvas.getContext('2d');ctx.fillStyle='#5d3a20';ctx.fillRect(0,0,512,128);ctx.fillStyle='#fff4d6';ctx.font='bold 42px Arial';ctx.textAlign='center';ctx.fillText(n.building,256,52);ctx.font='28px Arial';ctx.fillText(n.role,256,96);
 const sign=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(signCanvas)}));sign.scale.set(10,2.5,1);sign.position.set(0,9.2,5.3);group.add(sign);
 const path=new THREE.Mesh(new THREE.BoxGeometry(3,0.08,8),mat(0xb99a6b));path.position.set(0,.05,9);group.add(path);
 return group;
}
const npcRegistry = [
 {id:'jaja',name:'Pak Jaja',role:'Jual Hasil Panen',building:'Kios Hasil Panen',job:'jual',x:-20,z:110,color:0xff9800,wall:0xf4d5a5,roof:0xb65b32},
 {id:'sari',name:'Mbak Sari',role:'Toko Benih',building:'Toko Bibit Sari',job:'benih',x:55,z:175,color:0x9c27b0,wall:0xf4c9d8,roof:0x8e4aa8},
 {id:'budi',name:'Pak Budi',role:'Upgrade Alat',building:'Bengkel Alat Tani',job:'alat',x:-70,z:95,color:0x6d4c41,wall:0xd6c3a5,roof:0x65432f},
 {id:'tani',name:'Bu Tani',role:'Panduan Pertanian',building:'Pondok Belajar Tani',job:'tutorial',x:-95,z:145,color:0x43a047,wall:0xd8e7b8,roof:0x548b3b},
 {id:'darto',name:'Pak Darto',role:'Pupuk & Perlengkapan',building:'Gudang Pertanian',job:'pupuk',x:95,z:120,color:0x1565c0,wall:0xc9d9e7,roof:0x315f91},
 {id:'rina',name:'Bu Rina',role:'Rumah & Furnitur',building:'Galeri Rumah Rina',job:'rumah',x:125,z:70,color:0xad1457,wall:0xf1c8d7,roof:0xa64e70},
 {id:'anton',name:'Pak Anton',role:'Pesanan Hasil Panen',building:'Pos Pengiriman',job:'pesanan',x:155,z:135,color:0xef6c00,wall:0xe8d3ae,roof:0x9a6b3e}
];
const npcObjects={};
npcRegistry.forEach(n=>{npcObjects[n.id]=npc(n.name,n.x,n.z,n.color,n.job);n.buildingObject=makeNpcBuilding(n)});

// Karakter pemain utama (didefinisikan eksplisit agar bisa bergerak dan masuk bangunan).
const player=farmer(0x1976d2); player.position.set(state.x,0,state.z); scene.add(player);
// Label nama pemain selalu menempel di atas kepala dan menghadap kamera.
function makePlayerNameTag(name){
 const c=document.createElement('canvas'); c.width=512; c.height=112;
 const ctx=c.getContext('2d');
 ctx.fillStyle='rgba(25,45,30,.88)'; ctx.beginPath(); ctx.roundRect(8,8,496,96,24); ctx.fill();
 ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=5; ctx.stroke();
 ctx.fillStyle='#ffffff'; ctx.font='bold 48px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle';
 ctx.fillText(String(name||'Pemain').slice(0,22),256,57);
 const texture=new THREE.CanvasTexture(c); texture.minFilter=THREE.LinearFilter;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
 sprite.scale.set(4.8,1.05,1); sprite.position.set(0,3.05,0); sprite.renderOrder=10;
 sprite.userData.canvas=c; sprite.userData.texture=texture; return sprite;
}
function setPlayerNameTag(group,name){
 if(group.userData.nameTag){group.remove(group.userData.nameTag);group.userData.nameTag.material.map?.dispose();group.userData.nameTag.material.dispose();}
 group.userData.name=String(name||'Pemain'); group.userData.nameTag=makePlayerNameTag(group.userData.name); group.add(group.userData.nameTag);
}
setPlayerNameTag(player,state.nama);
const remotePlayers=new Map();
function addRemotePlayer(data){
 if(!data||!data.id||data.id===socket.id)return;
 let g=remotePlayers.get(data.id);
 if(!g){g=farmer(parseInt(data.warnaBaju)||0x1976d2);setPlayerNameTag(g,data.nama);scene.add(g);remotePlayers.set(data.id,g);}
 else if(g.userData.name!==data.nama)setPlayerNameTag(g,data.nama);
 g.position.set(Number(data.x)||0,Number(data.y)||0,Number(data.z)||0);
}
function removeRemotePlayer(id){const g=remotePlayers.get(id);if(g){scene.remove(g);g.traverse(o=>{if(o.material){o.material.dispose();}});remotePlayers.delete(id);}}
let activeInterior=null;
const interiorRooms={};
function makeInterior(n){
 const room=new THREE.Group(); room.position.set(n.x+9,0,n.z+2); room.visible=false; scene.add(room);
 const mat=c=>new THREE.MeshLambertMaterial({color:c});
 const floor=new THREE.Mesh(new THREE.BoxGeometry(12,.22,10),mat(0xb98c60)); floor.position.y=.02; room.add(floor);
 const rug=new THREE.Mesh(new THREE.BoxGeometry(5,.06,3),mat(0x9b5140));rug.position.set(0,.16,-.5);room.add(rug);
 // Dinding belakang dan samping; dinding depan dibuat dua sisi agar pintu tetap terbuka.
 const wallMat=mat(n.wall||0xf1dfb7);
 const back=new THREE.Mesh(new THREE.BoxGeometry(12,4,.22),wallMat);back.position.set(0,2,-5);room.add(back);
 [-1,1].forEach(side=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.22,4,10),wallMat);w.position.set(side*6,2,0);room.add(w)});
 [-1,1].forEach(side=>{const w=new THREE.Mesh(new THREE.BoxGeometry(4.4,4,.22),wallMat);w.position.set(side*3.8,2,5);room.add(w)});
 const beam=new THREE.Mesh(new THREE.BoxGeometry(12,.25,.3),mat(0x68452d));beam.position.set(0,4.05,0);room.add(beam);
 const counter=new THREE.Mesh(new THREE.BoxGeometry(4,.95,1),mat(n.job==='benih'?0x8bc34a:0x8d6e63));counter.position.set(0,.65,-2.7);room.add(counter);
 const table=new THREE.Mesh(new THREE.BoxGeometry(2.5,.18,1.5),mat(0x8d5524));table.position.set(-3,.95,1);room.add(table);
 [-3.8,-2.2].forEach(x=>{const leg=new THREE.Mesh(new THREE.BoxGeometry(.15,.9,.15),mat(0x68452d));leg.position.set(x,.48,1);room.add(leg)});
 // Furnitur tematik sesuai profesi/pemilik bangunan.
 if(n.job==='rumah'){
  const bed=new THREE.Mesh(new THREE.BoxGeometry(3.2,.55,2.2),mat(0x795548));bed.position.set(3,.45,-2);room.add(bed);
  const pillow=new THREE.Mesh(new THREE.BoxGeometry(1.1,.25,.8),mat(0xfff3e0));pillow.position.set(3,.85,-2.5);room.add(pillow);
  const cabinet=new THREE.Mesh(new THREE.BoxGeometry(1.4,2.2,.8),mat(0x6d4c41));cabinet.position.set(4.8,1.1,2);room.add(cabinet);
 } else if(n.job==='benih'){
  for(let i=0;i<3;i++){const sack=new THREE.Mesh(new THREE.CylinderGeometry(.42,.48,.8,10),mat([0x8bc34a,0xffc107,0x8d6e63][i]));sack.position.set(-4.2+i*1.5,.55,-2.5);room.add(sack)}
 } else if(n.job==='alat'){
  for(let i=0;i<3;i++){const tool=new THREE.Mesh(new THREE.BoxGeometry(.18,2.2,.18),mat(0x795548));tool.position.set(4.4-i*.7,1.3,-3.8);tool.rotation.z=-.12;room.add(tool)}
 } else if(n.job==='jual'||n.job==='pesanan'){
  for(let i=0;i<3;i++){const crate=new THREE.Mesh(new THREE.BoxGeometry(.9,.8,.9),mat([0x8d5524,0xb77936,0x6d8d45][i]));crate.position.set(-4+i*1.2,.55,-3.8);room.add(crate)}
 } else {
  const shelf=new THREE.Mesh(new THREE.BoxGeometry(4,.25,.8),mat(0x795548));shelf.position.set(3,2.2,-4);room.add(shelf);
  for(let i=0;i<4;i++){const jar=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.55,10),mat(0x9ccc65));jar.position.set(1.5+i*.9,2.6,-4);room.add(jar)}
 }
 const lamp=new THREE.PointLight(0xffe2a8,1.4,22);lamp.position.set(0,3.5,0);room.add(lamp);
 const npcInside=npcObjects[n.id];
 interiorRooms[n.id]={group:room,building:n.buildingObject,npc:npcInside,originalNpc:npcInside.position.clone(),door:{x:n.x+9,z:n.z+7.2}};
}
npcRegistry.forEach(makeInterior);
function closestDoor(){let best=null,dBest=3.4;for(const n of npcRegistry){const d=interiorRooms[n.id].door,dist=Math.hypot(player.position.x-d.x,player.position.z-d.z);if(dist<dBest){best=n;dBest=dist}}return best;}
function enterInterior(n){if(activeInterior||!n)return;const r=interiorRooms[n.id];activeInterior=n.id;r.building.visible=false;r.group.visible=true;r.npc.position.set(n.x+9,0,n.z+2-1.2);r.npc.visible=true;player.position.set(n.x+9,0,n.z+2+3.2);player.rotation.y=Math.PI;state.x=player.position.x;state.z=player.position.z;showActionHint('🏠 Masuk '+n.building+' — tekan E untuk keluar');updateDoorButton();}
function exitInterior(){if(!activeInterior)return;const id=activeInterior,n=npcRegistry.find(x=>x.id===id),r=interiorRooms[id];r.group.visible=false;r.building.visible=true;r.npc.position.copy(r.originalNpc);r.npc.visible=true;player.position.set(r.door.x,0,r.door.z+1.6);activeInterior=null;state.x=player.position.x;state.z=player.position.z;showActionHint('🚪 Anda sudah keluar dari rumah');updateDoorButton();}
function useDoor(){if(activeInterior){exitInterior();return;}const n=closestDoor();if(n)enterInterior(n);else showActionHint('🚪 Dekati pintu rumah untuk masuk');}
function updateDoorButton(){const b=document.getElementById('houseDoorBtn');if(!b)return;b.textContent=activeInterior?'🚪 Keluar Rumah':'🏠 Masuk Rumah';b.style.display=(activeInterior||closestDoor())?'block':'none';}


// ===== JARINGAN JALAN DESA & AKSES DEPAN SETIAP BANGUNAN =====
function roadMaterial(color){return new THREE.MeshLambertMaterial({color});}
const roadAsphalt=roadMaterial(0x555b60), roadEdge=roadMaterial(0xc8c0ad), roadWalk=roadMaterial(0xd8c9a8), roadLine=roadMaterial(0xf5edcf), roadGrass=roadMaterial(0x6b9b45);
function roadSegment(x1,z1,x2,z2,width,material,y=.07){
 const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,.12,len),material);
 mesh.position.set((x1+x2)/2,y,(z1+z2)/2);mesh.rotation.y=Math.atan2(dx,dz);scene.add(mesh);return mesh;
}
function roadsideStrip(x1,z1,x2,z2,width,offset,side,material,y=.12){
 const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),nx=dz/len, nz=-dx/len;
 const sign=side==='left'?1:-1;
 const ox=nx*offset*sign,oz=nz*offset*sign;
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,.16,len),material);
 mesh.position.set((x1+x2)/2+ox,y,(z1+z2)/2+oz);mesh.rotation.y=Math.atan2(dx,dz);scene.add(mesh);return mesh;
}
// Jalan desa utama membentang di depan deretan bangunan NPC.
const villageRoad={x1:-112,x2:184,z:205,width:9};
roadSegment(villageRoad.x1,villageRoad.z,villageRoad.x2,villageRoad.z,villageRoad.width,roadAsphalt,.08);
// Trotoar dan tepi jalan di kedua sisi jalan utama.
for(const side of ['left','right']){
 roadsideStrip(villageRoad.x1,villageRoad.z,villageRoad.x2,villageRoad.z,1.15,5.15,side,roadEdge,.13);
 roadsideStrip(villageRoad.x1,villageRoad.z,villageRoad.x2,villageRoad.z,2.4,6.85,side,roadWalk,.14);
}
// Garis marka putus-putus di tengah jalan utama.
for(let x=villageRoad.x1+7;x<villageRoad.x2-4;x+=15){
 const dash=new THREE.Mesh(new THREE.BoxGeometry(5,.035,.16),roadLine);dash.position.set(x,.155,villageRoad.z);scene.add(dash);
}
// Setiap bangunan mendapat halaman berpaving dan jalur akses langsung ke jalan utama.
npcRegistry.forEach(n=>{
 const bx=n.x+9,bz=n.z+2,doorZ=bz+5.2,joinZ=villageRoad.z;
 // Halaman depan yang lebih lebar dari jalur pintu bawaan.
 const apron=new THREE.Mesh(new THREE.BoxGeometry(8,.13,5),roadWalk);apron.position.set(bx,.105,doorZ+2.2);scene.add(apron);
 // Jalur penghubung dari halaman rumah ke jalan desa.
 roadSegment(bx,doorZ+4.5,bx,joinZ,4.6,roadWalk,.12);
 // Bingkai tepi jalur agar rapi dan mudah terlihat.
 [-1,1].forEach(side=>{
  const border=new THREE.Mesh(new THREE.BoxGeometry(.18,.18,Math.max(1,joinZ-(doorZ+4.5))),roadEdge);
  border.position.set(bx+side*2.38,.19,(doorZ+4.5+joinZ)/2);scene.add(border);
 });
 // Batu pijakan kecil di sisi halaman.
 [-3.7,3.7].forEach(dx=>{
  const tile=new THREE.Mesh(new THREE.BoxGeometry(1.25,.12,1.25),roadEdge);tile.position.set(bx+dx,.12,doorZ+2.2);scene.add(tile);
 });
});
// Lampu jalan sederhana di sepanjang jalan utama.
function makeRoadLamp(x,z){
 const poleMat=roadMaterial(0x4b4032),glowMat=new THREE.MeshBasicMaterial({color:0xffe5a0});
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,4.2,8),poleMat);pole.position.set(x,2.1,z);scene.add(pole);
 const arm=new THREE.Mesh(new THREE.BoxGeometry(.9,.1,.1),poleMat);arm.position.set(x+.38,4.05,z);scene.add(arm);
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.23,10,8),glowMat);lamp.position.set(x+.72,3.9,z);scene.add(lamp);
}
for(let x=-100;x<=180;x+=40){makeRoadLamp(x,198.8);}

// ===== SISTEM FARMING HARVESTLIFE =====
const cropCatalog = {
  wortel:{name:'Wortel', icon:'🥕', grow:120, seedPrice:55, sell:90, harvestMode:'SINGLE'},
  tomat:{name:'Tomat', icon:'🍅', grow:150, seedPrice:65, sell:110, harvestMode:'SINGLE'},
  jagung:{name:'Jagung', icon:'🌽', grow:180, seedPrice:70, sell:125, harvestMode:'SINGLE'},
  kentang:{name:'Kentang', icon:'🥔', grow:150, seedPrice:60, sell:105, harvestMode:'SINGLE'},
  selada:{name:'Selada', icon:'🥬', grow:100, seedPrice:45, sell:80, harvestMode:'SINGLE'},
  stroberi:{name:'Stroberi', icon:'🍓', grow:140, seedPrice:80, sell:140, harvestMode:'SINGLE'},
  bawang:{name:'Bawang', icon:'🧅', grow:130, seedPrice:50, sell:95, harvestMode:'SINGLE'},
  cabai:{name:'Cabai', icon:'🌶️', grow:160, seedPrice:75, sell:135, harvestMode:'SINGLE'},
  labu:{name:'Labu', icon:'🎃', grow:220, seedPrice:90, sell:170, harvestMode:'SINGLE'},
  terong:{name:'Terong', icon:'🍆', grow:170, seedPrice:70, sell:125, harvestMode:'SINGLE'},
  timun:{name:'Timun', icon:'🥒', grow:130, seedPrice:60, sell:105, harvestMode:'SINGLE'},
  kacang:{name:'Kacang', icon:'🫘', grow:160, seedPrice:55, sell:100, harvestMode:'SINGLE'},
  padi:{name:'Padi', icon:'🌾', grow:240, seedPrice:85, sell:155, harvestMode:'SINGLE'},
  bayam:{name:'Bayam', icon:'🌿', grow:90, seedPrice:40, sell:70, harvestMode:'SINGLE'},
  melon:{name:'Melon', icon:'🍈', grow:210, seedPrice:100, sell:185, harvestMode:'SINGLE'},
  semangka:{name:'Semangka', icon:'🍉', grow:260, seedPrice:120, sell:220, harvestMode:'SINGLE'},
  nanas:{name:'Nanas', icon:'🍍', grow:280, seedPrice:130, sell:240, harvestMode:'SINGLE'},
  ubi:{name:'Ubi', icon:'🍠', grow:190, seedPrice:65, sell:120, harvestMode:'SINGLE'}
};
const fruitTrees = {
  apel:{name:'Apel', icon:'🍎', grow:300, sell:260, harvestMode:'REPEAT', regrow:180},
  mangga:{name:'Mangga', icon:'🥭', grow:330, sell:290, harvestMode:'REPEAT', regrow:210},
  jeruk:{name:'Jeruk', icon:'🍊', grow:300, sell:240, harvestMode:'REPEAT', regrow:180},
  pisang:{name:'Pisang', icon:'🍌', grow:360, sell:310, harvestMode:'REPEAT', regrow:240},
  kelapa:{name:'Kelapa', icon:'🥥', grow:420, sell:360, harvestMode:'REPEAT', regrow:300}
};

const farm = {plots:[], selectedSeed:'wortel', level:1, exp:0, nextExp:100, totalHarvest:0};
let equippedItem='cangkul';
const npcState={toolLevel:1,houseFurniture:[],delivery:null};
function getRegion(x=player?.position?.x??state.x,z=player?.position?.z??state.z){
  if(x>=-300&&x<0&&z>=-300&&z<0) return 'DESA HARAPAN';
  if(x>=0&&x<300&&z>=-300&&z<0) return 'PERTANIAN';
  if(x>=0&&x<300&&z>=0&&z<180) return 'HUTAN & BUKIT';
  if(x>=-300&&x<0&&z>=0&&z<180) return 'LEMBAH & SUNGAI';
  if(x>=-300&&x<0&&z>=180&&z<=300) return 'KOTA AGRIBISNIS';
  if(x>=0&&x<=300&&z>=180&&z<=300) return 'PELABUHAN';
  return 'DESA HARAPAN';
}
function getToolStats(){
  const lv=Math.max(1,Math.min(5,Number(npcState.toolLevel)||1));
  return {
    level:lv,
    range:8+(lv-1)*2,
    waterCapacity:15+(lv>=3?3:0)+(lv>=5?2:0),
    staminaDiscount:lv>=4?1:0,
    harvestBonus:lv>=5?1:0,
    speed:.35+(lv-1)*.05,
    regions:{
      cangkul:'PERTANIAN',
      gembor:'PERTANIAN + LEMBAH & SUNGAI (isi air)',
      benih:'PERTANIAN',
      keranjang:'PERTANIAN + KOTA AGRIBISNIS (jual hasil)'
    }
  };
}
// Siklus cuaca harian HARVESTLIFE:
// 1 hari game = 24 menit nyata. Default awal selalu CERAH/PANAS.
// Hujan turun 2 kali sehari, masing-masing 6 jam game:
// 06:00-12:00 dan 18:00-24:00. Hujan otomatis menyiram tanaman.
const weather = {type:'CERAH', endsAt:Date.now()+360000, lastGameMinute:-1};
function getGameMinute(){
  const realSeconds=Math.floor(Date.now()/1000);
  return realSeconds%1440; // 1440 detik nyata = 24 jam game = 1 hari game
}
function weatherForGameMinute(gameMinute){
  if(gameMinute>=360 && gameMinute<720) return {type:'HUJAN', label:'🌧️ Hujan'};
  if(gameMinute>=1080 && gameMinute<1440) return {type:'HUJAN', label:'🌧️ Hujan'};
  return {type:'CERAH', label:'☀️ Terang/Panas'};
}
function applyWeatherForGameTime(force=false){
  const gm=getGameMinute();
  const target=weatherForGameMinute(gm);
  if(!force && target.type===weather.type && weather.lastGameMinute===gm) return;
  const changed=target.type!==weather.type;
  weather.type=target.type;
  weather.lastGameMinute=gm;
  const nextBoundary=target.type==='HUJAN' ? (gm<720?720:1440) : (gm<360?360:1080);
  const secondsUntilBoundary=(nextBoundary-gm);
  weather.endsAt=Date.now()+Math.max(1,secondsUntilBoundary)*1000;
  const weatherEl=document.getElementById('weather');
  if(weatherEl) weatherEl.textContent=target.label;
  if(changed && target.type==='HUJAN'){
    for(const p of farm.plots){
      if(p.status==='TUMBUH' && p.crop){
        p.watered=true; p.moisture=100; p.lastWater=Date.now();
        p.waterDeadline=Date.now()+45000;
      }
    }
    showActionHint('🌧️ Hujan turun selama 6 jam game — tanaman tersiram otomatis');
  } else if(changed && target.type==='CERAH'){
    showActionHint('☀️ Cuaca kembali terang/panas — perhatikan air tanaman');
  }
}
const plantVisualGroup = new THREE.Group();
scene.add(plantVisualGroup);
const farmGroup = new THREE.Group();
scene.add(farmGroup);

// Visual 3D tanaman: benih -> tunas -> tanaman besar -> berbuah -> siap panen.
function makePlantVisual(crop, stage, ready=false){
  const g=new THREE.Group();
  const stemMat=new THREE.MeshLambertMaterial({color:0x2e7d32});
  const leafMat=new THREE.MeshLambertMaterial({color:0x43a047});
  const fruitMat=new THREE.MeshLambertMaterial({color:ready?0xffb300:0xff7043});
  if(stage===0){
    const mound=new THREE.Mesh(new THREE.SphereGeometry(.18,.8,8),new THREE.MeshLambertMaterial({color:0x5d4037}));
    mound.scale.y=.35; g.add(mound);
  } else if(stage===1){
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.035,.055,.42,8),stemMat); stem.position.y=.25; g.add(stem);
    for(let i=0;i<2;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.16,8,8),leafMat);leaf.scale.set(1.5,.35,.7);leaf.position.set(i?-.12:.12,.4,i?.03:-.03);leaf.rotation.z=i?-.3:.3;g.add(leaf)}
  } else if(stage===2){
    const h=.8;
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.055,.08,h,8),stemMat);stem.position.y=h/2;g.add(stem);
    for(let i=0;i<4;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),leafMat);leaf.scale.set(1.8,.38,.8);leaf.position.set(Math.cos(i*1.57)*.22,.3+i*.12,Math.sin(i*1.57)*.18);leaf.rotation.z=i%2?.35:-.35;g.add(leaf)}
  } else {
    const h=1.05;
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,h,8),stemMat);stem.position.y=h/2;g.add(stem);
    for(let i=0;i<5;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.24,8,8),leafMat);leaf.scale.set(1.9,.42,.85);leaf.position.set(Math.cos(i*1.256)*.28,.35+i*.12,Math.sin(i*1.256)*.2);leaf.rotation.z=(i%2?.35:-.35);g.add(leaf)}
    // buah terlihat jelas pada tahap berbuah/siap panen
    const fruitCount=ready?4:2;
    for(let i=0;i<fruitCount;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.13,10,10),fruitMat);f.position.set((i%2-.5)*.35,.72+(i%3)*.16,(i%2)*.22-.08);g.add(f)}
  }
  g.userData.crop=crop; g.userData.stage=stage; return g;
}
function makeTreeVisual(tree,stage,ready=false){
  const g=new THREE.Group();
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(stage>=2?.12:.07,stage>=2?.17:.1,stage>=2?1.5:.6,10),new THREE.MeshLambertMaterial({color:0x795548}));
  trunk.position.y=(stage>=2?0.75:0.3);g.add(trunk);
  if(stage<2){
    const crown=new THREE.Mesh(new THREE.SphereGeometry(stage===0?.18:.35,10,10),new THREE.MeshLambertMaterial({color:0x66bb6a}));crown.position.y=stage===0?.65:1.05;g.add(crown);
  } else {
    for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.SphereGeometry(.55,12,12),new THREE.MeshLambertMaterial({color:0x43a047}));crown.position.set((i-1)*.38,1.45+(i%2)*.18,(i%2-.5)*.3);g.add(crown)}
    if(ready){for(let i=0;i<6;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.13,10,10),new THREE.MeshLambertMaterial({color:0xffb300}));f.position.set((i%3-.9)*.3,1.35+(i%2)*.35,(i%2-.5)*.25);g.add(f)}}
  }
  g.userData.tree=tree;g.userData.stage=stage;return g;
}
function refreshPlantVisual(p){
  if(p.visual){plantVisualGroup.remove(p.visual);p.visual=null}
  if(p.status==='TUMBUH' || p.status==='SIAP_PANEN'){
    const st=cropStage(p);
    p.visual=makePlantVisual(p.crop,st,st>=3);
    p.visual.position.set(p.mesh.position.x,.2,p.mesh.position.z);
    plantVisualGroup.add(p.visual);
  }
}
function removePlantVisual(p){if(p.visual){plantVisualGroup.remove(p.visual);p.visual=null}}


function createFruitTreeOn2x2(x,z,treeId){
  const tree=fruitTrees[treeId]; if(!tree) return null;
  const visual=makeTreeVisual(tree,0,false);
  visual.position.set(x,.2,z); visual.userData.treeId=treeId; visual.userData.harvestMode=tree.harvestMode; visual.userData.regrow=tree.regrow;
  visual.scale.set(.9,.9,.9); plantVisualGroup.add(visual);
  // 2x2 footprint marker
  visual.userData.footprint={width:2,depth:2};
  return visual;
}
function createFarmPlots(){
  // 5x5 grid; 9 plots unlocked initially.
  const startX=-194, startZ=-164, gap=5.5;
  for(let r=0;r<5;r++){
    for(let c=0;c<5;c++){
      const id=r*5+c;
      const unlocked=id<9;
      const mesh=new THREE.Mesh(
        new THREE.BoxGeometry(4.7,.18,4.7),
        new THREE.MeshLambertMaterial({color:unlocked?0x8d6e63:0x4e342e})
      );
      mesh.position.set(startX+c*gap,.08,startZ+r*gap);
      mesh.userData.plotId=id;
      farmGroup.add(mesh);

      const marker=new THREE.Mesh(
        new THREE.CylinderGeometry(.45,.45,.12,16),
        new THREE.MeshLambertMaterial({color:unlocked?0x66bb6a:0x777777})
      );
      marker.position.set(mesh.position.x,.2,mesh.position.z);
      marker.userData.plotId=id;
      marker.visible=false;
      farmGroup.add(marker);

      farm.plots.push({
        id, row:r, col:c, unlocked,
        status:unlocked?'RUMPUT':'TERKUNCI',
        crop:null, plantedAt:0, lastWater:0, waterDeadline:0, watered:false, moisture:0, fertilized:false, visual:null,
        mesh, marker
      });
    }
  }
  updateFarmVisuals();
}
function nearestPlot(maxDist=getToolStats().range){
  let best=null, bestD=maxDist;
  for(const p of farm.plots){
    if(!p.unlocked) continue;
    const d=Math.hypot(player.position.x-p.mesh.position.x, player.position.z-p.mesh.position.z);
    if(d<bestD){best=p;bestD=d}
  }
  return best;
}
function setPlotColor(p,color){
  p.mesh.material.color.setHex(color);
}
function cropStage(p){
  if(!p.crop || !p.plantedAt) return 0;
  const elapsed=(Date.now()-p.plantedAt)/1000;
  const ratio=Math.min(1,elapsed/p.crop.grow);
  if(ratio>=1 && p.watered) return 3;
  if(ratio>=.66) return 2;
  if(ratio>=.33) return 1;
  return 0;
}
function updateFarmVisuals(){
  for(const p of farm.plots){
    if(!p.unlocked){
      setPlotColor(p,0x4e342e);
      continue;
    }
    if(p.status==='RUMPUT') setPlotColor(p,0x8d6e63);
    if(p.status==='GEMBUR') setPlotColor(p,0x6d4c41);
    if(p.status==='TUMBUH') setPlotColor(p,0x795548);
    if(p.status==='SIAP_PANEN') setPlotColor(p,0x558b2f);
    p.marker.visible=(p.status==='TUMBUH'||p.status==='SIAP_PANEN');
    if(p.marker.visible){
      const s=p.status==='SIAP_PANEN'?1.25:.75;
      p.marker.scale.set(s,s,s);
      p.marker.material.color.setHex(p.status==='SIAP_PANEN'?0xffc107:0x66bb6a);
    }
  }
}
function tillPlot(){
  const p=nearestPlot();
  if(!p) return showActionHint('📍 Dekati petak kebun');
  if(p.status!=='RUMPUT') return showActionHint('⛏️ Petak sudah diolah');
  const tool=getToolStats();
  const cost=Math.max(1,2-tool.staminaDiscount);
  if(state.stamina<cost) return showActionHint('⚠️ Stamina tidak cukup');
  spend(cost);
  p.status='GEMBUR';
  p.crop=null; p.watered=false; p.moisture=0; p.fertilized=false;
  updateFarmVisuals();
  playAction('hoe');
  showActionHint(`⛏️ Petak ${p.id+1} siap ditanami`);
}
function plantPlot(){
  const p=nearestPlot();
  if(!p) return showActionHint('📍 Dekati petak kebun');
  if(p.status!=='GEMBUR') return showActionHint('🌱 Cangkul tanah dulu');
  const seed=inventory.find(x=>x.id===farm.selectedSeed);
  if(!seed || seed.qty<1) return showActionHint('🌱 Benih tidak tersedia');
  const tool=getToolStats();
  const cost=Math.max(0,1-tool.staminaDiscount);
  if(state.stamina<cost) return showActionHint('⚠️ Stamina tidak cukup');
  spend(cost);
  seed.qty--;
  const crop=cropCatalog[farm.selectedSeed];
  p.status='TUMBUH';
  p.crop={id:farm.selectedSeed,...crop};
  p.plantedAt=Date.now();
  p.lastWater=Date.now();
  p.waterDeadline=Date.now()+45000; // 45 detik tanpa air -> layu/mati
  p.watered=false; p.moisture=0; p.fertilized=false; p.pest=false;
  refreshPlantVisual(p);
  updateFarmVisuals();
  playAction('seed');
  showActionHint(`🌱 Menanam ${crop.name}`);
}
function waterPlot(){
  const p=nearestPlot();
  if(!p) return showActionHint('📍 Dekati petak kebun');
  if(p.status!=='TUMBUH') return showActionHint('💧 Belum ada tanaman');
  if(state.water<=0) return showActionHint('💧 Gembor kosong — isi di sumur/sungai');
  if(p.watered) return showActionHint('💧 Tanaman ini sudah disiram');
  state.water--;
  p.watered=true;
  p.lastWater=Date.now();
  p.waterDeadline=Date.now()+45000;
  p.moisture=100;
  updateHUD();
updateFarmLevel();
  refreshPlantVisual(p);
  showActionHint('💧 Menyiram tanaman');
}
function harvestPlot(){
  const p=nearestPlot();
  if(!p) return showActionHint('📍 Dekati petak kebun');
  if(p.status!=='SIAP_PANEN') return showActionHint('🥕 Tanaman belum siap panen');
  const tool=getToolStats();
  const cost=Math.max(1,2-tool.staminaDiscount);
  if(state.stamina<cost) return showActionHint('⚠️ Stamina tidak cukup');
  spend(cost);
  const qualityRoll=Math.random() + (p.fertilized?.12:0);
  const quality=qualityRoll>.98?'EMAS':qualityRoll>.72?'PERAK':'BIASA';
  const multiplier=quality==='EMAS'?1.2:quality==='PERAK'?1.1:1;
  const amount=1 + Math.floor(Math.random()*3) + (quality==='EMAS'?1:0) + tool.harvestBonus;
  farm.totalHarvest += amount;
  gainFarmExp(25 + amount*5);
  const id=p.crop.id+'_panen_'+quality;
  let item=inventory.find(x=>x.id===id);
  if(!item){
    item={id,name:p.crop.name+' '+(quality==='BIASA'?'':quality),cat:'MAKANAN',icon:p.crop.icon,qty:0,price:Math.round(p.crop.sell*multiplier),desc:`Hasil panen ${quality}.`};
    inventory.push(item);
  }
  item.qty+=amount;
  showActionHint(`🧺 Panen ${p.crop.name} — ${quality} +${amount}`);
  removePlantVisual(p);
  p.status='GEMBUR'; p.crop=null; p.plantedAt=0; p.lastWater=0; p.waterDeadline=0; p.watered=false; p.moisture=0; p.fertilized=false;
  updateFarmVisuals(); renderBag();
}
function fertilizePlot(){
  const p=nearestPlot();
  if(!p) return showActionHint('📍 Dekati petak kebun');
  if(p.status!=='TUMBUH') return showActionHint('🪴 Pupuk hanya untuk tanaman tumbuh');
  const item=inventory.find(x=>x.id==='pupuk');
  if(!item || item.qty<1) return showActionHint('🪴 Pupuk habis');
  if(p.fertilized) return showActionHint('🪴 Tanaman sudah dipupuk');
  item.qty--; p.fertilized=true;
  gainFarmExp(8); renderBag();
  showActionHint('🪴 Pupuk diberikan — pertumbuhan dipercepat');
}
function refillWater(){
  const cap=getToolStats().waterCapacity;
  state.water=cap; updateHUD(); showActionHint(`💧 Gembor terisi ${cap}/${cap}`);
}
function gainFarmExp(amount){
  farm.exp += amount;
  while(farm.exp >= farm.nextExp){ farm.exp -= farm.nextExp; farm.level++; farm.nextExp = Math.round(100 * Math.pow(1.18, farm.level-1)); showActionHint(`⭐ Naik Level Petani! Lv ${farm.level}`); }
  updateFarmLevel();
}
function updateFarmLevel(){ const el=document.getElementById('farmLevel'); if(el) el.textContent=`🌱 Lv ${farm.level} · EXP ${farm.exp}/${farm.nextExp}`; }
function setWeather(){ applyWeatherForGameTime(true); }
function farmTick(){
  const now=Date.now(); let changed=false;
  applyWeatherForGameTime(false);
  for(const p of farm.plots){
    if(p.status==='TUMBUH' && p.crop){
      // Kelembapan tanah berkurang perlahan.
      if(p.lastWater) p.moisture=Math.max(0,100-((now-p.lastWater)/1000)*2);
      if(p.moisture<=0 && p.waterDeadline && now>p.waterDeadline){
        removePlantVisual(p); p.status='RUMPUT'; p.crop=null; p.plantedAt=0; p.lastWater=0; p.waterDeadline=0; p.watered=false;
        changed=true; showActionHint('🥀 Tanaman mati karena terlalu lama tidak disiram'); continue;
      }
      const elapsed=(now-p.plantedAt)/1000;
      const effectiveElapsed=elapsed + (p.fertilized ? elapsed*0.25 : 0);
      const oldStage=p.visual?.userData.stage ?? -1;
      const st=Math.min(3,Math.floor((effectiveElapsed/p.crop.grow)*4));
      if(effectiveElapsed>=p.crop.grow && p.moisture>0){p.status='SIAP_PANEN';changed=true}
      if(oldStage!==st || p.status==='SIAP_PANEN') { refreshPlantVisual(p); changed=true; }
    }
  }
  if(changed) updateFarmVisuals();
}
createFarmPlots();
setInterval(farmTick,1000);

// ===== ANIMASI GERAKAN RINGAN 1-2-3 + ALAT =====
function makeTool(kind){
 const g=new THREE.Group();
 const brown=new THREE.MeshLambertMaterial({color:0x8d5524});
 const metal=new THREE.MeshLambertMaterial({color:0x9e9e9e});
 const green=new THREE.MeshLambertMaterial({color:0x4caf50});
 if(kind==='hoe'){
   const handle=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.9,8),brown); handle.position.y=-.45;
   const blade=new THREE.Mesh(new THREE.BoxGeometry(.5,.08,.08),metal); blade.position.set(.18,-.02,0); blade.rotation.z=-.15;
   g.add(handle,blade);
 } else if(kind==='seed'){
   const pouch=new THREE.Mesh(new THREE.BoxGeometry(.28,.32,.18),green); pouch.position.y=-.35;
   const strap=new THREE.Mesh(new THREE.TorusGeometry(.15,.025,8,16,Math.PI),brown); strap.rotation.z=Math.PI/2; strap.position.y=-.15;
   g.add(pouch,strap);
 } else {
   const basket=new THREE.Mesh(new THREE.CylinderGeometry(.25,.2,.22,12),brown); basket.position.y=-.35;
   const handle=new THREE.Mesh(new THREE.TorusGeometry(.22,.025,8,16,Math.PI),brown); handle.position.y=-.18;
   g.add(basket,handle);
 }
 g.visible=false; return g;
}
const tools={hoe:makeTool('hoe'),seed:makeTool('seed'),basket:makeTool('basket')};
Object.values(tools).forEach(t=>player.add(t));
let actionBusy=false;
function showActionHint(msg){const h=document.getElementById('actionHint');h.textContent=msg;h.style.opacity='1';clearTimeout(showActionHint.t);showActionHint.t=setTimeout(()=>h.style.opacity='0',1000)}
function resetPose(){
 player.userData.leftArm.rotation.set(0,0,.15); player.userData.rightArm.rotation.set(0,0,-.15);
 player.userData.leftLeg.rotation.set(0,0,0); player.userData.rightLeg.rotation.set(0,0,0);
 Object.values(tools).forEach(t=>t.visible=false);
}
function attachTool(tool, side='right'){
 tool.visible=true;
 const hand=side==='right'?player.userData.rightArm:player.userData.leftArm;
 // tool follows the arm/hand area through the player's local space
 tool.position.set(side==='right'?0.58:-0.58,1.0,0.05);
 tool.rotation.set(0,0,side==='right'?-.35:.35);
}
function playAction(type){
 if(actionBusy) return;
 actionBusy=true;
 resetPose();
 const tool=tools[type];
 const start=performance.now(),duration=620;
 function frame(t){
   const p=Math.min(1,(t-start)/duration);
   const wave=Math.sin(p*Math.PI);
   const dip=Math.sin(p*Math.PI);
   if(type==='hoe'){
     attachTool(tool,'right');
     player.userData.rightArm.rotation.z=-.15-wave*1.25;
     player.userData.leftArm.rotation.z=.15-wave*.65;
     player.userData.rightArm.rotation.x=-wave*.35;
     tool.position.set(.55,1.02+wave*.1,.08+wave*.12);
     tool.rotation.z=-1.15+wave*1.75;
     player.position.y=Math.sin(p*Math.PI)*.035;
   } else if(type==='seed'){
     attachTool(tool,'left');
     player.userData.leftArm.rotation.z=.15-wave*.95;
     player.userData.rightArm.rotation.z=-.15-wave*.45;
     tool.position.set(-.48,1.02+wave*.15,.15+wave*.18);
     tool.rotation.z=.15+wave*.35;
     player.position.y=Math.sin(p*Math.PI)*.02;
   } else {
     attachTool(tool,'right');
     player.userData.rightArm.rotation.z=-.15-wave*.85;
     player.userData.leftArm.rotation.z=.15-wave*.55;
     player.userData.rightArm.rotation.x=wave*.3;
     tool.position.set(.5,1.0-wave*.45,.2+wave*.15);
     tool.rotation.z=wave*.18;
     player.position.y=-dip*.035;
   }
   if(p<1) requestAnimationFrame(frame);
   else { player.position.y=0; resetPose(); actionBusy=false; }
 }
 requestAnimationFrame(frame);
}
function action1(){tillPlot();}
function action2(){plantPlot();}
function action3(){harvestPlot();}
function action4(){waterPlot();}
function action5(){refillWater();}
function equipItem(id){
 const it=inventory.find(x=>x.id===id && x.qty>0);
 if(!it)return showActionHint('Barang tidak tersedia di tas');
 const usable=['cangkul','gembor','keranjang','pupuk'];
 if(cropCatalog[id]){farm.selectedSeed=id;equippedItem=id;}
 else if(usable.includes(id)){equippedItem=id;}
 else return showActionHint(`${it.name} bukan alat kerja`);
 updateToolAction();
 showActionHint(`Digunakan: ${it.name}`);
}
function updateToolAction(){
 const b=document.getElementById('toolAction'); if(!b)return;
 const it=inventory.find(x=>x.id===equippedItem);
 if(!it){equippedItem='cangkul';return updateToolAction();}
 const labels={cangkul:'Olah Tanah',gembor:state.water>0?'Siram':'Isi Air',keranjang:'Panen',pupuk:'Pupuk'};
 b.innerHTML=`${it.icon}<br>${labels[equippedItem]||it.name}`;
 b.title=`Sedang digunakan: ${it.name}`;
}
function useEquippedItem(){
 if(cropCatalog[equippedItem]) return plantPlot();
 if(equippedItem==='cangkul') return tillPlot();
 if(equippedItem==='keranjang') return harvestPlot();
 if(equippedItem==='pupuk') return fertilizePlot();
 if(equippedItem==='gembor') return state.water>0?waterPlot():refillWater();
}

// ===== NPC INTERAKSI =====
const npcPanel=document.createElement('div');
npcPanel.id='npcPanel';
npcPanel.style.cssText='display:none;position:fixed;z-index:80;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92%,460px);max-height:78vh;overflow:auto;background:#fff8e1;color:#3e2723;border:4px solid #6d4c41;border-radius:18px;padding:18px;box-shadow:0 14px 45px rgba(0,0,0,.4)';
document.body.appendChild(npcPanel);
function closeNpcPanel(){npcPanel.style.display='none'}
function openNpcPanel(npcId){
 const n=npcRegistry.find(x=>x.id===npcId); if(!n)return;
 let html=`<button id="npcClose" style="float:right">✖</button><h2>${n.name}</h2><p><b>${n.role}</b></p><div id="npcContent"></div>`;
 npcPanel.innerHTML=html; npcPanel.style.display='block'; document.getElementById('npcClose').onclick=closeNpcPanel;
 const c=document.getElementById('npcContent');
 if(npcId==='jaja') renderJaja(c);
 if(npcId==='sari') renderSari(c);
 if(npcId==='budi') renderBudi(c);
 if(npcId==='tani') renderTani(c);
 if(npcId==='darto') renderDarto(c);
 if(npcId==='rina') renderRina(c);
 if(npcId==='anton') renderAnton(c);
}
function npcButton(label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='display:block;width:100%;margin:7px 0;padding:10px;border:0;border-radius:10px;background:#43a047;color:#fff;font-weight:700';b.onclick=fn;return b}
function renderJaja(c){
 const crops=inventory.filter(i=>i.cat==='MAKANAN'&&i.id!=='roti'&&i.qty>0);
 let total=0; crops.forEach(i=>total+=i.qty*(i.price||0));
 c.innerHTML=`<p>Pak Jaja membeli hasil panen dari tas Anda.</p><p>Nilai penjualan saat ini: <b>${total} HC</b></p>`;
 const b=npcButton('🧺 Jual Semua Hasil Panen',()=>{let earned=0;inventory.forEach(i=>{if(i.cat==='MAKANAN'&&i.id!=='roti'&&i.qty>0){earned+=(i.price||0)*i.qty;i.qty=0}});if(earned<=0)return showActionHint('🧺 Belum ada hasil panen untuk dijual');state.coin+=earned;gainFarmExp(10);updateHUD();renderBag();showActionHint(`🪙 Hasil panen terjual +${earned} HC`);openNpcPanel('jaja')});c.appendChild(b);
}
function renderSari(c){
 c.innerHTML='<p>Pilih benih yang ingin dibeli.</p>';
 Object.entries(cropCatalog).forEach(([id,x])=>{const b=npcButton(`${x.icon} ${x.name} — ${x.seedPrice} HC`,()=>{if(state.coin<x.seedPrice)return showActionHint('🪙 HC tidak cukup');let it=inventory.find(i=>i.id===id);if(!it){it={id,name:'Bibit '+x.name,cat:'BARANG',icon:x.icon,qty:0,price:x.seedPrice,desc:`Bibit ${x.name}.`};inventory.push(it)}it.qty++;state.coin-=x.seedPrice;updateHUD();renderBag();showActionHint(`🌱 Membeli 1 Bibit ${x.name}`);openNpcPanel('sari')});c.appendChild(b)})
}
function renderBudi(c){
 const costs={2:300,3:650,4:1200,5:2000};
 const maxLevel=5;
 const next=npcState.toolLevel+1;
 const stats=getToolStats();
 const effects={
  2:'⛏️ Cangkul: jangkauan petak Pertanian menjadi 10 m. Gembor: tetap dipakai untuk menyiram di Pertanian. Gerak lebih cepat.',
  3:'💧 Gembor: kapasitas menjadi 18/18 untuk pekerjaan di Pertanian dan pengisian dilakukan di wilayah Lembah & Sungai. Jangkauan alat menjadi 12 m.',
  4:'⚡ Cangkul & keranjang panen di wilayah Pertanian menghemat 1 stamina setiap penggunaan. Jangkauan menjadi 14 m.',
  5:'⭐ Paket alat maksimal: cangkul lebih luas di Pertanian, gembor 20/20, kantong benih dan keranjang panen bekerja lebih cepat, serta panen mendapat +1 hasil. Hasil dapat dibawa ke Kota Agribisnis untuk dijual.'
 };
 const region=getRegion();
 if(npcState.toolLevel>=maxLevel){
   c.innerHTML=`<p>Level alat pertanian: <b>Lv ${npcState.toolLevel}</b></p><p>📍 Wilayah Anda: <b>${region}</b></p><p>🔨 Alat sudah mencapai level maksimum.</p><hr><p><b>Kegunaan Lv 5:</b> ${effects[5]}</p><p>⛏️ <b>Cangkul:</b> ${stats.regions.cangkul}</p><p>💧 <b>Gembor:</b> ${stats.regions.gembor}</p><p>🌱 <b>Kantong benih:</b> ${stats.regions.benih}</p><p>🧺 <b>Keranjang panen:</b> ${stats.regions.keranjang}</p><p>💧 Kapasitas air: <b>${stats.waterCapacity}</b></p><p>📍 Jangkauan alat: <b>${stats.range} m</b></p><p>⚡ Penghematan stamina: <b>${stats.staminaDiscount}</b></p><p>🧺 Bonus hasil panen: <b>+${stats.harvestBonus}</b></p>`;
   return;
 }
 const cost=costs[next];
 c.innerHTML=`<p>Level alat pertanian: <b>Lv ${npcState.toolLevel}</b></p><p>📍 Wilayah Anda: <b>${region}</b></p><p>Upgrade berikutnya: <b>Lv ${next}</b> — ${cost} HC</p><p><b>Kegunaan upgrade:</b> ${effects[next]}</p><hr><p>⛏️ <b>Cangkul:</b> ${stats.regions.cangkul}</p><p>💧 <b>Gembor:</b> ${stats.regions.gembor}</p><p>🌱 <b>Kantong benih:</b> ${stats.regions.benih}</p><p>🧺 <b>Keranjang panen:</b> ${stats.regions.keranjang}</p><hr><p style="font-size:12px;opacity:.8">Harga disusun berdasarkan ekonomi bibit dan hasil panen. Upgrade memberi manfaat sesuai alat dan wilayah penggunaannya.</p>`; c.appendChild(npcButton(`🔨 Upgrade alat ke Lv ${next} — ${cost} HC`,()=>{if(state.coin<cost)return showActionHint('🪙 HC tidak cukup');state.coin-=cost;npcState.toolLevel=next;state.speed=getToolStats().speed;updateHUD();showActionHint(`🔨 Alat naik ke Lv ${next} (-${cost} HC)`);saveGame(false);openNpcPanel('budi')}));
}
function renderTani(c){c.innerHTML='<p>🌱 <b>Tips Bertani</b></p><ul><li>Cangkul tanah sebelum menanam.</li><li>Siram tanaman sebelum kelembapan habis.</li><li>Pupuk sekali untuk mempercepat pertumbuhan.</li><li>Panen saat tanaman siap.</li><li>Jaga stamina agar tidak habis.</li></ul>';}
function renderDarto(c){
 c.innerHTML='<p>Perlengkapan pertanian:</p>';
 const items=[['pupuk','🪴 Pupuk Organik',25],['roti','🍞 Roti Bekal',20]];
 items.forEach(([id,label,price])=>c.appendChild(npcButton(`${label} — ${price} HC`,()=>{if(state.coin<price)return showActionHint('🪙 HC tidak cukup');const it=inventory.find(i=>i.id===id);if(!it)return;it.qty++;state.coin-=price;updateHUD();renderBag();showActionHint(`🛒 Membeli ${label}`)})));
}
function renderRina(c){
 const furniture=['🛏️ Tempat Tidur','📅 Kalender','🧊 Kulkas','📦 Peti Penyimpanan','🍳 Dapur','📺 TV'];
 c.innerHTML=`<p>Furnitur rumah: <b>${npcState.houseFurniture.length}/6</b></p>`;
 furniture.forEach((f,i)=>{const owned=npcState.houseFurniture.includes(i);const b=npcButton(`${owned?'✅':'🏠'} ${f}${owned?' (sudah dimiliki)':' — 150 HC'}`,()=>{if(owned)return;if(state.coin<150)return showActionHint('🪙 HC tidak cukup');state.coin-=150;npcState.houseFurniture.push(i);updateHUD();saveGame(false);showActionHint(`🏠 ${f} dibeli`);openNpcPanel('rina')});if(owned)b.disabled=true;c.appendChild(b)})
}
function makeDelivery(){
 const choices=Object.keys(cropCatalog).filter(id=>inventory.some(i=>i.id===id+'_panen_BIASA'&&i.qty>0));
 if(!choices.length)return null; const id=choices[Math.floor(Math.random()*choices.length)];const item=inventory.find(i=>i.id===id+'_panen_BIASA');return {id,qty:Math.min(3,item.qty),reward:(item.price||cropCatalog[id].sell)*Math.min(3,item.qty)*1.35};
}
function renderAnton(c){
 if(!npcState.delivery) npcState.delivery=makeDelivery();
 if(!npcState.delivery){c.innerHTML='<p>🚚 Belum ada pesanan yang cocok. Panen dulu lalu kembali.</p>';return;}
 const o=npcState.delivery;const item=inventory.find(i=>i.id===o.id+'_panen_BIASA');const have=item?item.qty:0;
 c.innerHTML=`<p>Pesanan: <b>${cropCatalog[o.id].name}</b> × <b>${o.qty}</b></p><p>Persediaan Anda: ${have}</p><p>Imbalan: <b>${Math.round(o.reward)} HC</b></p>`;
 c.appendChild(npcButton('🚚 Kirim Pesanan',()=>{const it=inventory.find(i=>i.id===o.id+'_panen_BIASA');if(!it||it.qty<o.qty)return showActionHint('📦 Hasil panen belum cukup');it.qty-=o.qty;state.coin+=Math.round(o.reward);npcState.delivery=null;gainFarmExp(20);updateHUD();renderBag();showActionHint('🚚 Pesanan terkirim');openNpcPanel('anton')}));
}
function nearestNpc(){let best=null,bestD=8;for(const n of npcRegistry){const d=Math.hypot(player.position.x-n.x,player.position.z-n.z);if(d<bestD){best=n;bestD=d}}return best}
function interactNpc(){const n=nearestNpc();if(!n)return showActionHint('🤝 Dekati NPC untuk berinteraksi');openNpcPanel(n.id)}
const npcActionBtn=document.createElement('button');npcActionBtn.className='socialBtn';npcActionBtn.textContent='🤝 Bicara NPC';document.getElementById('socialActions').appendChild(npcActionBtn);npcActionBtn.onclick=interactNpc;

// ===== SAVE / LOAD DATA HARVESTLIFE =====
const LEGACY_SAVE_KEY='HARVESTLIFE_SAVE_V1';
const ACCOUNT_KEY='HARVESTLIFE_ACCOUNT_V1';
const SESSION_KEY='HARVESTLIFE_SESSION_V1';
const PLAYER_TOKEN_KEY='HARVESTLIFE_PLAYER_TOKEN_V1';
let currentAccountEmail='';
function normalizedGmail(v){return String(v||'').trim().toLowerCase()}
function isGmail(v){return /^[a-z0-9._%+-]+@gmail\.com$/i.test(normalizedGmail(v))}
function accountKey(email){return 'HARVESTLIFE_ACCOUNT_DATA_'+encodeURIComponent(normalizedGmail(email))}
function saveKey(){return currentAccountEmail ? 'HARVESTLIFE_SAVE_V1_'+encodeURIComponent(normalizedGmail(currentAccountEmail)) : LEGACY_SAVE_KEY}
async function hashPassword(value){const data=new TextEncoder().encode(value);const hash=await crypto.subtle.digest('SHA-256',data);return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,'0')).join('')}
function setSession(email,token=''){currentAccountEmail=normalizedGmail(email);localStorage.setItem(SESSION_KEY,currentAccountEmail);if(token)localStorage.setItem(PLAYER_TOKEN_KEY,token);else localStorage.removeItem(PLAYER_TOKEN_KEY)}
function getSession(){return normalizedGmail(localStorage.getItem(SESSION_KEY)||'')}
function showOpeningPanel(id){const opening=document.getElementById('opening');if(opening){opening.classList.remove('hidden');opening.style.display='flex';opening.style.opacity='0';setTimeout(()=>opening.style.opacity='1',20)}['startCard','loginCard','charCard','infoCard','settingsCard','exitCard'].forEach(x=>{const el=document.getElementById(x);if(el)el.style.display=x===id?'block':'none'})}
async function requireLogin(next){if(!getSession()){showOpeningPanel('loginCard');showActionHint('🔐 Login dulu menggunakan Gmail pemain');return false}const cfg=await serverAccountMode();if(cfg.playerAccountsEnabled&&!localStorage.getItem(PLAYER_TOKEN_KEY)){document.getElementById('loginGmail').value=getSession();showOpeningPanel('loginCard');showActionHint('🔐 Login ulang untuk mengaktifkan save online');return false}next();return true}
async function serverAccountMode(){try{return await fetch('/api/config').then(r=>r.json())}catch{return {playerAccountsEnabled:false}}}
async function uploadExistingLocalSave(email,token){const key='HARVESTLIFE_SAVE_V1_'+encodeURIComponent(normalizedGmail(email));let raw=localStorage.getItem(key);if(!raw&&!localStorage.getItem(key)&&localStorage.getItem(LEGACY_SAVE_KEY))raw=localStorage.getItem(LEGACY_SAVE_KEY);if(!raw)return;try{await fetch('/api/game/save',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({save:JSON.parse(raw)})});localStorage.setItem(key,raw)}catch(e){console.warn('Migrasi save lokal ke server tertunda:',e)}}
async function registerAccount(){const email=normalizedGmail(document.getElementById('loginGmail').value);const pass=document.getElementById('loginPassword').value;const confirm=document.getElementById('registerPasswordConfirm').value;if(!isGmail(email))return alert('Gunakan alamat Gmail yang valid, contoh: nama@gmail.com');if(pass.length<6)return alert('Sandi game minimal 6 karakter.');if(pass!==confirm)return alert('Ulangan sandi tidak sama.');if(localStorage.getItem(accountKey(email)))return alert('Akun Gmail ini sudah terdaftar. Silakan Login.');const cfg=await serverAccountMode();if(cfg.playerAccountsEnabled){try{const r=await fetch('/api/account/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:pass})});const data=await r.json();if(!r.ok)throw new Error(data.message||'Pendaftaran server gagal');setSession(email,data.token);localStorage.setItem(accountKey(email),JSON.stringify({email,createdAt:Date.now(),serverAccount:true}));refreshContinueButton();alert('Akun online berhasil dibuat. Data permainan akan disimpan di server.');showOpeningPanel('startCard');return}catch(e){return alert(e.message)}}const passwordHash=await hashPassword(pass);localStorage.setItem(accountKey(email),JSON.stringify({email,passwordHash,createdAt:Date.now()}));setSession(email);if(!localStorage.getItem(saveKey())&&localStorage.getItem(LEGACY_SAVE_KEY))localStorage.setItem(saveKey(),localStorage.getItem(LEGACY_SAVE_KEY));refreshContinueButton();alert('Akun berhasil dibuat. Selamat datang di HARVESTLIFE!');showOpeningPanel('startCard')}
async function loginAccount(){const email=normalizedGmail(document.getElementById('loginGmail').value);const pass=document.getElementById('loginPassword').value;if(!isGmail(email))return alert('Gunakan alamat Gmail yang valid.');const cfg=await serverAccountMode();if(cfg.playerAccountsEnabled){let r=await fetch('/api/account/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:pass})});let data=await r.json();if(r.status===404&&localStorage.getItem(accountKey(email))){const legacyAccount=JSON.parse(localStorage.getItem(accountKey(email)));const legacyHash=legacyAccount.passwordHash?await hashPassword(pass):'';if(!legacyAccount.passwordHash||legacyHash!==legacyAccount.passwordHash)return alert('Gmail atau sandi game salah.');r=await fetch('/api/account/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:pass})});data=await r.json();if(r.ok){const key='HARVESTLIFE_SAVE_V1_'+encodeURIComponent(email);const local=localStorage.getItem(key)||localStorage.getItem(LEGACY_SAVE_KEY);if(local){try{await fetch('/api/game/save',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+data.token},body:JSON.stringify({save:JSON.parse(local)})})}catch(e){}}}}if(!r.ok)return alert(data.message||'Login server gagal.');setSession(email,data.token);const key=saveKey();if(data.saveData){const remote=typeof data.saveData==='string'?data.saveData:JSON.stringify(data.saveData);const local=localStorage.getItem(key);let keepLocal=false;if(local){try{const a=JSON.parse(local),b=JSON.parse(remote);keepLocal=Number(a.savedAt||0)>Number(b.savedAt||0)}catch{keepLocal=false}}if(keepLocal){await syncSaveToServer(JSON.parse(local))}else{localStorage.setItem(key,remote)}}else await uploadExistingLocalSave(email,data.token);refreshContinueButton();alert('Login online berhasil. Save data akun dimuat dari server.');showOpeningPanel('startCard');return}const raw=localStorage.getItem(accountKey(email));if(!raw)return alert('Akun belum terdaftar. Tekan BUAT AKUN terlebih dahulu.');const account=JSON.parse(raw);const passwordHash=await hashPassword(pass);if(passwordHash!==account.passwordHash)return alert('Gmail atau sandi game salah.');setSession(email);if(!localStorage.getItem(saveKey())&&localStorage.getItem(LEGACY_SAVE_KEY))localStorage.setItem(saveKey(),localStorage.getItem(LEGACY_SAVE_KEY));refreshContinueButton();alert('Login berhasil. Selamat datang kembali!');showOpeningPanel('startCard')}

function serializableSave(){
  return {
    version:1,
    savedAt:Date.now(),
    state:{nama:state.nama,gender:state.gender,baju:document.getElementById('baju')?.value||'0x1976d2',stamina:state.stamina,coin:state.coin,water:state.water,x:state.x,z:state.z,speed:state.speed},npcState:{toolLevel:npcState.toolLevel,houseFurniture:[...npcState.houseFurniture],delivery:npcState.delivery},
    farm:{selectedSeed:farm.selectedSeed,level:farm.level,exp:farm.exp,nextExp:farm.nextExp,totalHarvest:farm.totalHarvest,plots:farm.plots.map(p=>({id:p.id,row:p.row,col:p.col,unlocked:p.unlocked,status:p.status,crop:p.crop?{...p.crop}:null,plantedAt:p.plantedAt,lastWater:p.lastWater,waterDeadline:p.waterDeadline,watered:p.watered,moisture:p.moisture,fertilized:p.fertilized}))},
    inventory:inventory.map(it=>({...it})),
    weather:{type:weather.type,endsAt:weather.endsAt,lastGameMinute:weather.lastGameMinute}
  };
}
async function syncSaveToServer(save){const token=localStorage.getItem(PLAYER_TOKEN_KEY);if(!token)return;try{const r=await fetch('/api/game/save',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({save})});if(!r.ok){const d=await r.json().catch(()=>({}));if(r.status===401)localStorage.removeItem(PLAYER_TOKEN_KEY);console.warn('Sinkronisasi save server gagal:',d.message||r.status)}}catch(e){console.warn('Server belum dapat dijangkau untuk sinkronisasi save:',e)}}
function saveGame(show=true){
  try{
    const snapshot=serializableSave();
    localStorage.setItem(saveKey(),JSON.stringify(snapshot));
    syncSaveToServer(snapshot);
    if(typeof socket!=='undefined'&&socket?.connected)socket.emit('status_pemain',{koin:state.coin,stamina:state.stamina});
    if(show) showActionHint('💾 Data berhasil disimpan');
    refreshContinueButton();
    return true;
  }catch(e){
    if(show) alert('Gagal menyimpan data: '+e.message);
    return false;
  }
}
function loadGame(show=true){
  try{
    const raw=localStorage.getItem(saveKey());
    if(!raw){if(show) alert('Belum ada data tersimpan.');return false;}
    const d=JSON.parse(raw);
    if(!d || d.version!==1) throw new Error('Format save tidak dikenali');
    Object.assign(state,d.state||{});
    setPlayerNameTag(player,state.nama);
    if(d.state && d.state.baju){ player.userData.body.material.color.setHex(parseInt(d.state.baju)); }
    if(d.inventory && Array.isArray(d.inventory)){
      inventory.length=0; d.inventory.forEach(it=>inventory.push(it));
    }
    if(d.farm){
      farm.selectedSeed=d.farm.selectedSeed||'wortel';
      farm.level=Number(d.farm.level)||1; farm.exp=Number(d.farm.exp)||0; farm.nextExp=Number(d.farm.nextExp)||100; farm.totalHarvest=Number(d.farm.totalHarvest)||0;
      if(Array.isArray(d.farm.plots)){
        d.farm.plots.forEach(saved=>{
          const p=farm.plots.find(x=>x.id===saved.id); if(!p) return;
          Object.assign(p,{unlocked:saved.unlocked,status:saved.status,crop:saved.crop,plantedAt:saved.plantedAt||0,lastWater:saved.lastWater||0,waterDeadline:saved.waterDeadline||0,watered:!!saved.watered,moisture:Number(saved.moisture)||0,fertilized:!!saved.fertilized});
          removePlantVisual(p); refreshPlantVisual(p);
        });
      }
    }
    if(d.npcState){npcState.toolLevel=Number(d.npcState.toolLevel)||1;npcState.houseFurniture=Array.isArray(d.npcState.houseFurniture)?d.npcState.houseFurniture:[];npcState.delivery=d.npcState.delivery||null;}
    if(d.weather){weather.type=d.weather.type||weather.type;weather.endsAt=Number(d.weather.endsAt)||Date.now()+360000;weather.lastGameMinute=Number(d.weather.lastGameMinute)||-1;} applyWeatherForGameTime(true);
    player.position.set(state.x||-180,0,state.z||-150);
    updateFarmVisuals(); updateHUD(); updateFarmLevel(); renderBag();
    applyWeatherForGameTime(true);
    if(show) showActionHint('📂 Data berhasil dimuat');
    refreshContinueButton();
    return true;
  }catch(e){if(show) alert('Gagal memuat data: '+e.message);return false;}
}
function exportSave(){
  const blob=new Blob([JSON.stringify(serializableSave(),null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='HARVESTLIFE_SAVE.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  showActionHint('⬇️ Save data diekspor');
}
function importSaveFile(file){
  if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{
    try{localStorage.setItem(saveKey(),reader.result);loadGame(true);}catch(e){alert('File save tidak valid: '+e.message);}
  };
  reader.readAsText(file);
}
setInterval(()=>saveGame(false),10000);
window.addEventListener('beforeunload',()=>saveGame(false));

function updateHUD(){
 updateToolAction();
 document.getElementById('hnama').textContent=state.nama;
 document.getElementById('stamina').textContent=Math.round(state.stamina);
 document.getElementById('staminaFill').style.width=state.stamina+'%';
 document.getElementById('coin').textContent=state.coin;
 document.getElementById('water').textContent=state.water; const wc=document.getElementById('waterCap'); if(wc) wc.textContent=getToolStats().waterCapacity;
}
function spend(n){state.stamina=Math.max(0,state.stamina-n);updateHUD(); if(state.stamina===0) death();}
function death(){alert('STAMINA 0%. Karakter meninggal dan progres karakter di-reset.');socket.emit('karakter_meninggal');state.stamina=100;state.coin=1000;state.water=getToolStats().waterCapacity;updateHUD();}

// ===== TRANSISI LOADING HARVESTLIFE =====
let loadingAudioCtx=null, loadingTickTimer=null;
function playClockTick(){
  try{
    if(!loadingAudioCtx) loadingAudioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(loadingAudioCtx.state==='suspended') loadingAudioCtx.resume();
    const o=loadingAudioCtx.createOscillator(), g=loadingAudioCtx.createGain();
    o.type='square'; o.frequency.value=950; g.gain.setValueAtTime(.0001,loadingAudioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.035,loadingAudioCtx.currentTime+.008); g.gain.exponentialRampToValueAtTime(.0001,loadingAudioCtx.currentTime+.045);
    o.connect(g); g.connect(loadingAudioCtx.destination); o.start(); o.stop(loadingAudioCtx.currentTime+.05);
  }catch(e){}
}
function startLoadingTransition(done){
  const el=document.getElementById('loadingScreen'), fill=document.getElementById('loadingFill'), hint=document.getElementById('loadingHint'), sub=document.getElementById('loadingSub');
  if(!el){done();return;}
  el.classList.remove('hide'); el.classList.add('show'); el.setAttribute('aria-hidden','false');
  let p=0; fill.style.width='0%'; hint.textContent='Menyiapkan data permainan...'; sub.textContent='Menyiapkan kebun, karakter, dan perjalananmu...';
  playClockTick(); loadingTickTimer=setInterval(playClockTick,1000);
  const timer=setInterval(()=>{
    p=Math.min(100,p+Math.random()*12+6); fill.style.width=p+'%';
    if(p<30) hint.textContent='Memuat karakter...';
    else if(p<60) hint.textContent='Memuat kebun dan tanaman...';
    else if(p<85) hint.textContent='Menyiapkan Desa Harapan...';
    else hint.textContent='Hampir selesai...';
    if(p>=100){clearInterval(timer);clearInterval(loadingTickTimer);setTimeout(()=>{el.classList.add('hide');setTimeout(()=>{el.classList.remove('show','hide');el.style.display='none';el.setAttribute('aria-hidden','true');done();},350);},250);}
  },180);
}
function enterLoadedWorld(){
  startLoadingTransition(()=>{
    document.getElementById('opening').classList.add('hidden');setTimeout(()=>{document.getElementById('opening').style.display='none'},350);
    document.getElementById('date').textContent=new Intl.DateTimeFormat('id-ID',{dateStyle:'full'}).format(new Date());
    setPlayerNameTag(player,state.nama);
    socket.emit('masuk_dunia',{nama:state.nama,gender:state.gender,warnaBaju:state.baju||'0x1976d2'});
    updateHUD();
  });
}
function enterProducerPreview(){
  isProducerPreview=true;
  activeInterior=null;
  player.visible=false;
  player.position.set(-180,0,-150); state.x=-180; state.z=-150;
  document.getElementById('opening').classList.add('hidden');
  setTimeout(()=>{document.getElementById('opening').style.display='none'},350);
  ['hud1','hud2','actions','socialActions','farmInfo'].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display='none'});
  document.getElementById('producerPreviewBar').style.display='block';
  document.getElementById('joystick').style.display='block';
  showActionHint('Mode pratinjau aktif — gerakkan joystick untuk melihat Desa Harapan');
}
function exitProducerPreview(){
  isProducerPreview=false; joyX=joyZ=0; player.visible=true;
  document.getElementById('producerPreviewBar').style.display='none';
  ['hud1','hud2','actions','socialActions','farmInfo'].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display=''});
  document.getElementById('opening').style.display='flex';
  document.getElementById('opening').classList.remove('hidden');
  showOpeningPanel('startCard');
}
function refreshContinueButton(){
  const hasSave=!!getSession() && !!localStorage.getItem(saveKey());
  const btn=document.getElementById('continueBtn');
  if(btn) btn.style.display=hasSave?'block':'none';
}
if(getSession()) currentAccountEmail=getSession();
refreshContinueButton();
showOpeningPanel('startCard');
document.getElementById('loginBtn').onclick=()=>{showOpeningPanel('loginCard');document.getElementById('registerPasswordConfirm').style.display='none'};
document.getElementById('loginSubmit').onclick=loginAccount;
document.getElementById('registerSubmit').onclick=()=>{const f=document.getElementById('registerPasswordConfirm');if(f.style.display==='none'){f.style.display='block';f.focus();return}registerAccount()};
document.getElementById('registerPasswordConfirm').addEventListener('keydown',e=>{if(e.key==='Enter')registerAccount()});
document.getElementById('loginBack').onclick=()=>showOpeningPanel('startCard');
document.getElementById('infoBtn').onclick=()=>showOpeningPanel('infoCard');
document.getElementById('infoBack').onclick=()=>showOpeningPanel('startCard');
document.getElementById('settingsBtn').onclick=()=>showOpeningPanel('settingsCard');
document.getElementById('settingsBack').onclick=()=>showOpeningPanel('startCard');
document.getElementById('exitBtn').onclick=()=>showOpeningPanel('exitCard');
document.getElementById('exitBack').onclick=()=>showOpeningPanel('startCard');
document.getElementById('start').onclick=()=>requireLogin(()=>showOpeningPanel('charCard'));
document.getElementById('producerPreviewBtn').onclick=()=>{if(!window.harvestlifeProducerCredential)return alert('Login Google akun produser terlebih dahulu.');startLoadingTransition(enterProducerPreview)};
document.getElementById('exitProducerPreview').onclick=exitProducerPreview;
document.getElementById('continueBtn').onclick=()=>requireLogin(()=>{if(loadGame(false)) enterLoadedWorld();else refreshContinueButton()});
document.getElementById('charBack').onclick=()=>showOpeningPanel('startCard');
document.getElementById('enter').onclick=()=>requireLogin(()=>{
 const n=document.getElementById('nama').value.trim();
 if(n.length<3)return alert('Nama karakter minimal 3 huruf.');
 state.nama=n;state.gender=document.getElementById('gender').value;setPlayerNameTag(player,state.nama);
 const color=parseInt(document.getElementById('baju').value);
 player.userData.body.material.color.setHex(color);
 startLoadingTransition(()=>{
   document.getElementById('opening').classList.add('hidden');setTimeout(()=>{document.getElementById('opening').style.display='none'},350);
   document.getElementById('date').textContent=new Intl.DateTimeFormat('id-ID',{dateStyle:'full'}).format(new Date());
   socket.emit('masuk_dunia',{nama:n,gender:state.gender,warnaBaju:document.getElementById('baju').value,koin:state.coin,stamina:state.stamina});
   updateHUD();
 });
});
let joyX=0,joyZ=0,drag=false;
const zone=document.getElementById('joystick'),knob=document.getElementById('knob');
function joy(e){const r=zone.getBoundingClientRect(),t=e.touches?e.touches[0]:e;let x=t.clientX-(r.left+57.5),z=t.clientY-(r.top+57.5);const m=Math.hypot(x,z)||1;if(m>38){x=x/m*38;z=z/m*38}knob.style.transform=`translate(${x}px,${z}px)`;joyX=x/38;joyZ=z/38}
zone.addEventListener('touchstart',e=>{drag=true;joy(e)},{passive:false});
zone.addEventListener('touchmove',e=>{if(drag){e.preventDefault();joy(e)}},{passive:false});
zone.addEventListener('touchend',()=>{drag=false;joyX=joyZ=0;knob.style.transform='translate(0,0)'});

document.getElementById('toolAction').onclick=useEquippedItem;
document.getElementById('houseDoorBtn').onclick=useDoor;
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e')useDoor();if(e.key.toLowerCase()==='f')useEquippedItem();});
document.getElementById('chat').onclick=()=>{const p=prompt('Sapa pemain:');if(p)socket.emit('kirim_chat',p)};
document.getElementById('house').onclick=()=>{socket.emit('bangun_rumah','KAV-1');alert('Permintaan membangun KAV-1 dikirim.')};

function renderBag(){
 const s=document.getElementById('slots');s.innerHTML='';
 const seedBox=document.getElementById('seedChoices'); if(seedBox){seedBox.innerHTML='';
   inventory.filter(it=>cropCatalog[it.id] && it.qty>0).forEach(it=>{
     const b=document.createElement('button'); b.textContent=`${it.icon} ${it.name} (${it.qty})`;
     b.style.margin='3px'; b.style.padding='6px'; b.style.borderRadius='8px';
     b.onclick=()=>{equipItem(it.id);renderBag()};
     seedBox.appendChild(b);
   });
 }

 inventory.forEach((it,i)=>{const d=document.createElement('div');d.className='slot'+(it.id===equippedItem?' equipped':'');d.textContent=it.icon;d.title=it.name;d.onclick=()=>{document.getElementById('itemInfo').innerHTML=`<b>${it.name}</b><br>Kategori: ${it.cat}<br>Harga jual kota: ${it.price} HC<br>Jumlah: ${it.qty}/99<br>${it.desc}`;if(it.qty>0)equipItem(it.id);renderBag()};s.appendChild(d)});
 document.getElementById('bagCount').textContent=Math.min(30,inventory.length);
 updateToolAction();
}
document.getElementById('bag').onclick=()=>{renderBag();inventoryPanel.style.display='block'};
const inventoryPanel=document.getElementById('inventory');
document.getElementById('closeBag').onclick=()=>inventoryPanel.style.display='none';
document.getElementById('mapBtn').onclick=()=>{document.getElementById('map').style.display='block';drawMap()};
document.getElementById('closeMap').onclick=()=>document.getElementById('map').style.display='none';
document.getElementById('saveBtn').onclick=()=>saveGame(true);
document.getElementById('loadBtn').onclick=()=>loadGame(true);
document.getElementById('exportBtn').onclick=exportSave;
document.getElementById('importBtn').onclick=()=>document.getElementById('importFile').click();
document.getElementById('importFile').addEventListener('change',e=>importSaveFile(e.target.files[0]));

function drawMap(){
 const c=document.getElementById('mapCanvas'),ctx=c.getContext('2d');c.width=900;c.height=600;
 ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='#a5d66a';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle='#75aeea';ctx.fillRect(0,400,900,90);
 ctx.fillStyle='#d8c48a';ctx.fillRect(0,0,300,180);ctx.fillStyle='#c9e68a';ctx.fillRect(300,0,300,180);
 ctx.fillStyle='#8dbb72';ctx.fillRect(600,0,300,180);ctx.fillStyle='#9bd27b';ctx.fillRect(0,180,300,300);
 ctx.fillStyle='#e4d39b';ctx.fillRect(300,300,300,180);ctx.fillStyle='#cbb789';ctx.fillRect(600,300,300,180);
 ctx.fillStyle='#222';ctx.font='bold 22px Arial';ctx.fillText('DESA HARAPAN',40,50);ctx.fillText('PERTANIAN',360,50);ctx.fillText('HUTAN & BUKIT',640,50);ctx.fillText('LEMBAH & SUNGAI',35,240);ctx.fillText('KOTA AGRIBISNIS',350,360);ctx.fillText('PELABUHAN',680,360);
 ctx.fillStyle='#ff9800';ctx.beginPath();ctx.arc(470,390,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#222';ctx.fillText('Pak Jaja',485,396);
 ctx.fillStyle='#9c27b0';ctx.beginPath();ctx.arc(560,330,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#222';ctx.fillText('Mbak Sari',575,336);
 const mx=(state.x+300)/600*c.width,mz=(state.z+300)/600*c.height;ctx.fillStyle='red';ctx.beginPath();ctx.arc(mx,mz,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#222';ctx.fillText('Anda',mx+12,mz+5);
}
socket.on('update_kavling',drawMap);
socket.on('inisialisasi_dunia',data=>{(data?.pemainLain||[]).forEach(addRemotePlayer);});
socket.on('pemain_baru',addRemotePlayer);
socket.on('update_posisi',addRemotePlayer);
socket.on('pemain_keluar',removeRemotePlayer);
socket.on('terima_chat',m=>console.log(`[CHAT] ${m.nama}: ${m.pesan}`));

let last=performance.now();
function loop(now){
 requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
 if(joyX||joyZ){
   if(activeInterior){const rg=interiorRooms[activeInterior].group.position;player.position.x=Math.max(rg.x-5.1,Math.min(rg.x+5.1,player.position.x+joyX*state.speed));player.position.z=Math.max(rg.z-4.25,Math.min(rg.z+4.25,player.position.z+joyZ*state.speed));}else{player.position.x=Math.max(-300,Math.min(300,player.position.x+joyX*state.speed));player.position.z=Math.max(-300,Math.min(300,player.position.z+joyZ*state.speed));}
   player.rotation.y=Math.atan2(joyX,joyZ);
   if(!actionBusy){
     const walk=Math.sin(now*0.018)*0.45;
     player.userData.leftLeg.rotation.x=walk; player.userData.rightLeg.rotation.x=-walk;
     player.userData.leftArm.rotation.x=-walk*.5; player.userData.rightArm.rotation.x=walk*.5;
   }
   state.x=player.position.x;state.z=player.position.z;
   if(!isProducerPreview)socket.emit('gerak',{x:state.x,y:0,z:state.z});
 }
 if(activeInterior){camera.position.set(player.position.x,player.position.y+5.2,player.position.z+7.2);camera.lookAt(player.position.x,1.15,player.position.z-0.6);}else if(isProducerPreview){camera.position.set(player.position.x,player.position.y+13,player.position.z+20);camera.lookAt(player.position.x,0,player.position.z);}else{camera.position.set(player.position.x,player.position.y+8,player.position.z+12);camera.lookAt(player.position.x,1,player.position.z);}
 updateDoorButton();
 renderer.render(scene,camera);
}
loop(performance.now());
setInterval(()=>{const realSeconds=Math.floor(Date.now()/1000);const gameMinutes=realSeconds%1440;const h=Math.floor(gameMinutes/60),m=gameMinutes%60;document.getElementById('clock').textContent=`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`},1000);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
updateHUD();
