import * as THREE from 'three';
import {refineWindows,alignSite,decorateYard} from './details.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { applyPalette, plantYard, buildInterior, floor, objectNotes, place, rooms, roomNotes, roomWallZ } from './interior.js';

const $ = selector => document.querySelector(selector);
const view = $('#viewport');
const loading = $('#loading');
const journal = 'https://journal.unilak.ac.id/index.php/arsitektur/article/view/795';
const windowsReference = 'https://dimensiinterior.petra.ac.id/index.php/int/article/download/21469/19581#page=8';
const conservation = 'https://fliphtml5.com/jmucb/ypgw/Monitoring_dan_Evaluasi_Keterawatan_CB_Dipelihara_Betang_Toyoi%2C_Kab._Gunung_Mas/';
const photo = 'https://commons.wikimedia.org/wiki/File:Betang_Toyoi.jpg';
const buntoi = 'https://www.kaltengpos.info/wisata-kuliner/2434958005/betang-buntoi-menjadi-warisan-sejarah-yang-terawat-di-kalimantan-tengah';
const interiorReference = 'https://dimensiinterior.petra.ac.id/index.php/int/article/view/21469/0';
const components = {
  roof: ['Atap dan rangka', 'Atap memanjang mengikuti massa rumah. Buka atap untuk mengamati struktur rangka dan ruang di bawahnya.', [35, 29, 40], [0, 11, -6], journal],
  posts: ['Jihi dan kolong', 'Jihi menyangga lantai panggung. Kajian Hamidah dan Garib mencatat variasi diameter jihi sesuai bentuk alami batang kayu.', [-24, 4.6, 25], [-13, 2.1, -3], journal],
  stair: ['Hejan dan serambi', 'Hejan menghubungkan halaman dengan lantai panggung. Dalam studi Toyoi, bordes tangga juga menandai batas saat tamu meminta izin masuk.', [-14, 8.5, 22], [-7.9, 3.3, 8.6], windowsReference],
  window: ['Jendela papan ulin', 'Empat bukaan model memakai daun kayu tunggal, kusen kayu, engsel besi tempa, dan slot. Kisi tegak mengikuti foto referensi. Bukaan 120 × 170 cm dengan ambang 85 cm adalah penyesuaian visual untuk game.', [-9.85, 6.39, -19.5], [-8.5, 6.02, -15], conservation],
  interior: ['Ruang dan perabot', 'Delapan ruang pamer berjajar di sepanjang serambi. Denah ini dirancang untuk museum virtual.', rooms[0].camera, rooms[0].target, interiorReference],
  gong: ['Koleksi gong', 'Ruang Musik memuat gong gantung, gong tunggal, dan gong dalam kotak. Klik salah satunya untuk membuka catatan dan membunyikan gong.', rooms[5].camera, rooms[5].target, interiorReference],
  balai: ['Balai Sanggarahan', 'Kajian Buntoi mencatat balai sanggrahan sebagai tempat berkumpul yang pernah ada di kompleks. Bentuk paviliun ini berasal dari aset Blender kelompok.', [51.2, 8.5, 17.8], [45, 3.25, -0.5], journal],
  river: ['Sungai dan lanting', 'Jurnal menyebut dua dermaga pernah ada di kompleks Buntoi. Perahu dan tata letak tepi sungai di sini merupakan ilustrasi museum.', [-1.07, 19.56, -74], [-1.07, 1.6, -42.6], journal],
  farm: ['Kandang ternak','Kandang tercatat di kompleks Huma Gantung Buntoi saat penelitian. Pagar kecil, unggas dan bentuk atap di sini adalah ilustrasi kegiatan di halaman.', [24,5.7,28.2],[20,1.28,19],journal],
  forge: ['Tempat pandai besi','Jurnal mencatat tempat pandai besi di antara bangunan yang telah hilang. Pondok kerja ini dihadirkan sebagai interpretasi museum.', [-26,5.3,33],[-30,1.63,24],journal],
  fence: ['Pagar Bakota','Kajian Buntoi mendeskripsikan Bakota sebagai pagar tinggi yang dahulu mengelilingi kompleks. Pagar kayu dalam model memperlihatkan letak batas halaman.', [-2.1,4.52,43],[-7.85,1.78,34.5],journal],
  granary: ['Pasah parei','Lumbung padi termasuk bangunan penunjang yang dahulu terdapat di Huma Gantung Buntoi.',[-7.6,5.3,-29.4],[-2,1.98,-22.4],journal],
  glazing: ['Jendela serambi', 'Dua jendela di sisi serambi memakai kisi kayu, ambang lebar, dan ukiran belah ketupat. Pengunjung bisa melihat ruang di baliknya melalui sela kisi.', [-3.86,6.17,.98],[-3.24,6,-2.58],null],
  trees: ['Vegetasi halaman','Rumput berumpun, pohon dan tanaman berdaun lebar mengelilingi bangunan. Penataan tanaman ini merupakan pilihan visual museum.',[38,6.2,25],[34,3,15],null],
};
const views = {
  front: ['Tampak depan', [27, 22, 73], [0, 7, -4]],
  side: ['Tampak samping', [72, 20, 9], [0, 6.5, -5]],
  back: ['Tampak belakang', [-18, 17, -67], [0, 6.8, -8]],
  inside: ['Ruang Musik', rooms[5].camera, rooms[5].target],
};
const extraNotes = {
  runner: ['Tikar serambi', 'Di depan bilik, tikar anyaman menjadi alas untuk duduk dan mengerjakan kerajinan tanpa menutup jalur masuk.', [-19,7,4], [-19,4.4,-.45], null],
  statue: ['Patung dan alas', 'Patung figuratif dari model Blender kelompok ditampilkan sebagai karya di halaman dengan alas dan pagar pendek.', [-22, 3.8, 23], [-22, 1.1, 14], null],
  plants: ['Tanaman halaman', 'Pisang dan hanjuang memberi variasi bentuk dan warna pada lingkungan model.', [-9, 4, 14], [-14.3, 0.95, 5.4], null],
  sandong: ['Sandong', 'Dalam studi Huma Gantung Buntoi, sandong dicatat sebagai tempat menyimpan tulang dalam tradisi setempat.', [30, 5.3, -25], [26, 2, -20], journal],
  pantar: ['Tiang pantar', 'Tiang pantar termasuk elemen yang dicatat di lingkungan betang. Model menampilkan bentuk dari aset kelompok.', [16, 6.8, -24], [21, 3, -32], journal],
  granary: ['Pasah parei', 'Pasah parei adalah lumbung padi. Jurnal utama mencatatnya sebagai salah satu bangunan penunjang yang pernah ada di kompleks Buntoi.', [-7.6, 5.3, -29.4], [-2, 1.98, -22.4], journal],
};
const modelNames = [
  'RumahInti_RumahBetang', 'Environment_Lingkungan', 'Environment_balai_sanggarahan',
  'Environment_Patung', 'Environment_pohon', 'Interior_gong_berdiri', 'Interior_gong_individu',
  'Interior_gong_kotak', 'Interior_kursi_panjang', 'Interior_meja_duduk', 'Interior_meja_kecil',
];

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
} catch (error) {
  loading.textContent = 'Browser memerlukan WebGL 2. Aktifkan akselerasi grafis atau gunakan browser desktop lain.';
  $('#mode').textContent = 'WebGL 2 diperlukan';
  throw error;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
view.append(renderer.domElement);
const canvas = renderer.domElement;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#b8d1cc');
scene.fog = new THREE.FogExp2('#b8d1cc', 0.0058);
const camera = new THREE.PerspectiveCamera(42, 1, 0.12, 245);
let baseFov = 42;
function updateFraming() {
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(baseFov / 2)) * Math.max(1, 1.45 / camera.aspect)));
  camera.updateProjectionMatrix();
}
const orbit = new OrbitControls(camera, canvas);
orbit.enableDamping = true;
orbit.maxPolarAngle = Math.PI * 0.49;
orbit.maxDistance = 130;
orbit.minDistance = 2.25;

const sky = new THREE.HemisphereLight('#eff4ff', '#977555', 1.42);
const sun = new THREE.DirectionalLight('#fff0d4', 2.85);
sun.position.set(-32, 47, 30);
sun.castShadow = true;
// The landscape is static. Refresh the sun map only on changes to the building or light.
sun.shadow.autoUpdate = false;
sun.shadow.needsUpdate = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -51, right: 51, top: 55, bottom: -55, near: 1, far: 145 });
sun.shadow.bias = -0.00016;
sun.shadow.normalBias = 0.065;
sun.target.position.set(0, 0, -8);
scene.add(sky, sun, sun.target);

function texture(kind) {
  const size = 256;
  const tile = document.createElement('canvas');
  tile.width = tile.height = size;
  const ctx = tile.getContext('2d');
  let randomState = 38491;
  const rand = () => ((randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const dirt = kind === 'dirt';
  ctx.fillStyle = dirt ? '#997848' : '#405a2b';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 11000; i++) {
    ctx.fillStyle = rand() > 0.5 ? '#10240929' : '#b1ba6022';
    ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 3, 1 + rand() * 3);
  }
  const result = new THREE.CanvasTexture(tile);
  result.wrapS = result.wrapT = THREE.RepeatWrapping;
  result.repeat.set(dirt ? 3 : 66, dirt ? 56 : 48);
  result.colorSpace = THREE.SRGBColorSpace;
  result.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return result;
}

const lawn = new THREE.Mesh(new THREE.PlaneGeometry(340, 218), new THREE.MeshStandardMaterial({ map: texture('grass'), roughness: 1 }));
lawn.rotation.x = -Math.PI / 2;
lawn.position.set(0, -0.055, 67);
lawn.receiveShadow = true;
scene.add(lawn);
const path = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 142), new THREE.MeshStandardMaterial({ map: texture('dirt'), roughness: 1 }));
path.rotation.x = -Math.PI / 2;
path.position.set(-7.85, -0.041, 82);
path.receiveShadow = true;
scene.add(path);
const otherBank = lawn.clone();
otherBank.position.z = -165.1;
scene.add(otherBank);

const clickable = [];
const obstacles = [];
const roofs = [];
const hinges = [];
let roomStates = new Map();
let selectedRoom = null;
let detailKey = null;
let water, pavilionFloor;
const processedMaterials = new WeakSet();

function woodGrain(mat) {
  if (processedMaterials.has(mat)) return;
  processedMaterials.add(mat);
  applyPalette(mat);
  const zinc = /Zinc_Roof/.test(mat.name);
  if (!zinc && !/wood|timber|ulin|kayu|sirap/i.test(mat.name)) return;
  mat.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 grainPosition;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>',
      'grainPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#include <project_vertex>');
    shader.fragmentShader = 'varying vec3 grainPosition;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      vec3 p = grainPosition;
      float line = sin(p.x * 40. + p.z * 46. + sin(p.y * 3.5) * 1.8);
      float wide = sin(p.x * 7. + p.z * 8.6 + sin(p.y * 1.1));
      float n = fract(sin(dot(floor(p * vec3(78., 5., 78.)), vec3(12.9898, 43.11, 78.233))) * 43758.5453);
      diffuseColor.rgb *= ${zinc ? '0.96 + 0.11 * sin(p.x * 23.) + 0.04 * sin(p.x * 46.)' : '0.91 + 0.071 * line + 0.07 * wide + 0.075 * n'};
    `);
  };
  mat.customProgramCacheKey = () => zinc ? 'betang-zinc' : 'betang-wood-grain';
}

function houseComponent(name) {
  if (/^(Atap$|RoofLog|WaterCatching|Loteng)/.test(name)) return 'roof';
  if (/^Log/.test(name)) return 'posts';
  if (/^(FootstepStair|RelTangga|Pagar)/.test(name)) return 'stair';
  if (/^(Kusen_|Kisi_Ulin|Daun_Papan|Engsel_Besi|Pengikat_Papan|Slot_Jendela)/.test(name)) return 'window';
  if (/^(Tembok|Kursi|Meja|Lantai)/.test(name)) return 'interior';
  if (/^(Pisang|Tulang_Merah)/.test(name)) return 'plants';
  return null;
}

function register(root, section, house = false) {
  root.traverse(node => {
    if (house && /^Engsel_Jendela_/.test(node.name)) hinges.push(node);
    if (house && /^(Atap$|RoofLog|WaterCatching|Loteng)/.test(node.name)) roofs.push(node);
    if (!node.isMesh) return;
    node.castShadow = !/^Air/.test(node.name);
    node.receiveShadow = true;
    for (const mat of Array.isArray(node.material) ? node.material : [node.material]) woodGrain(mat);
    const parentName = node.parent?.name || '';
    let label = house ? (houseComponent(node.name) || houseComponent(parentName)) : section;
    if (section === 'river') {
      for (let ancestor = node; ancestor && ancestor !== root; ancestor = ancestor.parent) {
        if (/^Sandong/.test(ancestor.name)) { label = 'sandong'; break; }
        if (/^Tiang_Pantar/.test(ancestor.name)) { label = 'pantar'; break; }
        if (/^Pasah_Parei/.test(ancestor.name)) { label = 'granary'; break; }
      }
    }
    if (label) {
      node.userData.section = label;
      clickable.push(node);
    }
    const solid = /^(Tembok|Pagar_Railing|RelTangga)/;
    if (house && (solid.test(parentName) || solid.test(node.name)) && node.visible) obstacles.push(node);
  });
}

async function assemble() {
  const loader = new GLTFLoader();
  let loaded = 0;
  const entries = await Promise.all(modelNames.map(async name => {
    const embedded = document.getElementById('asset-' + name);
    const data = embedded
      ? await loader.parseAsync(Uint8Array.from(atob(embedded.textContent.trim()), char => char.charCodeAt(0)).buffer, '')
      : await loader.loadAsync('./models/' + name + '.glb');
    loading.textContent = 'Menyiapkan aset Blender… ' + (++loaded) + ' / ' + modelNames.length;
    return data.scene;
  }));
  const [house, environment, hall, statue, trees, ...props] = entries;
  house.rotation.y = -Math.PI / 2;
  house.position.x = -9.4;
  // Replace the front and dividing panels with door-ready partitions.
  for (const name of ['Tembok002', 'TembokSamping']) {
    house.getObjectByName(name)?.removeFromParent();
  }
  refineWindows(house);
  register(house, null, true);
  environment.rotation.y = Math.PI;
  environment.position.set(12, 0.35, -26.01);
  register(environment, 'river');
  water = environment.getObjectByName('Air');
  if (water?.isMesh) {
    const ripples = texture('grass');
    ripples.repeat.set(26, 6);
    water.material = new THREE.MeshStandardMaterial({
      color: '#548a8d', roughness: 0.32, metalness: 0.16, bumpMap: ripples, bumpScale: 0.19,
      side: THREE.DoubleSide,
    });
  }
  place(hall, 45, 0, -0.5, 1.1, -0.3);
  register(hall, 'balai');
  // Use the actual timber posts as walk obstacles and the top of the raised floor as footing.
  hall.traverse(o=>{
    if(o.isMesh && o.name.startsWith('Tiang_Kuning')){
      o.userData.outdoor=true;
      obstacles.push(o);
    }
  });
  pavilionFloor=hall.getObjectByName('Lantai_Beton');
  place(statue, -22, 0, 14, 0.72, 0.2);
  register(statue, 'statue');
  alignSite(house,environment,hall,statue);
  const grove = plantYard(house, trees);
  register(trees, 'trees');
  register(grove, 'trees');
  scene.add(house, environment, hall, statue, trees, grove);
  const interior = buildInterior(props, register, house);
  roomStates = interior.roomStates;
  obstacles.push(...interior.solid);
  roofs.push(...interior.upperPanels);
  scene.add(interior.root);
  decorateYard(scene,register,obstacles,environment);
  sun.shadow.needsUpdate = true;
  scene.updateMatrixWorld(true);
  if (hinges.length !== 4 || roofs.length < 3) throw Error('Struktur jendela atau atap belum lengkap.');
  $('#mode').textContent = 'Model 3D aktif';
  loading.hidden = true;
  document.body.dataset.ready = 'true';
  renderRoomPanel();
}

const actions = Object.fromEntries([...document.querySelectorAll('[data-action]')].map(button => [button.dataset.action, button]));
const viewButtons = [...document.querySelectorAll('[data-view]')];
const componentButtons = {};
const visited = new Set();
let cameraMove, tour = null, toastTimer;
let walking = false, dark = false, openRoof = false, openWindows = false;
let audio;
for (const [key, item] of Object.entries(components)) {
  const button = document.createElement('button');
  button.textContent = item[0];
  button.addEventListener('click', () => inspect(key, true));
  $('#components').append(button);
  componentButtons[key] = button;
}

function notify(message) {
  clearTimeout(toastTimer);
  const toast = $('#toast');
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
}

function playGong(pitch = 1) {
  audio ||= new AudioContext();
  void audio.resume();
  const now = audio.currentTime;
  for (const [index, frequency] of [123, 196, 270, 394, 618].entries()) {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency * pitch;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.19 / (index + 1), now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6 - index * 0.25);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(now + 2.7);
  }
}

function actionButton(text, handler, parent = $('#detail-actions')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.addEventListener('click', handler);
  parent.append(button);
  return button;
}

function roomStatus(room) {
  return (room.open ? 'Pintu terbuka' : 'Pintu tertutup') + ' · ' + (room.lit ? 'Lampu menyala' : 'Lampu padam');
}

function toggleDoor(room) {
  if (walking && room.open && Math.abs(camera.position.x - room.door) < 1.12 &&
      Math.abs(camera.position.z - roomWallZ) < 1.12) {
    notify('Mundur dari ambang sebelum menutup pintu.');
    return;
  }
  room.open = !room.open;
  renderRoomPanel();
  notify(room.title + ' · ' + (room.open ? 'Pintu dibuka' : 'Pintu ditutup'));
}

function toggleLamp(room) {
  room.lit = !room.lit;
  room.light.visible = room.lit;
  room.glowMaterial.emissiveIntensity = room.lit ? 1.35 : 0;
  renderRoomPanel();
  notify(room.title + ' · ' + (room.lit ? 'Lampu menyala' : 'Lampu padam'));
}

function renderRoomPanel() {
  const room = roomStates.get(selectedRoom);
  $('#gallery').hidden = !room;

  for (const button of document.querySelectorAll('[data-room]')) {
    button.disabled = false;
    button.setAttribute('aria-pressed', button.dataset.room === selectedRoom);
  }
  if (!room) return;
  $('#room-status').textContent = roomStatus(room);
  const listing = $('#room-objects');
  listing.replaceChildren();
  for (const id of room.objects) {
    actionButton(objectNotes[id][0], () => inspect(id, true), listing).classList.toggle('active',id===detailKey);
  }
  const controls = $('#room-controls');
  controls.replaceChildren();
  actionButton(room.open ? 'Tutup pintu' : 'Buka pintu', () => {
    toggleDoor(room);
    if (detailKey === 'door-' + room.id) inspect(detailKey, false);
  }, controls);
  actionButton(room.lit ? 'Matikan lampu' : 'Nyalakan lampu', () => {
    toggleLamp(room);
    if (detailKey === 'lamp-' + room.id) inspect(detailKey, false);
  }, controls);
}

for (const room of rooms) {
  const button = actionButton(room.title, () => inspect(room.id, true), $('#room-buttons'));
  button.dataset.room = room.id;
  button.dataset.number = room.number;
  button.disabled = true;
}

function inspect(key, focus) {
  if (tour && !tour.advancing) stopTour();
  detailKey = key;
  const room = [...roomStates.values()].find(item => key === item.id || item.objects.includes(key) ||
    key === 'door-' + item.id || key === 'lamp-' + item.id);
  selectedRoom = room?.id || null;
  renderRoomPanel();
  const part = objectNotes[key];
  let entry = components[key] || extraNotes[key];
  if (part) {
    const [x,y,z]=part[2];
    const aimX=THREE.MathUtils.clamp(x+(x < room.x ? .88 : -.88),room.left+.56,room.right-.56);
    const specialViews = {
      truss:[3,7.96,-9.52], miniature:[3.7,7.03,-5.47], mats:[-15.49,6.72,-9.32],
      textiles:[-19.37,6.43,-8.94], profiles:[19.74,7.3,-10.28], seatSet:[-7.69,6.62,-9.07],
      gongRack:[11.97,6.42,-6.79], bench:[-3.3,6.45,-7.76],
      bedMat:[-29,6.86,-3.5], musicMat:[11.36,6.87,-3.5], bed:[-27.74,6.82,-8.6],
    };
    const viewFrom=specialViews[key] || [aimX,Math.min(y+1.38,7.46),Math.min(-3.45,z+3.38)];
    entry=[part[0],part[1],viewFrom,part[2],part[3]];
  }
  if (room && key === room.id) {
    const references = {craft:journal,music:objectNotes.gongRack[3],pottery:objectNotes.jar[3],weave:null};
    entry=[room.title, roomNotes[key], room.camera, room.target, key in references ? references[key] : interiorReference];
  }
  if (room && key.startsWith('door-')) entry = ['Pintu ' + room.title, 'Daun pintu kayu berporos di sisi kusen. Klik pintu atau tekan E saat berada di dekatnya. ' + roomStatus(room) + '.', room.camera, room.target, windowsReference];
  if (room && key.startsWith('lamp-')) entry = ['Lampu ' + room.title, 'Tudung bergaya anyaman rotan terpasang langsung pada balok plafon. Lampu listrik berwarna hangat ini adalah bagian dari penataan museum. ' + roomStatus(room) + '.', room.camera, room.target, null];
  if (!entry) return;
  const [name, description, position, target, source] = entry;
  $('#detail-tag').textContent = room ? 'RUANG '+room.number+'  /  '+(part?room.title.toUpperCase():'MUSEUM BETANG') : 'CATATAN PENJELAJAH';
  $('#detail-title').textContent = name;
  $('#detail-copy').textContent = description;
  const link = $('#detail-source');
  link.hidden = !source;
  if (source) link.href = source;
  const detailActions = $('#detail-actions');
  detailActions.replaceChildren();
  if (part?.[4] || key === 'gong') actionButton('Bunyikan gong', () => playGong(part?.[4] || 1));
  if (room && key.startsWith('door-')) actionButton(room.open ? 'Tutup pintu' : 'Buka pintu', () => {
    toggleDoor(room); inspect(key, false);
  });
  if (room && key.startsWith('lamp-')) actionButton(room.lit ? 'Matikan lampu' : 'Nyalakan lampu', () => {
    toggleLamp(room); inspect(key, false);
  });
  for(const [id,button] of Object.entries(componentButtons))button.classList.toggle('active',id===key);
  if (room && (key===room.id || part)) {
    const fresh=!visited.has(room.id);
    visited.add(room.id);
    for (const b of document.querySelectorAll('[data-room]')) b.classList.toggle('visited',visited.has(b.dataset.room));
    $('#progress').value=visited.size;
    $('#progress-count').textContent=visited.size+' / '+rooms.length;
    $('#mission').textContent=visited.size===rooms.length?'Seluruh ruang telah dikunjungi.':'Klik koleksi untuk membaca kisahnya.';
    if(fresh && visited.size===rooms.length)notify('Kunjungan lengkap · 8 ruang');
  }
  if (focus) {
    if (walking) endWalk();
    stopTour();
    selectView(null);
    $('#view-label').textContent = name;
    moveCamera(position, target, !!room || ['balai','gong','interior','window','glazing','trees','granary'].includes(key));
    if(key==='truss'){baseFov=55;updateFraming();}
  }
}

function selectView(key) {
  viewButtons.forEach(button => {
    const active = button.dataset.view === key;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', active);
  });
}

function moveCamera(position, target, immediate = false) {
  const gallery=rooms.find(r=>position===r.camera);
  baseFov = gallery ? (['music','craft'].includes(gallery.id)?61:59) : 42;
  updateFraming();
  const endPosition = new THREE.Vector3(...position);
  const endTarget = new THREE.Vector3(...target);
  // Avoid flying through walls, the roof or tree crowns when jumping across the site.
  const inside = camera.position.y < 19.7 && Math.abs(camera.position.x)<37 &&
    camera.position.z>-19 && camera.position.z<7.4;
  const crossing = camera.position.z * endPosition.z < 0 &&
    Math.abs(endPosition.z - camera.position.z)>26;
  if (immediate || inside || crossing || camera.position.distanceTo(endPosition)>60) {
    cameraMove = null;
    camera.position.copy(endPosition);
    orbit.target.copy(endTarget);
    orbit.update();
    return;
  }
  cameraMove = {
    start: performance.now(), position: camera.position.clone(), target: orbit.target.clone(),
    endPosition, endTarget,
  };
}

function showView(key, immediate = false) {
  const [label, position, target] = views[key];
  selectView(key);
  $('#view-label').textContent = label;
  if (key === 'inside' && roomStates.size) {
    const room=roomStates.get(selectedRoom)||roomStates.get('bilik');
    inspect(room.id,false);
    $('#view-label').textContent=room.title;
    moveCamera(room.camera,room.target,true);
    return;
  }
  if (roomStates.size) {
    // Reset stale room controls and object text when a whole-house view is selected.
    selectedRoom=null; detailKey=null;
    renderRoomPanel();
    for(const button of Object.values(componentButtons))button.classList.remove('active');
    $('#detail-tag').textContent='PANDUAN KUNJUNGAN';
    $('#detail-title').textContent=label;
    $('#detail-copy').textContent={
      front:'Tangga utama mengarah ke serambi yang menghubungkan delapan ruang pamer.',
      side:'Perhatikan kemiringan atap, tiang penyangga dan jendela kayu di sisi rumah.',
      back:'Dari tepi sungai terlihat dua lanting, halaman belakang dan dinding panjang rumah.'
    }[key];
    $('#detail-source').hidden=true;
    $('#detail-actions').replaceChildren();
  }
  moveCamera(position, target, immediate);
}
for (const button of viewButtons) {
  button.addEventListener('click', () => {
    if (walking) endWalk();
    stopTour();
    showView(button.dataset.view);
  });
}
showView('front', true);

function stopTour() {
  tour = null;
  actions.tour.textContent = 'Tur 8 ruang';
  actions.tour.classList.remove('active');
}

const keyHeld = new Set();
const euler = new THREE.Euler(0, 0, 0, 'YXZ');
const walkDirection = new THREE.Vector3();
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const collision = new THREE.Raycaster();
let footing = 0;
let pointerStart;
const pointer = new THREE.Vector2();
const picker = new THREE.Raycaster();

function startWalk() {
  stopTour();
  cameraMove = null;
  walking = true;
  baseFov = 55;
  updateFraming();
  footing = 0;
  orbit.enabled = false;
  camera.position.set(-7.8, 1.68, 20);
  camera.lookAt(-7.8, 2.8, 5);
  euler.setFromQuaternion(camera.quaternion);
  $('#mode').textContent = 'Mode jalan';
  $('#walk-hint').hidden = $('#reticle').hidden = false;
  $('#view-label').textContent = 'Eksplorasi orang pertama';
  actions.walk.textContent = 'Keluar mode jalan';
  actions.walk.classList.add('active');
  selectView(null);
}

function endWalk() {
  walking = false;
  orbit.enabled = true;
  keyHeld.clear();
  $('#reticle').hidden = $('#walk-hint').hidden = true;
  $('#mode').textContent = 'Model 3D aktif';
  actions.walk.textContent = 'Mulai jalan';
  actions.walk.classList.remove('active');
  const direction = camera.getWorldDirection(forward);
  orbit.target.copy(camera.position).addScaledVector(direction, 5);
  orbit.update();
}

document.addEventListener('keydown', event => {
  if (!walking || $('#info').open) return;
  if (event.code === 'KeyE' && !event.repeat) {
    event.preventDefault();
    const door = [...roomStates.values()].find(room =>
      Math.abs(camera.position.y - (floor + 1.68)) < 0.65 &&
      Math.hypot(camera.position.x - room.door, camera.position.z - roomWallZ) < 2.5);
    if (door) {
      toggleDoor(door);
      inspect('door-' + door.id, false);
    } else notify('Dekati pintu ruang untuk menggunakan E.');
    return;
  }
  if (event.code === 'Escape') {
    event.preventDefault();
    endWalk();
    showView('front');
    return;
  }
  if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(event.code)) {
    event.preventDefault();
    keyHeld.add(event.code);
  }
});
document.addEventListener('keyup', event => keyHeld.delete(event.code));
window.addEventListener('blur', () => keyHeld.clear());

function walk(delta) {
  if (!keyHeld.size || $('#info').open) return;
  walkDirection.set(0, 0, 0);
  forward.set(-Math.sin(euler.y), 0, -Math.cos(euler.y));
  right.set(Math.cos(euler.y), 0, -Math.sin(euler.y));
  if (keyHeld.has('KeyW') || keyHeld.has('ArrowUp')) walkDirection.add(forward);
  if (keyHeld.has('KeyS') || keyHeld.has('ArrowDown')) walkDirection.sub(forward);
  if (keyHeld.has('KeyD') || keyHeld.has('ArrowRight')) walkDirection.add(right);
  if (keyHeld.has('KeyA') || keyHeld.has('ArrowLeft')) walkDirection.sub(right);
  if (!walkDirection.lengthSq()) return;
  walkDirection.normalize();
  const step = 6 * delta;
  const onBank = camera.position.z < -34.4;
  const inPavilion=footing===.48;
  if (footing > 2.5 || footing===0 || onBank || inPavilion) {
    collision.set(camera.position, walkDirection);
    collision.far = step + 0.45;
    if (collision.intersectObjects((footing===0 || onBank || inPavilion) ? obstacles.filter(o=>o.userData.outdoor) : obstacles,false).length) return;
  }
  camera.position.addScaledVector(walkDirection, step);
  const x = camera.position.x = THREE.MathUtils.clamp(camera.position.x, -47, 51);
  const lateral = Math.min(Math.abs(x + 14.57),Math.abs(x - 12.43));
  if (camera.position.z < -41.58 && lateral > (camera.position.z < -42.71 ? 1.34 : .61)) {
    camera.position.addScaledVector(walkDirection,-step);
    return;
  }
  const z = camera.position.z = THREE.MathUtils.clamp(camera.position.z, -47.45, 45);
  const onStair = x > -9.23 && x < -6.45 && z >= 6.7 && z < 12.15;
  const onDeck = x > -33.95 && x < 34.2 && z > -15.9 && z <= 6.95;
  if (onStair) footing = THREE.MathUtils.clamp((12.35 - z) / 5.4 * 4.329, 0, 4.329);
  else if (onDeck && footing > 2.1) footing = floor;
  else if (pavilionFloor && x>38.6 && x<51 && z>-5.8 && z<4.8) {
    collision.set(new THREE.Vector3(x,1.5,z),new THREE.Vector3(0,-1,0));
    collision.far=1.35;
    footing=collision.intersectObject(pavilionFloor,false).length ? .48 : 0;
  }
  else if (z < -42.5) footing = .20;
  else if (z < -42.2) footing = .35;
  else if (z < -35.68 && lateral < .72) footing = z<-36.48 ? .50 : z<-36.06 ? .33 : .16;
  else footing = 0;
  camera.position.y = THREE.MathUtils.damp(camera.position.y, footing + 1.68, 18, delta);
  if (footing===floor && z < roomWallZ-.43 && z > -14.25) {
    const current=rooms.find(r=>x>r.left && x<r.right);
    if(current && (selectedRoom!==current.id || !visited.has(current.id)))inspect(current.id,false);
  }
}

canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  pointerStart = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY };
  if (walking) canvas.setPointerCapture(event.pointerId);
  if (tour || cameraMove) {
    stopTour();
    cameraMove = null;
  }
});
canvas.addEventListener('pointermove', event => {
  if (!walking || !pointerStart || !event.buttons) return;
  euler.y -= (event.clientX - pointerStart.lastX) * 0.006;
  euler.x = THREE.MathUtils.clamp(euler.x - (event.clientY - pointerStart.lastY) * 0.006, -1.35, 1.35);
  camera.quaternion.setFromEuler(euler);
  pointerStart.lastX = event.clientX;
  pointerStart.lastY = event.clientY;
});
canvas.addEventListener('pointercancel', () => { pointerStart = null; });
canvas.addEventListener('pointerup', event => {
  if (!pointerStart) return;
  const distance = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
  pointerStart = null;
  if (distance > 5) return;
  const rect = canvas.getBoundingClientRect();
  if (walking) pointer.set(0, 0);
  else pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
  picker.setFromCamera(pointer, camera);
  const enabled = clickable.filter(mesh => {
    for (let parent = mesh; parent; parent = parent.parent) if (!parent.visible) return false;
    return true;
  });
  const nearest = picker.intersectObjects(enabled, false)[0];
  if (nearest) {
    const key = nearest.object.userData.section;
    if (key.startsWith('door-') && (!walking || nearest.distance < 3.5)) {
      toggleDoor(roomStates.get(key.slice(5)));
    }
    inspect(key, false);
  }
});

function toggleLighting() {
  dark = !dark;
  sun.shadow.needsUpdate = true;
  scene.background.set(dark ? '#253b4a' : '#b8d1cc');
  scene.fog.color.copy(scene.background);
  sky.color.set(dark ? '#82a1c8' : '#eff4ff');
  sky.intensity = dark ? 0.49 : 1.42;
  sun.color.set(dark ? '#ffba83' : '#fff0cf');
  sun.intensity = dark ? 0.52 : 2.85;
  sun.position.set(dark ? -50 : -32, dark ? 15 : 47, 30);
  for (const room of roomStates.values()) room.light.intensity = dark ? 99 : 80;
  actions.light.textContent = dark ? '☾ Senja' : '☀ Siang';
}

function zoom(factor) {
  if (walking) return;
  stopTour();
  cameraMove = null;
  const offset = camera.position.clone().sub(orbit.target);
  offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, orbit.minDistance, orbit.maxDistance));
  camera.position.copy(orbit.target).add(offset);
  orbit.update();
}

const handlers = {
  light: toggleLighting,
  windows() {
    openWindows = !openWindows;
    actions.windows.textContent = openWindows ? 'Tutup jendela' : 'Buka jendela';
    actions.windows.classList.toggle('active', openWindows);
    if (openWindows && !walking) inspect('window', true);
  },
  roof() {
    openRoof = !openRoof;
    sun.shadow.needsUpdate = true;
    roofs.forEach(item => { item.visible = !openRoof; });
    for(const room of roomStates.values()) room.light.shadow.needsUpdate=true;
    actions.roof.textContent = openRoof ? 'Pasang atap' : 'Buka atap';
    actions.roof.classList.toggle('active', openRoof);
    stopTour();
    if (openRoof && !walking) moveCamera([0, 64, 13], [0, 3.5, -7]);
  },
  tour() {
    if (tour) { stopTour(); return; }
    if (walking) endWalk();
    tour = { index: 0, time: performance.now() + 6500 };
    actions.tour.textContent = 'Hentikan tur';
    actions.tour.classList.add('active');
    visitGallery(rooms[0]);
  },
  walk() { if (walking) { endWalk(); showView('front'); } else startWalk(); },
  zoomin: () => zoom(0.79),
  zoomout: () => zoom(1.25),
  reset() {
    stopTour();
    if (walking) endWalk();
    showView('front');
  },
};
for (const [name, button] of Object.entries(actions)) {
  button.disabled = true;
  button.addEventListener('click', handlers[name]);
}
$('#exposure').addEventListener('input', event => { renderer.toneMappingExposure = Number(event.target.value); });

const dialog = $('#info');
function showDialog(markup) {
  keyHeld.clear();
  $('#info-body').innerHTML = markup;
  dialog.showModal();
}
$('#help').addEventListener('click', () => showDialog(`
  <h2>Panduan eksplorasi</h2>
  <p>Geser model untuk mengorbit. Gulir untuk memperbesar atau perkecil dengan tombol di bawah.</p>
  <p>Pilih ruang bernomor atau tekan Tur 8 ruang. Setiap kunjungan ditandai sekali. Klik koleksi untuk membuka keterangan atau mendengarkan gong.</p>
  <p>Pilih Mulai jalan. Gunakan WASD atau panah, geser dengan mouse untuk melihat, dan arahkan tanda + ke objek lalu klik. Tekan E di dekat pintu dan Esc untuk kembali.</p>
  <p>Pilih ruang untuk membuka daftar koleksi dan mengendalikan pintu serta lampunya.</p>
`));
$('#sources').addEventListener('click', () => showDialog(`
  <h2>Sumber penelitian</h2>
  <ul>
    <li><a target="_blank" rel="noopener" href="${interiorReference}">Widjaja &amp; Wardani · Perabot dan pembagian ruang</a></li>
    <li><a target="_blank" rel="noopener" href="${objectNotes.gongRack[3]}">VisitKalteng · Garantung dan alat musik tradisional</a></li>
    <li><a target="_blank" rel="noopener" href="${objectNotes.jar[3]}">Museum Balanga · Guci balanga sebagai benda budaya</a></li>
    <li><a target="_blank" rel="noopener" href="${journal}">Hamidah & Garib · Studi Arsitektur Rumah Betang Kalimantan Tengah</a></li>
    <li><a target="_blank" rel="noopener" href="${windowsReference}">Widjaja & Wardani · Elemen transisi dan foto jendela Toyoi</a></li>
    <li><a target="_blank" rel="noopener" href="${conservation}">BPCB Kalimantan Timur · Ukuran dan foto detail jendela</a></li>
    <li><a target="_blank" rel="noopener" href="${photo}">Foto Betang Toyoi · TunggulGalam, CC BY-SA 4.0</a></li>
    <li><a target="_blank" rel="noopener" href="${buntoi}">Foto pembanding Huma Gantung Buntoi · Kalteng Pos</a></li>
  </ul>
  <p>Elemen halaman mengacu pada halaman 31–32 jurnal Hamidah dan Garib. Museum menyandingkan bangunan yang masih ada saat observasi dengan ilustrasi unsur lama yang telah hilang.</p>
  <p>Model menyatukan aset Blender kelompok. Pembagian delapan ruang, maket dan peraga adalah interpretasi museum virtual. Rujukan Betang Toyoi dipakai untuk detail bangunan serta perabot.</p>
`));

new ResizeObserver(() => {
  const { clientWidth: width, clientHeight: height } = view;
  if (!width || !height) return;
  camera.aspect = width / height;
  updateFraming();
  renderer.setSize(width, height, false);
}).observe(view);

let last = performance.now();
function visitGallery(room) {
  tour.advancing=true;
  inspect(room.id,false);
  selectView('inside');
  $('#view-label').textContent=room.number+' · '+room.title;
  moveCamera(room.camera,room.target,true);
  tour.advancing=false;
}
function swing(object,target,speed,dt) {
  const angle=object.rotation.y;
  if(angle===target) return false;
  object.rotation.y=Math.abs(angle-target)<.002 ? target : THREE.MathUtils.damp(angle,target,speed,dt);
  sun.shadow.needsUpdate = true;
  return true;
}
renderer.setAnimationLoop(now => {
  const delta = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (tour && now >= tour.time) {
    if (++tour.index >= rooms.length) stopTour();
    else {
      visitGallery(rooms[tour.index]);
      tour.time = now + 6500;
    }
  }
  if (cameraMove) {
    const t = THREE.MathUtils.clamp((now - cameraMove.start) / 950, 0, 1);
    const eased = t * t * (3 - 2 * t);
    camera.position.lerpVectors(cameraMove.position, cameraMove.endPosition, eased);
    orbit.target.lerpVectors(cameraMove.target, cameraMove.endTarget, eased);
    if (t === 1) cameraMove = null;
  }
  if (walking) walk(delta);
  else orbit.update();
  for (const hinge of hinges) swing(hinge,openWindows ? -1.62 : 0,7.5,delta);
  for (const room of roomStates.values()) {
    const target = room.open ? Math.PI * .55 : 0;
    if (swing(room.pivot,target,10,delta) && room.pivot.rotation.y === target) room.light.shadow.needsUpdate = true;
  }
  if (water?.material.bumpMap) water.material.bumpMap.offset.x = (now * 0.000057) % 1;
  renderer.render(scene, camera);
});

assemble().then(() => {
  for (const button of Object.values(actions)) button.disabled = false;
}).catch(error => {
  console.error(error);
  loading.hidden = false;
  loading.textContent = 'Model gagal dimuat. Buka Game-Jejak-Betang.html di Chrome atau Edge versi terbaru.';
  $('#mode').textContent = 'Gagal memuat aset';
});

