import * as THREE from 'three';
import './style.css';

const app = document.querySelector<HTMLDivElement>('#app')!;
const boot = document.querySelector<HTMLDivElement>('#boot')!;
const hud = document.querySelector<HTMLDivElement>('#hud')!;
const start = document.querySelector<HTMLButtonElement>('#start')!;
const ammoLabel = document.querySelector<HTMLSpanElement>('#ammo')!;
const hitLabel = document.querySelector<HTMLDivElement>('#hit')!;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x737b7c);
scene.fog = new THREE.FogExp2(0x737b7c, 0.022);

const camera = new THREE.PerspectiveCamera(78, innerWidth / innerHeight, 0.05, 180);
camera.position.set(0, 1.68, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc5d4df, 0x292521, 1.45));
const key = new THREE.DirectionalLight(0xffe4c2, 3.1);
key.position.set(-8, 14, 7);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -24; key.shadow.camera.right = 24;
key.shadow.camera.top = 24; key.shadow.camera.bottom = -24;
scene.add(key);

const mat = (color: number, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });
const concrete = mat(0x77736b), dark = mat(0x343a39), metal = new THREE.MeshStandardMaterial({color:0x171c1e,metalness:.78,roughness:.32});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(80,80), concrete);
floor.rotation.x = -Math.PI/2; floor.receiveShadow = true; scene.add(floor);

function box(x:number,y:number,z:number,sx:number,sy:number,sz:number,material:THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz), material);
  mesh.position.set(x,y,z); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
// A compact industrial training yard: walls, pillars, cover and overhead beams.
box(0,3,-17,38,6,1,concrete); box(-19,3,0,1,6,36,concrete); box(19,3,0,1,6,36,concrete);
box(0,3,18,38,6,1,concrete);
for (let i=0;i<7;i++) {
  const x=-13+i*4.3;
  box(x,1.4,-7,1.1,2.8,1.1,dark);
  box(x+1.2,.8,1.5,2.8,1.6,1.1,concrete);
}
for (let i=0;i<5;i++) box(-14+i*7,4.8,-11,0.25,.25,12,metal);

// Crates and target dummies.
for (let i=0;i<10;i++) {
  const x=((i%5)-2)*5.2, z=-4-Math.floor(i/5)*7;
  box(x,.7,z,1.6,1.4,1.6,mat(i%2?0x555b57:0x625d52));
}
const targets: THREE.Mesh[] = [];
for (let i=0;i<5;i++) {
  const target = new THREE.Mesh(new THREE.CapsuleGeometry(.34,.85,4,8), mat(0x7b3430));
  target.position.set(-8+i*4,1.25,-12);
  target.castShadow = true; scene.add(target); targets.push(target);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),mat(0x9b8870));
  head.position.set(0,.72,0); target.add(head);
}

// Simple first-person weapon silhouette, parented to camera.
const weapon = new THREE.Group();
const receiver = new THREE.Mesh(new THREE.BoxGeometry(.16,.18,.62), metal);
receiver.position.set(.27,-.22,-.48); weapon.add(receiver);
const barrel = new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.55,12), metal);
barrel.rotation.x = Math.PI/2; barrel.position.set(.27,-.19,-.91); weapon.add(barrel);
const grip = new THREE.Mesh(new THREE.BoxGeometry(.1,.24,.13), dark);
grip.position.set(.27,-.39,-.34); grip.rotation.x=-.2; weapon.add(grip);
camera.add(weapon); scene.add(camera);

const keys = new Set<string>();
let yaw = 0, pitch = 0, locked = false, ammo = 30, reserve = 90;
let lastShot = 0, recoil = 0, bobTime = 0, hitTimeout = 0;
const raycaster = new THREE.Raycaster();
const clock = new THREE.Clock();

function updateAmmo(){ ammoLabel.textContent = `${String(ammo).padStart(2,'0')} / ${String(reserve).padStart(3,'0')}`; }
function fire() {
  const now = performance.now();
  if (!locked || now-lastShot < 105 || ammo <= 0) return;
  lastShot = now; ammo--; updateAmmo(); recoil = Math.min(recoil + .045, .16);
  raycaster.setFromCamera(new THREE.Vector2(0,0),camera);
  const hits = raycaster.intersectObjects(targets,true);
  if (hits.length && hits[0].distance < 45) {
    const root = hits[0].object.parent;
    const target = targets.find(t => t === hits[0].object || t === root);
    if (target) {
      target.position.y = -5;
      hitLabel.classList.add('show'); window.clearTimeout(hitTimeout);
      hitTimeout = window.setTimeout(()=>hitLabel.classList.remove('show'),450);
    }
  }
}
function reload() {
  if (ammo === 30 || reserve <= 0) return;
  const amount = Math.min(30-ammo,reserve); ammo += amount; reserve -= amount; updateAmmo();
}
start.addEventListener('click',()=>{ boot.style.display='none'; hud.style.display='block'; renderer.domElement.requestPointerLock(); });
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;});
document.addEventListener('mousemove',(e)=>{
  if (!locked) return;
  yaw -= e.movementX * .0021; pitch -= e.movementY * .0018;
  pitch = THREE.MathUtils.clamp(pitch,-1.35,1.35);
});
document.addEventListener('keydown',(e)=>{
  keys.add(e.code);
  if (e.code==='KeyR') reload();
});
document.addEventListener('keyup',(e)=>keys.delete(e.code));
document.addEventListener('mousedown',(e)=>{if(e.button===0) fire();});
document.addEventListener('contextmenu',(e)=>e.preventDefault());

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(),.04);
  const moving = keys.has('KeyW')||keys.has('KeyS')||keys.has('KeyA')||keys.has('KeyD');
  const forward = new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right = new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const velocity = new THREE.Vector3();
  if(keys.has('KeyW')) velocity.add(forward);
  if(keys.has('KeyS')) velocity.sub(forward);
  if(keys.has('KeyD')) velocity.add(right);
  if(keys.has('KeyA')) velocity.sub(right);
  if(velocity.lengthSq()>0) velocity.normalize().multiplyScalar(5.2*dt);
  camera.position.add(velocity);
  camera.position.x=THREE.MathUtils.clamp(camera.position.x,-17.5,17.5);
  camera.position.z=THREE.MathUtils.clamp(camera.position.z,-16,16);
  bobTime += dt*(moving?10:2);
  const bob = moving ? Math.sin(bobTime)*.027 : Math.sin(bobTime)*.004;
  recoil = THREE.MathUtils.damp(recoil,0,13,dt);
  camera.rotation.order='YXZ'; camera.rotation.y=yaw; camera.rotation.x=pitch;
  camera.position.y=1.68 + Math.abs(bob);
  weapon.position.y = bob - recoil*.45;
  weapon.rotation.x = recoil*1.8;
  weapon.rotation.z = moving ? Math.sin(bobTime*.5)*.012 : 0;
  renderer.render(scene,camera);
}
animate();

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
});
updateAmmo();
