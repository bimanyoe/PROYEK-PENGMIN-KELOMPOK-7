import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const host=document.getElementById('viewport');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x101e2b);scene.fog=new THREE.Fog(0x101e2b,38,90);
const camera=new THREE.PerspectiveCamera(42,1,.1,180);camera.position.set(28,25,34);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;host.appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,0,0);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.48;controls.minDistance=13;controls.maxDistance=70;
scene.add(new THREE.HemisphereLight(0xb8d8e8,0x29313a,2.1));const sun=new THREE.DirectionalLight(0xffe3c2,3.0);sun.position.set(-18,32,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-35;sun.shadow.camera.right=35;sun.shadow.camera.top=35;sun.shadow.camera.bottom=-35;scene.add(sun);
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const M={ground:mat(0x26333b),concrete:mat(0x68747a),steel:mat(0x87969d,.42,.72),dark:mat(0x263b49,.5,.6),blue:mat(0x426e88,.5,.5),yellow:mat(0xe0a83d,.6,.25),ore:mat(0x8b6548),ore2:mat(0x604a3c),coal:mat(0x292a2b),white:mat(0xc7d1d4),red:mat(0xb84e43),brick:mat(0x9d4c36),green:mat(0x3d9877),glass:new THREE.MeshStandardMaterial({color:0x6c9ba7,roughness:.25,metalness:.3,transparent:true,opacity:.65}),glow:new THREE.MeshStandardMaterial({color:0xff7a28,emissive:0xff4b0a,emissiveIntensity:2.4,roughness:.3})};
const root=new THREE.Group();scene.add(root);
function box(parent,x,y,z,w,h,d,material,opts={}){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);if(opts.name){o.userData={name:opts.name,desc:opts.desc||'',stage:opts.stage||0};pickables.push(o)}return o}
function cyl(parent,x,y,z,rt,rb,h,material,rot=0){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,24),material);o.position.set(x,y,z);o.rotation.z=rot;o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function sphere(parent,x,y,z,sx,sy,sz,material){const o=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;parent.add(o);return o}
function line(parent,a,b,r,material){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),material);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());parent.add(o);return o}
const pickables=[],animated=[],particles=[],labels=[];
const ground=new THREE.Mesh(new THREE.PlaneGeometry(90,60),M.ground);ground.rotation.x=-Math.PI/2;ground.position.y=-.16;ground.receiveShadow=true;root.add(ground);
const slab=box(root,0,-.02,0,66,.22,35,M.concrete);slab.receiveShadow=true;
for(let x=-31;x<=31;x+=2)for(let z=-16;z<=16;z+=2){const p=box(root,x,.096,z,1.94,.012,1.94,mat(0x748087));p.material.transparent=true;p.material.opacity=.12}
function zone(x,z,w,d,color){const g=new THREE.Mesh(new THREE.BoxGeometry(w,.035,d),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.09,wireframe:true}));g.position.set(x,.16,z);root.add(g);const edges=new THREE.EdgesGeometry(new THREE.BoxGeometry(w,.04,d));const e=new THREE.LineSegments(edges,new THREE.LineBasicMaterial({color,transparent:true,opacity:.65}));e.position.set(x,.16,z);root.add(e)}
zone(-21,0,19,29,0x6ab9d2);zone(0,0,20,29,0xe6a15a);zone(22,0,19,29,0xd86d5d);
function label(text,x,y,z,color='#d9e9ee'){const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='rgba(8,20,30,.78)';ctx.fillRect(0,0,512,96);ctx.strokeStyle=color;ctx.lineWidth=3;ctx.strokeRect(2,2,508,92);ctx.fillStyle=color;ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.fillText(text,256,61);const tex=new THREE.CanvasTexture(c);const mesh=new THREE.Mesh(new THREE.PlaneGeometry(4.2,.8),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false}));mesh.position.set(x,y,z);mesh.rotation.x=-.18;root.add(mesh);labels.push(mesh)}
function stockpile(x,z,sx,sz,material=M.ore){for(let i=0;i<14;i++){const px=x+(Math.random()-.5)*sx*.85,pz=z+(Math.random()-.5)*sz*.85,scale=.35+Math.random()*.75;sphere(root,px,.35*scale,pz,scale,.5*scale,scale,material)}sphere(root,x,.5,z,sx*.42,.8,sz*.42,material)}
function conveyor(a,b,width=.85,material=M.dark){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),len=d.length(),g=new THREE.Group();g.position.copy(A.clone().add(B).multiplyScalar(.5));g.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),d.clone().normalize());root.add(g);box(g,0,0,0,width*.22,.38,len,M.steel);box(g,0,.25,0,width,.12,len,M.dark);box(g,0,.34,0,width*.72,.08,len,material);for(let i=0;i<Math.floor(len*1.7);i++){const z=-len/2+i*len/Math.floor(len*1.7);const r=cyl(g,0,.08,z,.07,.07,width*1.08,M.steel,Math.PI/2);r.rotation.z=Math.PI/2}line(root,[a[0],a[1]-.1,a[2]],[a[0],.08,a[2]],.08,M.steel);line(root,[b[0],b[1]-.1,b[2]],[b[0],.08,b[2]],.08,M.steel);return g}
function machine(name,desc,x,z,w=2.5,h=1.5,d=2,stage=0,color=M.blue){const base=box(root,x,.55,z,w,.8,d,M.dark,{name,desc,stage});box(root,x,1.08,z,w*.85,.22,d*.85,color);for(const dx of [-w*.36,w*.36])for(const dz of [-d*.36,d*.36])cyl(root,x+dx,.28,z+dz,.12,.12,.5,M.steel);label(name.toUpperCase(),x,3,z+1.9,stage===0?'#91d5e2':stage===1?'#efb66d':'#e98d7d');return base}
function building(x,z,w,h,d,color=0x647c88){box(root,x,h/2,z,w,h,d,mat(color,.75,.2));const roof=box(root,x,h+.12,z,w+.5,.22,d+.5,M.dark);for(let i=-w/2+.5;i<w/2;i+=1.3)line(root,[x+i,h+.2,z-d/2],[x+i,h+.2,z+d/2],.035,M.steel)}
// Stage 1: ore reception, stockpiles, truck, hopper, crushers and screens
stockpile(-27,-8,4,4);stockpile(-23,7,4.4,3.8);label('ROM SAPROLITE',-27,4,-8,'#a6d5e2');
building(-19,8,6,4,5,0x607784);label('STOCKPILE SHED',-19,5.7,8,'#a6d5e2');
function truck(x,z){const g=new THREE.Group();root.add(g);box(g,x,.65,z,2.6,.65,1.35,M.yellow);box(g,x-.1,1.25,z,1.35,.85,1.3,M.yellow);box(g,x-.12,1.32,z+.68,.95,.55,.04,M.glass);const bed=box(g,x+.75,1.35,z,1.15,.65,1.25,M.ore);bed.rotation.z=-.12;for(const dx of [-.8,.8])for(const dz of [-.65,.65]){cyl(g,x+dx,.35,z+dz,.34,.34,.18,M.dark,Math.PI/2);cyl(g,x+dx,.35,z+dz*1.04,.17,.17,.19,M.steel,Math.PI/2)}g.userData.wheels=g.children.filter(c=>c.geometry.type==='CylinderGeometry');animated.push({type:'truck',obj:g,base:x,z,phase:Math.random()*6.28});g.traverse(o=>{if(o.isMesh)o.userData={name:'Loading & Transport Truck',desc:'Hauls ROM saprolite from the receiving area to the stockpile and ROM hopper.',stage:0};if(o.isMesh)pickables.push(o)});return g}
const haul=truck(-25,-13);machine('ROM Hopper','Receives run-of-mine saprolite before controlled feeding.',-17,-9,2.3,2,2,0,M.steel);box(root,-17,1.7,-9,1.5,1,.15,M.ore);
machine('Apron Feeder','Meters ore from the ROM hopper to the primary crusher.',-14,-9,2.4,1,1.7,0,M.yellow);
machine('Jaw Crusher','Primary size reduction of saprolite before screening.',-10,-8,2.6,2,2.2,0,M.yellow);
machine('Vibrating Screen','Separates undersize product from oversize material for recycle.',-5,-8,2.6,1.4,2.3,0,M.steel);
conveyor([-17,1.1,-9],[-14,1.0,-9]);conveyor([-12.8,1.2,-8],[-11.2,1.2,-8]);conveyor([-8.7,1.2,-8],[-6.5,1.2,-8]);conveyor([-4,1.1,-8],[ -1,1.1,-8]);
conveyor([-5,1.8,-6],[-9,1.8,-4.5],.65,M.ore);label('OVERSIZE / RECYCLE',-8,3,-3.5,'#a6d5e2');label('UNDERSIZE TO DRYER',-1,3,-9,'#a6d5e2');
for(let i=0;i<8;i++){const p=sphere(root,-4+i*.3,1.3,-8,.12,.1,.12,M.ore);particles.push({obj:p,path:[[ -4,1.35,-8],[-1,1.35,-8],[1,1.35,-8],[4,1.35,-8]],offset:i/8})}
// Stage 2: dryer, coal, kiln, ESP stack
function drum(name,desc,x,z,len,r,angle,stage){const g=new THREE.Group();g.position.set(x,2.1,z);g.rotation.z=angle;root.add(g);const body=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,32,1,true),M.steel);body.rotation.x=Math.PI/2;body.castShadow=true;g.add(body);const inner=new THREE.Mesh(new THREE.CylinderGeometry(r*.9,r*.9,len*.94,24,1,true),M.dark);inner.rotation.x=Math.PI/2;g.add(inner);for(const zz of [-len*.32,len*.32]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r*1.04,.12,8,32),M.yellow);ring.position.z=zz;g.add(ring)}for(let i=0;i<2;i++){const support=box(root,x,1.05,z+(i?1:-1)*len*.3,1.1,.45,1.2,M.dark);cyl(root,x,1.15,z+(i?1:-1)*len*.3,.27,.27,1.35,M.steel,Math.PI/2)}g.userData={name,desc,stage};pickables.push(body);animated.push({type:'drum',obj:g});label(name.toUpperCase(),x,4.4,z+2.5,stage===1?'#efb66d':'#e98d7d');return g}
drum('Rotary Dryer','Dries saprolite and reduces moisture to approximately 20% before calcining.',-1,1,7,1.05,.12,1);
machine('Coal Feeding System','Feeds coal as a reductant and fuel into the rotary kiln.',3,-7,2.3,1.4,2,1,M.coal);stockpile(3,-10,2,2,M.coal);
drum('Rotary Kiln','High-temperature calcination of dried ore at approximately 800–1,000 °C.',7,1,8,1.25,.1,1);
const flame=sphere(root,11.1,1.8,1,.8,.55,.6,M.glow);animated.push({type:'glow',obj:flame});
building(1,10,5,4,3,0x536c78);label('ESP & STACK',1,6,10,'#efb66d');
box(root,1,3.4,10,3,2.4,2,M.white,{name:'ESP & Stack',desc:'Electrostatic precipitator captures dust from kiln exhaust gas before discharge through the stack.',stage:1});cyl(root,2.8,5.3,10,.55,.55,5,M.white);cyl(root,2.8,8,10,.55,.55,1.2,M.red);cyl(root,2.8,9,10,.55,.55,1.2,M.white);
conveyor([-1,1.2,-8],[-1,1.2,-3]);conveyor([-1,1.4,-1],[3,1.4,1],.8,M.ore);conveyor([4,1.4,1],[6,1.4,1],.8,M.ore);
// Stage 3
building(16,7,7,5,5,0x596d79);machine('Electric Furnace','Smelts hot calcine at approximately 1,500–1,600 °C to produce molten ferronickel.',17,1,4,3.3,4,2,M.dark);
cyl(root,17,3.8,1,1.7,1.9,1.1,M.steel);for(let i=0;i<4;i++){cyl(root,15.7+i*.85,5.2,1,.22,.22,2.5,M.dark);sphere(root,15.7+i*.85,4,1,.28,.5,.28,M.glow)}
const molten=box(root,18.8,2.2,1.5,1.3,.18,.65,M.glow);animated.push({type:'glow',obj:molten});
machine('Refining / Ladle','Refines molten ferronickel to adjust composition and remove impurities.',23,-2,2.2,2.3,2.3,2,M.steel);cyl(root,23,1.9,-2,1,.85,1.7,M.steel);
machine('Casting / Granulation','Casts refined molten metal into solid product or granulated material.',25,7,3,1.4,2.2,2,M.blue);building(28,-6,6,3.4,5,0x4c687b);label('PRODUCT WAREHOUSE',28,5,-6,'#e98d7d');
box(root,28,1.9,-6,4,.18,2,M.green,{name:'Nickel Pig Iron Product',desc:'Final Nickel Pig Iron product from the RKEF process. Flowsheet reference: 13.4% Ni and 321,528 t/year.',stage:2});
conveyor([19,1.5,1],[22,1.5,-1],.8,M.glow);conveyor([24,1.4,-2],[25,1.4,5],.8,M.dark);conveyor([26,1.4,7],[28,1.4,-4],.9,M.green);
label('MOLTEN FERRONICKEL',20,4,3,'#ffb27b');label('NICKEL PIG IRON',28,3,-3,'#8ee1b6');
// ladle trolley and ship/port concept
const ship=box(root,29,.55,12,6,.8,2.3,M.dark,{name:'Product Loading / Port',desc:'Finished NPI is transferred to storage and prepared for shipment.',stage:2});box(root,29,1.1,12,3,.8,1.6,M.blue);
for(let i=0;i<4;i++)box(root,26+i*1.5,1.5,12,.9,.7,1.4,M.yellow);
label('PRODUCT DISPATCH',28,3,14,'#e98d7d');
function particlePath(points,offset){const p=sphere(root,points[0][0],points[0][1],points[0][2],.13,.13,.13,M.ore);particles.push({obj:p,path:points,offset});}
const paths=[ [[-4,1.5,-8],[-1,1.5,-8],[-1,1.5,-3],[-1,1.5,0]], [[-1,1.5,0],[3,1.5,1],[6,1.5,1],[7,1.5,1]], [[7,1.5,1],[12,1.5,1],[16,1.5,1],[17,1.5,1]], [[17,1.5,1],[20,1.5,0],[23,1.5,-2],[25,1.5,5],[28,1.5,-4]] ];
paths.forEach((p,k)=>{for(let i=0;i<9;i++)particlePath(p,i/9+k*.13)});
const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();let selectedStage=0,playing=false,speed=1,elapsed=0;
function select(obj){const data=obj.userData;if(!data.name)return;document.getElementById('selTitle').textContent=data.name;document.getElementById('selDesc').textContent=data.desc||'Industrial process equipment.';document.getElementById('selTag').textContent=['ORE PREPARATION','DRYING & CALCINING','SMELTING & REFINING'][data.stage??0];document.getElementById('selection').classList.add('show');document.querySelectorAll('.stage').forEach((b,i)=>b.classList.toggle('active',i===(data.stage??0)))}
renderer.domElement.addEventListener('pointerdown',e=>{const r=renderer.domElement.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=-(e.clientY-r.top)/r.height*2+1;raycaster.setFromCamera(mouse,camera);const hits=raycaster.intersectObjects(pickables,true);if(hits.length){let o=hits[0].object;while(o&&!o.userData.name)o=o.parent;if(o)select(o)}});
document.getElementById('closeSelection').onclick=()=>document.getElementById('selection').classList.remove('show');
function setPlaying(v){playing=v;document.getElementById('runStatus').textContent=v?'Simulation running':'Simulation paused';document.getElementById('runIndicator').textContent=v?'▶':'Ⅱ';document.getElementById('playBtn').classList.toggle('active',v)}
document.getElementById('playBtn').onclick=()=>setPlaying(true);document.getElementById('pauseBtn').onclick=()=>setPlaying(false);document.getElementById('restartBtn').onclick=()=>{elapsed=0;setPlaying(false);controls.reset();camera.position.set(28,25,34)};
document.getElementById('resetView').onclick=()=>{camera.position.set(28,25,34);controls.target.set(0,0,0);controls.update()};
document.getElementById('speed').oninput=e=>{speed=+e.target.value;document.getElementById('speedValue').textContent=speed.toFixed(1)+'×'};
document.querySelectorAll('.stage').forEach(b=>b.onclick=()=>{selectedStage=+b.dataset.stage;document.querySelectorAll('.stage').forEach((x,i)=>x.classList.toggle('active',i===selectedStage));const targets=[[-21,0,23,22],[0,0,23,22],[22,0,24,24]];const t=targets[selectedStage];controls.target.set(t[0],0,t[1]);camera.position.set(t[0]+t[2],t[3],t[1]+t[2]*.85)});
document.getElementById('labelsToggle').onchange=e=>labels.forEach(o=>o.visible=e.target.checked);
document.getElementById('particlesToggle').onchange=e=>particles.forEach(o=>o.obj.visible=e.target.checked);
document.getElementById('zonesToggle').onchange=e=>root.children.filter(o=>o.isLineSegments||o.material?.wireframe).forEach(o=>o.visible=e.target.checked);
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);if(playing)elapsed+=dt*speed;animated.forEach(a=>{if(a.type==='drum'&&playing)a.obj.rotation.z+=dt*speed*.12;if(a.type==='glow')a.obj.material.emissiveIntensity=playing?2+Math.sin(elapsed*8)*.8:1.2;if(a.type==='truck'&&playing){a.obj.position.x=a.base+Math.sin(elapsed*.22+a.phase)*1.5;a.obj.rotation.y=Math.sin(elapsed*.22+a.phase)*.035}});particles.forEach(p=>{const n=p.path.length-1,t=(elapsed*.12+p.offset)%1*n,i=Math.floor(t),f=t-i,A=p.path[i],B=p.path[Math.min(i+1,n)];p.obj.position.set(THREE.MathUtils.lerp(A[0],B[0],f),THREE.MathUtils.lerp(A[1],B[1],f)+Math.sin(elapsed*5+p.offset*10)*.05,THREE.MathUtils.lerp(A[2],B[2],f))});controls.update();renderer.render(scene,camera)}
function resize(){const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
window.addEventListener('resize',resize);resize();document.getElementById('loading').style.display='none';animate();
