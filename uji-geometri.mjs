import { readFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';

const project = new URL('./', import.meta.url);
registerHooks({ resolve(id, context, next) {
  if (id.startsWith('three/addons/')) return next(new URL('vendor/'+id.slice(13), project).href, context);
  if (id === 'three') return next(new URL('vendor/three.module.min.js', project).href, context);
  return next(id, context);
} });
const THREE = await import('three');
const { GLTFLoader } = await import('./vendor/loaders/GLTFLoader.js');
const { applyPalette, plantYard, buildInterior, floor, place, rooms, roomWallZ } = await import('./interior.js');
const { strict: assert } = await import('node:assert');
const files = ['RumahInti_RumahBetang', 'Environment_Lingkungan', 'Environment_balai_sanggarahan',
  'Environment_Patung', 'Environment_pohon', 'Interior_gong_berdiri', 'Interior_gong_individu',
  'Interior_gong_kotak', 'Interior_kursi_panjang', 'Interior_meja_duduk', 'Interior_meja_kecil'];
const loader = new GLTFLoader();
const [house, environment, hall, statue, trees, ...props] = await Promise.all(files.map(async name => {
  const data = await readFile(new URL('models/' + name + '.glb', project));
  return (await loader.parseAsync(Uint8Array.from(data).buffer, '')).scene;
}));
const {refineWindows,alignSite,decorateYard}=await import('./details.js');
const scene = new THREE.Scene();
house.rotation.y = -Math.PI / 2;
house.position.x = -9.4;
for (const name of ['Tembok002', 'TembokSamping']) house.getObjectByName(name).removeFromParent();
environment.rotation.y = Math.PI;
environment.position.set(12, 0.35, -26.01);
const water = environment.getObjectByName('Air');
water.material = new THREE.MeshStandardMaterial({ name: 'Sungai', color: '#52858b', roughness: 0.34,
  side: THREE.DoubleSide });
place(hall, 45, 0, -0.5, 1.1, -0.3);
place(statue, -22, 0, 14, 0.72, 0.2);
refineWindows(house);alignSite(house,environment,hall,statue);
const grove = plantYard(house, trees);
function ground(name, x, z, width, depth, height, color) {
  const item = new THREE.Mesh(new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ name, color, roughness: 1 }));
  item.name = name;
  item.rotation.x = -Math.PI / 2;
  item.position.set(x, height, z);
  scene.add(item);
}
ground('Rumput', 0, 67, 340, 218, -0.055, '#718751');
ground('Rumput', 0, -165.1, 340, 218, -0.055, '#6a7b43');
ground('Jalan', -7.85, 82, 4.6, 142, -0.041, '#a38760');
scene.add(house, environment, hall, statue, trees, grove);

const registry = new Map();
const { root, roomStates, solid } = buildInterior(props, (mesh, id) => registry.set(id, mesh), house);
scene.add(root);
decorateYard(scene,()=>{},[],environment);
scene.traverse(object => {
  if (!object.isMesh) return;
  for (const material of Array.isArray(object.material) ? object.material : [object.material]) applyPalette(material);
});
scene.updateMatrixWorld(true);
assert.equal(roomStates.size, 8);
const box = obj => new THREE.Box3().setFromObject(obj);
const center = obj => box(obj).getCenter(new THREE.Vector3());
for (const room of rooms) {
  const state = roomStates.get(room.id);

  assert(state.light.isPointLight && state.light.intensity > 0);
  for (const id of room.objects) {
    assert(registry.has(id), id + ' missing');
    const { x, z } = center(registry.get(id));
    assert(x > room.left && x < room.right && z < roomWallZ, id + ' outside room');
  }
  const ray = new THREE.Raycaster(new THREE.Vector3(room.door, floor + 1.5, roomWallZ + 1.0),
    new THREE.Vector3(0, 0, -1), 0.01, 2.2);
  assert(ray.intersectObjects(solid).some(hit => hit.object === state.leaf), room.id + ' closed collision');
  state.pivot.rotation.y = Math.PI * 0.55;
  scene.updateMatrixWorld(true);
  assert(!ray.intersectObjects(solid).length, room.id + ' passage is blocked');
  assert(room.objects.length > 0);
}
const [rack, single, gongBox, bench, prep, table] = props;
assert(center(rack.getObjectByName('Sphere006')).z > center(rack.getObjectByName('Cylinder011')).z, 'rack faces visitor');
assert(center(single.getObjectByName('Sphere001')).y > center(single.getObjectByName('Cylinder001')).y, 'single boss faces up');
assert(center(gongBox.getObjectByName('Sphere002')).y > center(gongBox.getObjectByName('Cylinder006')).y, 'box boss faces up');
assert(center(bench.getObjectByName('Cube015')).y > center(bench.getObjectByName('Cube018')).y, 'bench seat above legs');
assert(center(prep.getObjectByName('Cube044')).y > box(prep.getObjectByName('Cube045')).max.y, 'prep table top above legs');
assert(center(table.getObjectByName('Cube024')).y > center(table.getObjectByName('Cube025')).y, 'small table top above legs');
assert(Math.abs(box(single).min.y - box(table).max.y) < 0.012, 'single gong touches table');
console.log('Render geometry verified: 8 doors/colliders, 8 independent lights, room placement and 6 prop orientations.');



const V=(a=0,b=0,c=0)=>new THREE.Vector3(a,b,c);
const shell=[];

// Batas_bukaan masks the two deliberately open porch grilles. The four other windows are tested with shutters closed.
const flags=/^Tembok|^Dinding_dalam|^Panel_dinding|^Kusen_|^Daun_|^Papan_atas_|^Ambang_|^Partisi_|^Sambungan_sudut|^Stop_|^Kisi_serambi|^Lantai|^Atap$|^Batas_bukaan|^Lis_/;
scene.traverse(o=>{if(o.isMesh&&(flags.test(o.name)||o.parent?.name==='Pelapis_dinding'||o.name==='Papan_atas'))shell.push(o)});
for(const r of roomStates.values())r.pivot.rotation.y=0;
scene.updateMatrixWorld(true);
const wallBounds=shell.map(o=>({o,b:box(o)}));
const rc=new THREE.Raycaster();let tests=0,failed=0;
function probe(name,location,dir,maxDistance,a0,a1,b0,b1){
 let misses=0,examples=[],minA=100,maxA=-100,minB=100,maxB=-100;
 const region=new THREE.Box3();
 for(const a of [a0,a1])for(const b of [b0,b1]){
  const start=location(a,b);
  region.expandByPoint(start);
  region.expandByPoint(start.clone().addScaledVector(dir,maxDistance));
 }
 const parts=wallBounds.filter(({b})=>b.intersectsBox(region)).map(it=>it.o);
 for(let i=0;i<=Math.ceil((a1-a0)/.079);i++){
  const a=a0+(a1-a0)*i/Math.ceil((a1-a0)/.079);
  for(let j=0;j<=Math.ceil((b1-b0)/.066);j++){
   const b=b0+(b1-b0)*j/Math.ceil((b1-b0)/.066);
   tests++;rc.set(location(a,b),dir);rc.far=maxDistance;
   if(rc.intersectObjects(parts,false).length)continue;
   misses++;minA=Math.min(a,minA);minB=Math.min(b,minB);maxA=Math.max(a,maxA);maxB=Math.max(b,maxB);
   if(examples.length<2)examples.push([a,b].map(n=>n.toFixed(3)));
  }
 }
 failed+=misses;
 if(misses)console.log('MISS',name,misses,[minA,maxA,minB,maxB].map(n=>n.toFixed(3)),examples);
}
probe('rear',(x,y)=>V(x,y,-13.25),V(0,0,-1),3,-32.84,32.52,4.333,8.575);
probe('front',(x,y)=>V(x,y,-3.83),V(0,0,1),2.5,-32.84,32.52,4.333,8.575);
probe('left',(z,y)=>V(-32.01,y,z),V(-1,0,0),3,-13.85,-2.79,4.333,8.575);
probe('right',(z,y)=>V(31.9,y,z),V(1,0,0),3,-13.85,-2.79,4.333,8.575);
for(const room of rooms.slice(1))probe(room.id,(z,y)=>V(room.left-.52,y,z),V(1,0,0),1.23,-13.85,-2.79,4.333,8.575);
probe('ceiling',(x,z)=>V(x,7.99,z),V(0,1,0),1.4,-32.84,32.52,-13.85,-2.79);
probe('floor',(x,z)=>V(x,4.69,z),V(0,-1,0),1.5,-32.84,32.52,-13.85,-2.79);
console.log('PROBES',tests,'misaligned',failed);
assert.equal(failed,0,'Unintended gaps');
assert.equal(solid.filter(o=>o.name==='Batas_kisi_luar').length,4);
assert.equal(solid.filter(o=>o.name==='Batas_bukaan').length,2);
for(const o of solid.filter(o => /^Batas_(kisi_luar|bukaan)$/.test(o.name)))assert(!o.visible);
assert(scene.getObjectByName('Rumput_rumpun').count > 9000);
for(const section of ['Kandang_ternak','Bakota','Tempat_pandai_besi','Lanting_kedua'])assert(scene.getObjectByName(section));
const sites=[hall,statue,...['Pasah_Parei','Sandong','Tiang_Pantar'].map(n=>environment.getObjectByName(n))];
for(const obj of sites)assert(box(obj).min.y <= -.0551 && box(obj).min.y >= -.15, 'Check base '+obj.name);
assert(box(water).max.z > -42 && box(water).min.z < -56.1);
const end=box(water);
for(const item of scene.children.filter(o=>o.name==='Perahu_kayu')){
 const b=box(item);
 assert(b.min.y<end.min.y && b.max.y>end.max.y);
 assert(b.min.z>end.min.z && b.max.z<end.max.z);
 for (const dock of ['Dermaga_Lanting','Lanting_kedua'])assert(!b.intersectsBox(box(environment.getObjectByName(dock))), 'Dock intersects boat');
}

for(const r of rooms){
 const a=box(scene.getObjectByName('Lampu_rotan_'+r.id)),b=box(scene.getObjectByName('Balok_gantungan_'+r.id));
 assert(a.intersectsBox(b)&&a.max.y-b.min.y < .025,'lamp mounting '+r.id);
}
for(const o of house.children.filter(o=>o.name.startsWith('Jendela_'))){
 const hinge=o.children.find(n=>n.name.startsWith('Engsel_'));
 const origin=o.localToWorld(V(0,0,1.53)),direction=o.getWorldDirection(V()).negate();
 const ray=new THREE.Raycaster(origin,direction,0,3.2);
 assert(ray.intersectObjects(shell,false).length>0);
 hinge.rotation.y=-1.62;
 scene.updateMatrixWorld(true);
 assert.equal(ray.intersectObjects(shell,false).length,0,'occluded: '+o.name);
 const travel=new THREE.Raycaster(origin,direction,0,4.3);
 assert(travel.intersectObjects(solid,false).some(hit=>hit.object.name==='Batas_kisi_luar'),o.name+' lacks walking limit');
}
console.log('Checked mounts and clear apertures');


// Check every exposed end of all 24 ceiling beams, not only the middle of each room.
const frames = root.children.filter(o=>/^(Balok_gantungan_|Papan_atas_balok_)/.test(o.name));
assert.equal(frames.length,24);
assert(!root.getObjectByName('Dudukan_balok_music'));
const joints = root.children.filter(o=>o.name.startsWith('Kepala_'));
assert.equal(joints.length,48);
for(const frame of frames){
 const fb=box(frame);
 const seats=joints.filter(j=>box(j).intersectsBox(fb));
 assert.equal(seats.length,2,frame.name+' must sit on a left and right bearing');
 for(const seat of seats){
   const bb=box(seat);
   assert(bb.max.y-fb.min.y>0.001 && bb.max.y-fb.min.y<0.02);
   for(const wall of solid.filter(o=>o.name.startsWith('Partisi_'))){
     const wb=box(wall);
     if(!bb.intersectsBox(wb)) continue;
     assert(Math.abs(wb.max.x-bb.max.x)>.001 && Math.abs(wb.min.x-bb.min.x)>.001,'Coplanar seat and wall');
   }
 }
}
const over=box(root.getObjectByName('Papan_atas_plafon_utuh'));
for(const frame of frames) assert(over.intersectsBox(box(frame)),'ceiling joint');
for (const r of rooms.slice(1)){
 const b=box(root.getObjectByName('Partisi_'+r.id));
 assert(b.min.y < floor+.001 && b.max.y>over.min.y);
}
console.log('24 beams, 48 bearings and 7 full-height partitions verified.');

// Compare bounding volumes using the actual crown extents. A trunk alone is insufficient.
const treesToCheck=[];
for (const [i,g] of [trees,grove,house].entries()){
 g.traverse(o=>{if(/^(Pohon_[ABC]|Pisang_A001|Pisang_A|Pisang_B|Sawit)$/.test(o.name))
   treesToCheck.push([i+'_'+o.name,new THREE.Box3().setFromObject(o,true)])});
}
const canopy=scene.getObjectByName('Tajuk');
const matrix=new THREE.Matrix4();
const geoBox=new THREE.Box3().setFromBufferAttribute(canopy.geometry.attributes.position);
for(let i=0;i<canopy.count;i+=7){
 const cluster=new THREE.Box3();
 for(let j=0;j<7;j++){
   canopy.getMatrixAt(i+j,matrix);
   cluster.union(geoBox.clone().applyMatrix4(matrix));
 }
 treesToCheck.push(['tree_'+(i/7),cluster]);
}
const huts=[house.getObjectByName('Atap'),hall,scene.getObjectByName('Kandang_ternak'),
 scene.getObjectByName('Tempat_pandai_besi'),environment.getObjectByName('Pasah_Parei'),environment.getObjectByName('Sandong')];
const volumes=huts.map(o=>new THREE.Box3().setFromObject(o,true));
const facade=new THREE.Box3(V(-34.7,0,-16),V(34.7,10,7.1));
volumes.push(facade);
let separation=Infinity;
for(const [name,b] of treesToCheck) for(const [k,h] of volumes.entries()){
 const gap=['x','y','z'].map(axis=>Math.max(h.min[axis]-b.max[axis],b.min[axis]-h.max[axis],0));
 separation=Math.min(separation,Math.hypot(...gap));
 assert(!b.intersectsBox(h),name+' intersects '+(huts[k]?.name||'main frame'));
}
console.log('Foliage tested:',treesToCheck.length,'trees and palms,',volumes.length,'structural bounds, minimum clearance',separation.toFixed(2));



// The ceiling must stop within each side liner, even where the gable narrows.
// Check the plane of the previously visible strip above the wooden windows.
assert(over.min.x>=-33.025 && over.min.x<=-32.886);
assert(over.max.x>=32.566 && over.max.x<=32.714);
assert(over.min.z>=-14.055 && over.min.z<=-13.906);
assert(over.max.z>=-2.77 && over.max.z<=-2.49);
const sides=[];
house.traverse(o=>{if(o.isMesh && /^Tembok/.test(o.name))sides.push(o)});
for(const sign of [1,-1]){
  for(let i=0;i<29;i++){
    const r=new THREE.Raycaster(V(sign*40,8.68,-12.2+i*.25),V(-sign,0,0),0,10);
    const hit=r.intersectObjects([...sides,root.getObjectByName('Papan_atas_plafon_utuh')],false)[0];
    assert(hit && hit.object.name.startsWith('Tembok'),'Ceiling exposed through exterior at '+i+','+sign);
  }
}
console.log('58 exterior samples verified along the ceiling line.');


