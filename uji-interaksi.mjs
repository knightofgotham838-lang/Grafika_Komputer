import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';

const root = new URL('./', import.meta.url);
const embedded = readFileSync(new URL('Game-Jejak-Betang.html', root), 'utf8');
const core = new URL('vendor/three.module.min.js', root).href;
const shim = `export * from ${JSON.stringify(core)};
export class WebGLRenderer {
  constructor() { this.domElement = globalThis.node(); this.shadowMap = {}; this.capabilities = {getMaxAnisotropy:()=>1}; }
  setPixelRatio() {} setSize() {} setAnimationLoop(fn) { globalThis.frame = fn; }
  render(scene, camera) { Object.assign(globalThis, { scene, camera }); }
}`;
const orbit = `import {Vector3} from ${JSON.stringify(core)};
export class OrbitControls {
  constructor(camera) { this.camera=camera; this.target=new Vector3(); this.enabled=true; }
  update() { this.camera.lookAt(this.target); }
}`;
registerHooks({ resolve(id, context, next) {
  if (id === 'three') return next('data:text/javascript;base64,' + Buffer.from(shim).toString('base64'), context);
  if (id.endsWith('/OrbitControls.js')) return next('data:text/javascript;base64,' + Buffer.from(orbit).toString('base64'), context);
  if (id.startsWith('three/addons/')) return next(new URL('vendor/' + id.slice(13), root).href, context);
  return next(id, context);
} });
class Element {
  constructor() {
    this.dataset = {}; this.children = []; this.attributes = {}; this.events = {};
    this.classList = { toggle() {}, add() {}, remove() {} };
  }
  append(node) { this.children.push(node); }
  replaceChildren() { this.children.length = 0; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  addEventListener(name, fn) { this.events[name] = fn; }
  getContext() { return { fillRect() {} }; }
  click() { assert(!this.disabled); this.events.click?.({ target: this }); }
}
const elements = new Map();
const write = id => {
  if (!elements.has(id)) elements.set(id, new Element());
  return elements.get(id);
};
const items = (names, key) => names.split(' ').map(name => Object.assign(new Element(), { dataset: { [key]: name } }));
const actions = items('light windows roof tour walk zoomin zoomout reset', 'action');
const views = items('front side back inside', 'view');
globalThis.node = () => new Element();
globalThis.window = { addEventListener() {}, devicePixelRatio: 1 };
globalThis.ResizeObserver = class { observe() {} };
const events={};
globalThis.document = {
  body: new Element(), querySelector: write, createElement: globalThis.node, addEventListener(name,fn) { events[name] = fn; },
  querySelectorAll(selector) {
    if (selector === '[data-action]') return actions;
    if (selector === '[data-view]') return views;
    return write('#room-buttons').children;
  },
  getElementById(id) {
    const content = embedded.match(new RegExp('id="' + id + '">([^<]+)</script>'))?.[1];
    return content ? { textContent: content } : null;
  },
};
await import('./app.js');
for (let i = 0; !document.body.dataset.ready && i < 60; i++) await new Promise(r => setTimeout(r, 200));
assert.equal(document.body.dataset.ready, 'true');
const rooms = write('#room-buttons').children;
assert.equal(rooms.length, 8);
let frameTime = performance.now();
let total=0;
const seen=new Set();
assert.equal(rooms.length,8);
actions.find(a=>a.dataset.action==='tour').click();
for(let i=0;i<8;i++){
  assert.equal(write('#detail-title').textContent,rooms[i].textContent);
  globalThis.frame(frameTime+=7000);
}
assert.equal(write('#progress').value,8);
for (const button of rooms) {
  button.click();
  assert.equal(write('#detail-title').textContent, button.textContent);
  const objects = [...write('#room-objects').children];
  for (const item of objects) {
    item.click(); total++; seen.add(item.textContent);
    assert.equal(write('#detail-title').textContent, item.textContent);
    assert(write('#detail-copy').textContent.length > 40);
  }
  const id = button.dataset.room;
  write('#room-controls').children[0].click();
  assert.match(write('#room-status').textContent, /Pintu terbuka/);
  for (let n = 0; n < 37; n++) globalThis.frame(frameTime += 16.67);
  assert(globalThis.scene.getObjectByName('Engsel_pintu_' + id).rotation.y > 1.65);
  write('#room-controls').children[0].click();
  assert.match(write('#room-status').textContent, /Pintu tertutup/);
  write('#room-controls').children[1].click();
  assert.match(write('#room-status').textContent, /Lampu padam/);
  const glow = globalThis.scene.getObjectByName('Pendar_lampu_' + id);
  assert.equal(glow.material.emissiveIntensity, 0);
  assert.equal(glow.parent.children.find(x => x.isPointLight).visible, false);
  write('#room-controls').children[1].click();
  assert.equal(glow.parent.children.find(x => x.isPointLight).visible, true);
}
console.log('Room UI verified: all room and culture notes, independent animated doors and light switches.');

console.log(total,'entries,' ,seen.size,'distinct titles, tour complete');assert.equal(total,seen.size);

function press(name) { actions.find(a=>a.dataset.action===name).click(); }
function animate(n) { for(let j=0;j<n;j++)globalThis.frame(frameTime+=20); }
const hinges=[];
globalThis.scene.traverse(o=>{ if (o.name.startsWith('Engsel_Jendela_')) hinges.push(o); });
assert.equal(hinges.length,4);
press('windows');animate(72);
assert(hinges.every(o=>o.rotation.y===-1.62));
press('windows');animate(72);
assert(hinges.every(o=>o.rotation.y===0));
for(const roof of [false,true]){
 press('roof');animate(56);
 assert.equal(globalThis.scene.getObjectByName('Atap').visible,roof);
}
for(const title of ['Kandang ternak','Tempat pandai besi','Pagar Bakota','Sungai dan lanting','Jendela serambi']){
 const button=write('#components').children.find(o=>o.textContent===title);
 assert(button,title);
 button.click();animate(56);
 assert.equal(write('#detail-title').textContent,title);
}
press('light');press('light');
press('walk');animate(5);press('walk');
console.log('Window animation, exterior labels, roof, day and walk controls verified.');

for (const x of [-14.57, 12.43, 0]) {
  press('walk');
  const camera=globalThis.camera;
  camera.position.set(x,1.68,-35);
  events.keydown({code:'KeyW',preventDefault(){}});
  animate(130);
  events.keyup({code:'KeyW'});
  if (x!==0) {
    assert(Math.abs(camera.position.z+47.45)<.01,'Must reach dock');
    assert(Math.abs(camera.position.y-1.88)<.03,'Standing on dock');
  } else assert(camera.position.z > -41.6,'Stay on the river bank');
  events.keydown({code:'KeyS',preventDefault(){}});
  animate(125);
  events.keyup({code:'KeyS'});
  assert(camera.position.z > -35.2,'Must return to shore');
  press('walk');
}
console.log('Walkway and both dock limits verified.');

// Geometric visibility test on the assembled scene, using the same controls as the visitor.
const T=await import('three');
const {rooms:galleries}=await import('./interior.js');
const {scene,camera}=globalThis;
const rc=new T.Raycaster();
const measure=(name,aspect=1.63)=>{
 scene.updateMatrixWorld(true);
 camera.updateMatrixWorld(true);
 camera.aspect=aspect;camera.updateProjectionMatrix();
 const group=[], block=[];
 const viewProjection=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const frustum=new T.Frustum().setFromProjectionMatrix(viewProjection);
 scene.traverseVisible(o=>{
   if(!o.isMesh||o.name==='Rumput_rumpun'||o.name==='Semak_tepi')return;
   const relevant=o.userData.section===name;
   if(!relevant&&name!=='balai'&&o.isInstancedMesh)return;
   const b=new T.Box3().setFromObject(o);
   if(!frustum.intersectsBox(b))return;
   (relevant?group:block).push({o,b});
 });
 let total=0, visible=0;
 const screen=new T.Vector2();
 const density=name==="balai" ? 3 : 1;
 for(let j=-3*density;j<=3*density;j++)for(let i=-5*density;i<=5*density;i++){
   rc.setFromCamera(screen.set(i*.145/density,j*.22/density),camera);rc.far=140;
   const targets=group.filter(({b})=>rc.ray.intersectsBox(b)).map(it=>it.o);
   const hit=rc.intersectObjects(targets,false)[0];
   if(!hit)continue;
   total++;
   rc.far=hit.distance-.001;
   const possible=block.filter(({b})=>rc.ray.intersectsBox(b) && b.distanceToPoint(camera.position)<rc.far);
   if(!rc.intersectObjects(possible.map(it=>it.o),false).length) visible++;
 }
 assert(visible>0,name+' has no visible sample');
 return [visible,total];
};
const balaiButton=write('#components').children.find(b=>b.textContent==='Balai Sanggarahan');
balaiButton.click();animate(55);
for(const aspect of [1.45,1.63,2.08]){
 const [v,t]=measure('balai',aspect);
 console.log('Balai',aspect,v+'/'+t);
 assert(v>=12 && v===t,'Balai blocked by another object');
}
let verified=0;
for(let i=0;i<rooms.length;i++){
 rooms[i].click();animate(1);
 const objects=[...write('#room-objects').children];
 for(const [index,item] of objects.entries()){
    item.click();animate(2);
    const id=galleries[i].objects[index];
    const [v,t]=measure(id);
    if(id==='truss'){console.log('Rangka atap',v+'/'+t);assert(v>=5&&v===t);}
    verified++;
 }
}
assert.equal(verified,37);
for(const view of views.slice(0,3)){
 view.click();animate(54);
 assert(write('#gallery').hidden,'Room controls must close outside');
 assert(write('#detail-title').textContent.startsWith('Tampak'));
}
console.log('37 collection views reachable, exterior labels updated.');


