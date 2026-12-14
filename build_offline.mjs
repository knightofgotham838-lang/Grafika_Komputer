import { readdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('.', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const modules = {
  three: 'vendor/three.module.min.js',
  'betang-three-core': 'vendor/three.core.min.js',
  'three/addons/loaders/GLTFLoader.js': 'vendor/loaders/GLTFLoader.js',
  'three/addons/utils/BufferGeometryUtils.js': 'vendor/utils/BufferGeometryUtils.js',
  'three/addons/utils/SkeletonUtils.js': 'vendor/utils/SkeletonUtils.js',
  'three/addons/controls/OrbitControls.js': 'vendor/controls/OrbitControls.js',
  'betang-interior': 'interior.js',
  'betang-details': 'details.js',
};
const imports = {};
for (const [key, path] of Object.entries(modules)) {
  const source = (await read(path))
    .replaceAll('./three.core.min.js', 'betang-three-core')
    .replaceAll('./details.js','betang-details')
    .replaceAll("from '../utils/", "from 'three/addons/utils/");
  imports[key] = 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
}
const assets = [];
for (const filename of (await readdir(new URL('models/', root))).filter(name => name.endsWith('.glb')).sort()) {
  const bytes = await readFile(new URL('models/' + filename, root));
  assets.push('<script type="application/octet-stream" id="asset-' + filename.slice(0, -4) + '">' + bytes.toString('base64') + '</script>');
}
const css = await read('style.css');
const license = await read('vendor/LICENSE');
const page = (await read('index.html'))
  .replace('<head>', () => '<head>\n<!-- Three.js r183\n' + license + '\n-->')
  .replace(/<script type="importmap">.*?<\/script>/, () => '<script type="importmap">' + JSON.stringify({ imports }) + '</script>')
  .replace('<link rel="stylesheet" href="./style.css">', () => '<style>\n' + css + '\n</style>');
const app = (await read('app.js')).replaceAll('./details.js','betang-details').replace("'./interior.js'", "'betang-interior'").replace(/<\/script/gi, '<\\/script');
const result = page.replace('<script type="module" src="./app.js"></script>',
  () => assets.join('\n') + '\n<script type="module">\n' + app + '\n</script>');
await writeFile(new URL('Game-Jejak-Betang.html', root), result, 'utf8');
