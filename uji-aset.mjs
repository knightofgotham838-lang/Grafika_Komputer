import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';
import vm from 'node:vm';

const root = new URL('./', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
registerHooks({ resolve(specifier, context, next) {
  if (specifier === 'three') return next(new URL('./vendor/three.module.min.js', root).href, context);
  if (specifier.startsWith('three/addons/')) return next(new URL('vendor/' + specifier.slice(13), root).href, context);
  return next(specifier, context);
} });
const THREE = await import('three');
const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
assert.equal(THREE.REVISION, '183');
const loader = new GLTFLoader();
const html = read('Game-Jejak-Betang.html');
const files = readdirSync(new URL('models/', root)).filter(name => name.endsWith('.glb'));
assert.equal(files.length, 11);
const importMap = JSON.parse(html.match(/<script type="importmap">(.*?)<\/script>/)[1]).imports;
const context = vm.createContext({});
const modules = new Map(Object.entries(importMap).map(([key, data]) =>
  [key, new vm.SourceTextModule(Buffer.from(data.split(',')[1], 'base64').toString(), { context })]));
const app = new vm.SourceTextModule(html.match(/<script type="module">\n([\s\S]*)\n<\/script>/)[1], { context });
await app.link(id => { assert(modules.has(id), 'Missing import ' + id); return modules.get(id); });
for (const filename of files) {
  const fromSource = readFileSync(new URL('models/' + filename, root));
  const encoded = html.match(new RegExp('id="asset-' + filename.slice(0, -4) + '">([^<]+)</script>'))[1];
  assert(fromSource.equals(Buffer.from(encoded, 'base64')));
  const { scene } = await loader.parseAsync(Uint8Array.from(atob(encoded), char => char.charCodeAt(0)).buffer, '');
  let meshes = 0;
  scene.traverse(o => { if (o.isMesh) meshes++; });
  assert(meshes > 0);
  if (filename.startsWith('RumahInti')) {
    const hinges = [];
    scene.traverse(o => { if (o.name.startsWith('Engsel_Jendela_')) hinges.push(o); });
    assert.equal(hinges.length, 4);
    scene.updateMatrixWorld(true);
    for (const hinge of hinges) {
      const frame = hinge.parent;
      const origin = frame.localToWorld(new THREE.Vector3(0, 0, 1.5));
      const target = frame.getWorldPosition(new THREE.Vector3());
      const ray = new THREE.Raycaster(origin, target.clone().sub(origin).normalize(), 0, 2.6);
      const hit = ray.intersectObject(scene, true)[0];
      assert.match(hit?.object.name || '', /^Daun_Papan/, 'Closed ' + frame.name);
      hinge.rotation.y = -1.62;
      scene.updateMatrixWorld(true);
      const after = ray.intersectObject(scene, true)[0];
      assert(!after || after.distance > 2.1, `${frame.name}: aperture blocked by ${after?.object.name} at ${after?.distance}`);
      console.log(frame.name, 'closed leaf and clear open aperture verified');
    }
  }
  console.log(filename, meshes + ' meshes');
}
console.log('Offline module graph and all embedded assets verified.');
