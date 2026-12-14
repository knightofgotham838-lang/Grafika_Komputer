import * as THREE from 'three';
import { fitLamp, sealHouse, porchWindow } from './details.js';

export const floor = 4.329;
export const roomWallZ = -2.58;
export const doorWidth = 1.7;
const doorHeight = 2.38;
// The eight bays are a curatorial layout inside the existing longhouse.
const edges = [-33, -24.75, -16.5, -10.2, -1, 7, 16.5, 24.5, 33];
export const rooms = [
  ['bilik','Bilik Tidur','#934538',['bed','cot','cloth','wardrobe','bedMat']],
  ['weave','Seni Tenun','#914059',['loom','textiles','yarn','chest']],
  ['rattan','Anyaman','#976836',['basket','hanging','mats','weaving']],
  ['parung','Balai Parung','#9b573d',['mat','bench','tea','cushions','seatSet']],
  ['craft','Arsitektur','#3e6757',['miniature','jihi','hejan','truss']],
  ['music','Ruang Musik','#30635e',['gongRack','gongSingle','gongBox','gongTable','musicMat','stools']],
  ['pottery','Gerabah','#9e5034',['jar','vessels','bowls','profiles']],
  ['kitchen','Dapur','#825e2d',['prepTable','shelf','hearth','dishes','pantry']],
].map(([id,title,accent,objects], i) => {
  const left=edges[i], right=edges[i+1], x=(left+right)/2;
  return {id,title,accent,objects,left,right,x,number:String(i+1).padStart(2,'0'),
    door:x-(id==='bilik'||id==='parung'?1.04:0),
    camera:[x,6.6,['music','craft'].includes(id)?-3.54:-3.88],target:[x,id==='music'?5.82:5.53,-10.63]};
});

// Existing models and their inspection targets share the same translation.
const offsets = {
  miniature:[0,-.77], hejan:[-.22,.35], jihi:[.31,0],
  bed:[-2.52,-.82], cloth:[-2.52,-.82], cot:[-8.52,2.83],
  wardrobe:[-1.27,.6], bedMat:[-3.83,2.03], chest:[-.9,1.7],
  basket:[5.45,.36], hanging:[-1.51,0], seatSet:[4.25,0],
  mat:[1.15,0], cushions:[1.15,0], bench:[1.95,0], tea:[1.89,0],
  gongSingle:[1.79,0], gongTable:[1.79,0], gongBox:[-2.24,0],
  musicMat:[-.5,1.8], stools:[-1.24,1.1],
  jar:[-8.9,.22], prepTable:[3.77,0], dishes:[3.77,0],
  shelf:[1.85,0], hearth:[3.69,0], pantry:[.65,0]
};
const architectureStudy='https://journal.unilak.ac.id/index.php/arsitektur/article/view/795';


const study = 'https://dimensiinterior.petra.ac.id/index.php/int/article/download/21469/19581#page=7';
const musicStudy = 'https://visit.kalteng.go.id/alat-musik-tradisional-suku-dayak-kalimantan-tengah/';
const museum = 'https://museum.kemenbud.go.id/museum/profile/museum%2Bbalanga';
export const objectNotes = {
  loom:['Bingkai tenun','Benang yang direntangkan memanjang disebut lungsin. Benang pakan disisipkan melintang di sela lungsin untuk membentuk lembaran kain. Bingkai ini adalah alat peraga.',[-22.65,5.64,-11.96],null],
  textiles:['Koleksi kain','Bandingkan susunan garis dan belah ketupat pada tiga panel kain. Pola dekoratif ini dibuat untuk pameran dan tidak diberi makna adat tertentu.',[-19.25,6.04,-13.83],null],
  yarn:['Gulungan benang','Warna benang yang disandingkan menghasilkan jalur warna pada kain. Coba cari warna yang sama pada panel di belakangnya.',[-18.22,5.26,-9.42],null],
  mats:['Tikar gulung','Tikar bisa digulung setelah digunakan. Tepi gulungan memperlihatkan cara lembaran lebar dapat disimpan di ruang sempit.',[-15.44,5.38,-12.54],study],
  weaving:['Contoh jalinan','Perhatikan bilah terang dan gelap yang bergantian melintas di atas dan di bawah satu sama lain. Peragaan ini memperbesar struktur dasar anyaman.',[-13.34,5.8,-11.54],null],
  miniature:['Maket Rumah Betang','Amati hubungan antara tangga, serambi memanjang, deretan ruang dan kolong. Maket ini menyederhanakan bentuk rumah yang sedang kamu kunjungi.',[3,5.87,-10.52],architectureStudy],
  jihi:['Tiang jihi','Tiang menyangga lantai di atas tanah dan menyisakan ruang di bawah rumah. Pada maket, cari baris tiang yang memanjang sejajar dengan serambi.',[.23,5.67,-8.42],architectureStudy],
  hejan:['Miniatur hejan','Tangga menghubungkan halaman dan lantai panggung. Coba bandingkan ketinggian anak tangga pada peraga ini dengan tangga utama di luar.',[5.76,5.45,-8.84],study],
  truss:['Rangka atap','Dua batang miring bertemu pada puncak atap. Balok horizontal di bawahnya memperlihatkan bentuk segitiga rangka pada potongan melintang ini.',[3,7.15,-13.72],null],
  vessels:['Ragam tempayan','Bandingkan bagian bahu, leher dan bibir ketiga wadah. Leher yang sempit menghasilkan bukaan lebih kecil daripada diameter badan wadah.',[17.97,5.53,-11.69],null],
  bowls:['Mangkuk terbuka','Mulut mangkuk lebih lebar daripada bagian dasarnya. Bandingkan dengan guci di tengah ruang untuk melihat pengaruh bentuk terhadap akses ke dalam wadah.',[23.02,5.25,-10.37],null],
  profiles:['Tahap pembentukan','Tiga bentuk peraga menunjukkan perubahan dari gumpalan tanah liat menjadi cekungan, lalu wadah berdinding tinggi. Ini ilustrasi proses pembentukan sebelum pembakaran.',[20.49,5.51,-12.89],null],


  cloth: ['Selimut tenun', 'Selimut tenun termasuk perlengkapan bilik yang dicatat pada Betang Toyoi. Warna merah bata dan pola geometri di sini merupakan desain visual simulasi.', [-25, 5.03, -10.96], study],
  basket: ['Bakul anyaman', 'Bakul melengkapi sudut pamer kerajinan. Anyaman rotan juga didokumentasikan sebagai bahan tikar dan pengikat beberapa elemen bangunan Betang.', [-20.55, 4.74, -10.0], study],
  cot: ['Dipan kedua', 'Dipan rendah di sisi bilik menyediakan tempat istirahat tambahan. Selimut hijau dilipat di bagian kaki agar alas tidur tetap lapang.', [-19,4.92,-11.8], null],
  chest: ['Peti kain', 'Peti kayu di ruang tenun menyimpan kain dan selimut cadangan. Tutupnya dilengkapi pengait berwarna kuningan.', [-22,4.85,-11.2], null],
  wardrobe: ['Lemari pakaian', 'Lemari dua pintu menampung pakaian keluarga. Letaknya di sudut bilik agar jalur dari pintu ke tempat tidur tetap terbuka.', [-30,5.48,-12.85], null],
  bedMat: ['Tikar kaki dipan', 'Tikar di sisi tempat tidur memberi alas saat penghuni duduk, melipat kain, atau menyiapkan perlengkapan tidur.', [-25,4.38,-8.45], null],
  seatSet: ['Sudut tamu', 'Meja dan kursi di ujung balai menyediakan tempat berbincang bagi tamu yang lebih nyaman duduk di kursi daripada di tikar.', [-11.95,5.26,-12.25], null],
  tea: ['Meja jamuan', 'Meja rendah di sisi tikar menampung cangkir dan teko. Orang yang duduk bersila dapat menjangkau minuman tanpa berdiri.', [-10,4.97,-9.5], null],
  cushions: ['Bantal duduk', 'Bantal di dua sisi tikar menghadap ke tengah agar tamu dan penghuni dapat duduk saling berhadapan.', [-3.54,4.52,-10.32], null],
  hanging: ['Bakul gantung', 'Tali yang diikat pada balok menyangga bakul anyaman. Pada model ini bakul dipakai untuk menyimpan barang ringan di dekat contoh anyaman.', [-10,6.74,-8.75], null],
  musicMat: ['Tikar pemain', 'Tikar di depan rak menyediakan tempat duduk bagi pemain. Jaraknya dari gong menyisakan ruang untuk mengayunkan pemukul.', [12,4.38,-8.7], null],
  stools: ['Bangku pemain', 'Bangku kayu rendah di tepi tikar bisa digunakan pemain saat bergantian mencoba alat musik.', [15.4,4.67,-7.22], null],
  hearth: ['Tungku dan periuk', 'Periuk bertutup bertumpu pada batu tungku. Alas lebar memisahkan tempat memasak dari papan lantai dapur.', [22.33,5,-11.2], null],
  dishes: ['Peralatan makan', 'Mangkuk, piring dan cangkir diletakkan di atas meja agar makanan dapat dibagi ke beberapa porsi sebelum disajikan.', [25.25,5.45,-10.45], null],
  pantry: ['Tempayan bahan', 'Wadah bertutup di samping ambalan digunakan untuk menyimpan bahan makanan kering. Ukuran berbeda membantu memisahkan isinya.', [30.72,4.96,-8.32], null],
  bed: ['Tempat tidur utama', 'Kajian Betang Toyoi mencatat kasur kapas, bantal, dan selimut sebagai perlengkapan bilik.', [-25, 4.75, -11.1], study],
  mat: ['Tikar amak', 'Tikar anyaman menjadi alas duduk di balai parung. Area tengah pada simulasi tetap lapang untuk memperlihatkan fungsi ruang bersama.', [-5.5, 4.38, -9.6], study],
  bench: ['Bangku panjang', 'Dalam dokumentasi Betang Toyoi, bangku ditata merapat pada dinding di balai parung agar area tengah tetap terbuka.', [-5.5, 4.9, -12.7], study],
  gongRack: ['Gong gantung', 'Garantung merupakan gong yang digunakan masyarakat Dayak di Kalimantan Tengah. Tiga gong pada rak ini berasal dari aset kelompok.', [12.1, 5.85, -12.4], musicStudy, 0.82],
  gongSingle: ['Gong tunggal', 'Tonjolan di tengah menjadi titik pukul pada model gong. Tekan Bunyikan gong untuk mendengar simulasi bunyinya.', [7.0, 5.4, -9.7], musicStudy, 0.67],
  gongBox: ['Gong dalam kotak', 'Gong kecil dipamerkan dengan pencon menghadap ke atas. Susunan kotak mengikuti desain aset kelompok untuk ruang musik.', [16.7, 4.75, -9.5], musicStudy, 1.22],
  gongTable: ['Meja peraga gong', 'Meja menyangga gong tunggal. Kaki mengarah ke lantai dan permukaan meja berada tepat di bawah badan gong.', [7.0, 4.85, -9.7], null],
  prepTable: ['Meja persiapan', 'Meja kerja dapur dipakai untuk menata dan menyiapkan bahan. Studi Betang Toyoi juga mencatat meja saji dan ambalan pada dapur.', [25.25, 5.1, -10.5], study],
  shelf: ['Ambalan dapur', 'Ambalan kayu digunakan untuk menyimpan perlengkapan atau bahan memasak agar mudah diambil.', [28.0, 5.65, -12.55], study],
  jar: ['Guci balanga', 'Guci balanga ditampilkan sebagai benda budaya Dayak. Museum Balanga mengambil namanya dari jenis koleksi unggulan ini. Bentuk dan warna guci ini merupakan interpretasi visual untuk ruang pamer.', [29.4, 5.62, -10.5], museum],
};
for (const [id,[dx,dz]] of Object.entries(offsets)) {
  objectNotes[id][2][0]+=dx;
  objectNotes[id][2][2]+=dz;
}
export const roomNotes = {
  bilik:'Bilik menjadi tempat beristirahat keluarga. Perhatikan penempatan dipan, lemari dan tikar yang memisahkan area tidur dari jalur masuk.',
  weave:'Ikuti perjalanan benang menjadi kain. Bandingkan warna pada gulungan, susunan benang di bingkai, dan pola kain yang sudah selesai.',
  rattan:'Dari lembaran datar hingga bakul, cara menyusun bilah menentukan bentuk benda. Lihat contoh jalinan dari dekat.',
  parung:'Balai menjadi tempat berkumpul. Tikar dan bantal membentuk area duduk bersama, sedangkan bangku dan meja berada di tepi ruang.',
  craft:'Mulai dari maket, lalu lihat tiga bagian rumah dari dekat. Temukan hubungan antara tiang, tangga dan rangka atap.',
  music:'Pilih salah satu dari tiga jenis gong lalu tekan Bunyikan gong. Bandingkan bunyi sintetisnya dan amati letak pencon, tonjolan yang dipukul.',
  pottery:'Perhatikan perbedaan mulut, leher, dan badan wadah. Guci balanga menjadi pusat pameran bersama contoh gerabah dan peraga pembentukan tanah liat.',
  kitchen:'Telusuri kegiatan menyiapkan makanan dari tempat penyimpanan, meja persiapan dan tungku hingga peralatan makan.',
};


const colors = {
  Uma_Daro_Zinc_Roof: ['#41494b', 0.7, 0.26],
  Uma_Daro_Timber_Floor: ['#9d7251', 0.83, 0],
  Uma_Daro_Timber_Post: ['#6c4834', 0.81, 0],
  Uma_Daro_Timber_Furniture: ['#916445', 0.79, 0],
  Uma_Daro_Rattan_Weave: ['#b49868', 0.83, 0],
  Uma_Daro_Timber_Railing: ['#744b33', 0.8, 0],
  Wood_Shingle_Roof: ['#554535', 0.88, 0],
  'Uma_Daro_Timber_Wall.Yellow': ['#bd8b4c', 0.76, 0],
  Uma_Daro_Timber_Wall: ['#88634b', 0.84, 0],
  Uma_Daro_Timber_Beam: ['#59402e', 0.83, 0],
  Teal_Painted_Wood: ['#41695f', 0.75, 0],
  Uma_Daro_Banana_Leaf: ['#567742', 0.81, 0],
  'Uma_Daro_Banana_Leaf.001': ['#6f883e', 0.81, 0],
  Uma_Daro_Gutter_Zinc: ['#626865', 0.74, 0.21],
  Uma_Daro_Gutter_Interior: ['#454d4b', 0.76, 0.18],
  Atap_Sirap: ['#524536', 0.84, 0],
  Vas_Marmer: ['#bdb6a2', 0.65, 0],
  'Vas_Marmer.001': ['#bdb6a2', 0.65, 0],
  'Vas_Marmer.002': ['#bdb6a2', 0.65, 0],
};

export function applyPalette(material) {
  const style = colors[material.name];
  if (!style) return;
  material.color.set(style[0]);
  material.roughness = style[1];
  material.metalness = style[2];
}

export function place(root, x, y, z, scale, rotation = 0, flip = false) {
  root.scale.setScalar(scale);
  root.rotation.set(0, rotation, flip ? Math.PI : 0, 'YXZ');
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(root);
  const center = bounds.getCenter(new THREE.Vector3());
  root.position.set(x - center.x, y - bounds.min.y, z - center.z);
}

export function buildInterior(props, register, house) {
  const root = new THREE.Group();
  root.name = 'Interior_Betang';
  const solid = [];
  const upperPanels = [];
  const roomStates = new Map();
  const standard = (name, color, roughness = 0.77) => new THREE.MeshStandardMaterial({ name, color, roughness });
  const wood = standard('Kayu_dinding_madu', '#825239');
  const dark = standard('Kayu_kusen_ulin', '#573225');
  const timber = standard('Kayu_balok', '#714835');
  const bearing = standard('Kayu_tumpuan', '#68432c');
  const boards = ['#986744', '#9f704d', '#925e43', '#9a6849'].map((color, i) => standard('Kayu_lantai_' + i, color));
  const brass = new THREE.MeshStandardMaterial({ color: '#c5974c', metalness: 0.52, roughness: 0.36 });
  const cream = standard('Kapas', '#dfc7a0');
  const rust = standard('Tenun', '#a34038');
  const straw = standard('Rotan', '#caa36c');
  const clay = standard('Balanga', '#7f4634', 0.47);
  const teal = standard('Tenun_hijau', '#345e55');

  function box(parent, name, x, y, z, w, h, d, material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  const ink = standard('Cat_hijau_museum','#193e36');
  const ochre = standard('Tanah_liat','#c1764a');
  const indigo = standard('Indigo','#304c65');
  function artwork(g,name,x,y,z,w,h,paint,fallback,unlit=false) {
    const sheet=globalThis.document?.createElement('canvas');
    let surface=fallback;
    if (sheet?.getContext('2d')?.fillText) {
      sheet.width=768; sheet.height=Math.round(768*h/w);
      paint(sheet.getContext('2d'),sheet.width,sheet.height);
      const map=new THREE.CanvasTexture(sheet);
      map.colorSpace=THREE.SRGBColorSpace;
      map.anisotropy=4;
      surface=unlit?new THREE.MeshBasicMaterial({map}):new THREE.MeshStandardMaterial({map,roughness:.92});
    }
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,h),surface);
    panel.position.set(x,y,z);
    panel.name=name;
    g.add(panel);
    return panel;
  }
  function plaque(g,x,y,z,w,h,title,number,accent='#805a35') {
    box(g,'Bingkai_plakat',x,y,z,w+.055,h+.055,.069,brass);
    return artwork(g,'Plakat_'+title,x,y,z+.037,w,h,(ctx,a,b)=>{
      ctx.fillStyle='#17362f';ctx.fillRect(0,0,a,b);
      ctx.fillStyle=accent;ctx.fillRect(0,0,a*.19,b);
      ctx.fillStyle='#fff1ca';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold '+Math.round(b*.46)+'px Georgia';
      ctx.fillText(number,a*.095,b*.51,a*.16);
      ctx.fillStyle='#fff7e0';ctx.font='bold '+Math.round(b*.39)+'px Georgia';
      ctx.fillText(title,a*.59,b*.51,a*.735);
    },ink,true);
  }
  function display(g,x,z,w,d,h,title,no) {
    slab(g,x,h/2+.018,z,w-.07,h-.034,d-.07,ink);
    slab(g,x,h-.028,z,w,.056,d,straw);
    slab(g,x,.084,z,w,.097,d,dark);
    plaque(g,x,floor+h*.57,z+d/2,Math.min(w*.81,1.62),.26,title,no);
  }
  function fabric(g,x,y,z,w,h,colors,style) {
    box(g,'Kain',x,y,z,w,h,.032,rust);
    artwork(g,'Pola_kain',x,y,z+.018,w,h,(ctx,a,b)=>{
      const [base,c1,c2]=colors;
      ctx.fillStyle=base;ctx.fillRect(0,0,a,b);
      for(const k of [0,.043,.11,.864,.93,.976]) {
        ctx.fillStyle=k===0||k>.95?c1:c2;ctx.fillRect(k*a,0,.024*a,b);
      }
      function diamond(cx,cy,r,color) {
        ctx.fillStyle=color;ctx.beginPath();
        ctx.moveTo(cx,cy-r);ctx.lineTo(cx+r,cy);ctx.lineTo(cx,cy+r);
        ctx.lineTo(cx-r,cy);ctx.closePath();ctx.fill();
      }
      const n=style===1?5:4;
      for(let i=0;i<n;i++){
        const cy=(i+.5)*b/n;
        for(const [r,c] of [[.236,c1],[.192,base],[.148,c2],[.085,base],[.044,c1]])diamond(a*.5,cy,r*a,c);
        for(const j of [.22,.78])diamond(a*j,cy,a*.06,c2);
        for(const j of [.16,.84])diamond(a*j,cy+b/n*.5,a*.079,c1);
      }
      ctx.fillStyle='rgba(255,238,209,.14)';
      for(let i=0;i<b;i+=7)ctx.fillRect(0,i,a,2);
    },rust);
  }
  function strut(g,a,b,t,m=wood) {
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);
    const c=A.clone().lerp(B,.5);
    const bar=slab(g,c.x,c.y,c.z,t,A.distanceTo(B),t,m);
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());
    return bar;
  }


  function moveExhibit(item,id) {
    const [dx,dz]=offsets[id]||[0,0];
    item.position.x+=dx;
    item.position.z+=dz;
    if(id==='jar')item.position.y+=.512;
    if(id==='truss')item.position.y+=.26;
    register(item,id==='jarBase'?'jar':id);
  }
  function prop(id, build) {
    const item = new THREE.Group();
    item.name = id;
    build(item);
    root.add(item);
    moveExhibit(item,id);
  }

  function wall(a, b, height, base, section) {
    const panel = box(root, 'Panel_dinding', (a + b) / 2, base + height / 2, roomWallZ,
      b - a, height, 0.38, wood);
    panel.userData.section = section;
    solid.push(panel);
    register(panel, section);
    if (base > floor + 0.01) return;
    for (let x = a + 0.72; x < b - 0.25; x += 0.83) {
      box(root, 'Sambungan_papan', x, base + height / 2, roomWallZ + 0.195, 0.022, height, 0.012, dark);
    }
  }

  sealHouse(root,solid,upperPanels,register);
  // One ceiling across the entire span. Individual overlapping sheets caused
  // coplanar seams. Each transverse beam now rests on two projecting wall plates.
  upperPanels.push(box(root,'Papan_atas_plafon_utuh',-.16,8.68,-8.35,65.60,.15,11.38,wood));
  function ceilingFrame(room) {
    const {left,right,id}=room;
    // Inner faces of the side liners and the 34 cm partitions.
    const west=left===-33 ? -32.886 : left+.17;
    const east=right===33 ? 32.566 : right-.17;
    const mid=(west+east)/2;
    const span=east-west;
    const beam=(name,x,y,z,w,h,d,mat)=>{
      const part=box(root,name+'_'+id,x,y,z,w,h,d,mat);
      // The timber is already fitted to the ceiling. Thin contact shadows
      // on the same receiver otherwise flicker at low resolution.
      part.castShadow=false;
      upperPanels.push(part);
      return part;
    };
    for(const [x,inward,side] of [[west,1,'kiri'],[east,-1,'kanan']]){
      // Plate and small stepped corbels have exposed faces, never flush with the wall.
      beam('Tumpuan_'+side,x+inward*.082,8.245,-8.36,.18,.17,11.35,bearing);
      beam('Lis_tumpuan_'+side,x+inward*.055,8.125,-8.36,.125,.07,11.35,timber);
      for(const [index,z] of [-5.10,-8.75,-12.42].entries()){
        beam('Kepala_'+side+index,x+inward*.148,8.264,z,.31,.144,.394,timber);
        beam('Siku_'+side+index,x+inward*.107,8.123,z,.222,.144,.328,bearing);
      }
    }
    beam('Balok_gantungan',mid,8.472,-8.75,span+.038,.284,.28,timber);
    for(const [index,z] of [-5.10,-12.42].entries()){
      beam('Papan_atas_balok_'+index,mid,8.472,z,span+.038,.284,.28,timber);
    }
  }
  for (const room of rooms) {
    const { id, x, left, right, door } = room;
    const openingLeft = door - doorWidth / 2;
    const openingRight = door + doorWidth / 2;
    wall(left, openingLeft, 3.68, floor, id);
    if (id === 'parung' || id === 'bilik') {
      const mid = door + 3.4;
      wall(openingRight, mid-1.26, 3.68, floor, id);
      wall(mid+1.26, right, 3.68, floor, id);
      wall(mid-1.26, mid+1.26, .89, floor, id);
      wall(mid-1.26, mid+1.26, 1.24, floor+2.44, id);
      const frame = new THREE.Group();
      porchWindow(frame,mid,floor,roomWallZ);
      const stop=box(root,'Batas_bukaan',mid,floor+1.665,roomWallZ,2.52,1.55,.09,dark);
      stop.visible=false;
      solid.push(stop);
      root.add(frame);
      register(frame,'glazing');
    } else wall(openingRight, right, 3.68, floor, id);
    wall(openingLeft, openingRight, 3.68 - doorHeight, floor + doorHeight, id);
    const upper = box(root, 'Papan_atas_' + id, (left + right) / 2, floor+3.68+2.75, roomWallZ - 0.1,
      right - left, 5.5, 0.38, wood);
    upperPanels.push(upper);
    ceilingFrame(room);
    if (left===-33 || right===33) {
      const side=left===-33 ? -33.4 : 33.06;
      const join=box(root,'Sambungan_sudut',side,8.5,-3.05,1.02,8.44,1.33,wood);
      solid.push(join);
      register(join,id);
    }
    register(upper, id);
    if (room !== rooms[0]) {
      // The former upper and lower wall meshes overlapped by 24 mm.
      // A single face from floor to ceiling keeps the wall stable under zoom.
      const dividerHeight=8.647-floor;
      const divider = box(root, 'Partisi_' + id, left, floor+dividerHeight*.5, -8.46, .34, dividerHeight, 11.71, wood);
      solid.push(divider);
      register(divider, id);
    }
    for (let i = 0; i < 15; i++) {
      box(root, 'Papan_lantai_' + id, (left + right) / 2, floor + 0.012, -13.68 + i * 0.74,
        right - left - 0.04, 0.026, 0.72, boards[i % boards.length]).castShadow = false;
    }

    box(root,'Lis_plafon_'+id,(left+right)/2,8.015,roomWallZ+.18,right-left,.13,.14,dark);
    box(root,'Lis_ambang_'+id,(left+right)/2,8.016,roomWallZ-.276,right-left,.158,.132,dark);
    const accent = standard('Kayu_pintu_' + id, room.accent);
    const pivot = new THREE.Group();
    pivot.name = 'Engsel_pintu_' + id;
    pivot.position.set(openingLeft + 0.07, floor, roomWallZ + 0.015);
    root.add(pivot);
    const leaf = box(pivot, 'Daun_pintu_' + id, 0.78, 1.16, 0, 1.53, 2.28, 0.12, accent);
    solid.push(leaf);
    for (const x of [0.39, 0.77, 1.15]) {
      for (const side of [-1, 1]) {
        box(pivot, 'Sambungan_daun_' + id, x, 1.16, side * 0.062, 0.012, 2.22, 0.006, dark);
      }
    }
    for (const side of [-1, 1]) {
      box(root, 'Kusen_pintu_' + id, door + side * 0.845, floor + 1.19, roomWallZ, 0.12, 2.38, 0.49, dark);
      box(pivot, 'Pegangan_pintu_' + id, 1.31, 1.12, side * 0.097, 0.13, 0.052, 0.09, brass);
      for (const y of [0.21, 2.13]) {
        box(pivot, 'Palang_pintu_' + id, 0.78, y, side * 0.067, 1.45, 0.085, 0.033, dark);
      }
    }
    box(root, 'Ambang_pintu_' + id, door, floor + doorHeight, roomWallZ, 1.82, 0.12, 0.47, dark);
    for(const side of [-1,1]){
      box(root,'Stop_kusen_'+id,door+side*.778,floor+1.158,roomWallZ+.106,.071,2.322,.067,dark);
    }
    box(root,'Stop_atas_'+id,door,floor+2.309,roomWallZ+.106,1.58,.088,.069,dark);
    box(root,'Ambang_bawah_'+id,door,floor+.017,roomWallZ,1.71,.049,.455,wood);
    const sign=plaque(root,door,floor+2.86,roomWallZ+.244,2.54,.51,room.title,room.number,room.accent);
    register(sign,id);
    // Signs also face the approach from inside each gallery.
    const sideSign=new THREE.Group();
    plaque(sideSign,0,0,0,2.34,.46,room.title,room.number,room.accent);
    sideSign.position.set(id==="kitchen"?32.515:right-.222,floor+2.55,-6.39);
    sideSign.rotation.y=-Math.PI/2;
    root.add(sideSign);
    register(sideSign,id);
    register(pivot, 'door-' + id);

    const fixture = new THREE.Group();
    fixture.position.set(x, floor + 3.05, -8.75);
    root.add(fixture);
    const glowMaterial = new THREE.MeshStandardMaterial({
      color: '#ffce91', emissive: '#ffae55', emissiveIntensity: 1.35, roughness: 0.55,
    });
    fitLamp(fixture,id,glowMaterial);
    // Hide the complete ceiling assembly together in cutaway view.
    upperPanels.push(...fixture.children);
    const light = new THREE.PointLight('#ffd1a0', 80, 6.05, 1.65);
    // Cache the static floor shadow so the lamp does not illuminate the stilts below.
    light.castShadow = true;
    light.shadow.mapSize.set(256,256);
    light.shadow.radius=1.65;
    light.shadow.camera.near = .12;
    light.shadow.bias = -.001;
    light.shadow.normalBias = .026;
    light.shadow.autoUpdate = false;
    light.shadow.needsUpdate = true;
    light.position.set(0, -.845, 0);
    fixture.add(light);
    register(fixture, 'lamp-' + id);
    fixture.traverse(o=>{if(o.isMesh)o.castShadow=false;});
    roomStates.set(id, { ...room, pivot, leaf, light, glowMaterial, open: false, lit: true });
  }

  // Heights of furnishings are measured from the raised floor.
  function slab(g,x,h,z,w,y,d,m=wood) {
    return box(g,'Papan_kayu',x,floor+h,z,w,y,d,m);
  }
  function turned(g,x,h,z,profile,m) {
    const shape = new THREE.LatheGeometry(profile.map(([r,v])=>new THREE.Vector2(r,v)),24);
    const o = new THREE.Mesh(shape,m);
    o.position.set(x,floor+h,z);
    o.castShadow=o.receiveShadow=true;
    g.add(o);
    return o;
  }
  function pillow(g,x,z,h,depth,m=cream) {
    const o=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),m);
    o.position.set(x,floor+h,z);
    o.scale.set(.37,.147,depth/2);
    o.castShadow=o.receiveShadow=true;
    g.add(o);
  }
  function bedFrame(g,x,z,d){
    slab(g,x,.435,z,3.17,.19,d,dark);
    slab(g,x-1.58,.68,z,.11,1.27,d,wood);
    slab(g,x-1.58,1.32,z,.16,.09,d+.12,dark);
    for(const sign of [-1,1]){
      slab(g,x+1.46,.28,z+sign*(d/2-.1),.16,.53,.16,dark);
      slab(g,x-1.52,.73,z+sign*(d/2-.08),.17,1.41,.17,dark);
    }
  }
  function rug(g,x,z,w,d,trim,base=.033){
    // Interlaced strips share one buffer, including the contrasting border.
    const positions=[],colors=[];
    const nx=Math.round(w*17),nz=Math.round(d*17);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const edge=Math.min(i,j,nx-i-1,nz-j-1);
      const line=edge===1||edge===4||edge===5;
      const pattern=edge===3&&((i+j)%3===0);
      const c=(line?trim:pattern?dark:straw).color.clone().multiplyScalar(
        .83+((i+Math.floor(j/2))%2)*.18+Math.cos(i*7+j)*.04);
      const u=x-w/2+i*w/nx,v=z-d/2+j*d/nz;
      const a=u+w/nx,b=v+d/nz;
      positions.push(u,0,v,u,0,b,a,0,b,u,0,v,a,0,b,a,0,v);
      for(let k=0;k<6;k++) colors.push(c.r,c.g,c.b);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    const mat=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));
    mat.position.y=floor+base+.028;
    mat.receiveShadow=true;
    g.add(mat);
    slab(g,x,base+.012,z,w,.025,d,straw);
  }
  // Move the two original furnishings away from the long bench, preserving world transforms.
  if(house) {
    house.updateMatrixWorld(true);
    prop('seatSet',g=>{
      for (const name of ['Kursi001','Meja']) g.attach(house.getObjectByName(name));
      g.position.x=-4.1;
    });
  }
  prop('runner',g=>rug(g,-19,-.87,4.85,2.20,dark,.006));
  prop('bedMat',g=>rug(g,-25,-8.45,5.6,2.68,rust));
  prop('musicMat',g=>rug(g,12,-8.7,4.85,3.47,teal));
  prop('cot',g=>{
    bedFrame(g,-19,-11.8,1.49);
    slab(g,-19,.60,-11.8,3.04,.28,1.43,cream);
    pillow(g,-20.03,-11.8,.81,1.14);
    slab(g,-18.4,.775,-11.8,1.78,.07,1.5,teal);
    for(const a of [-19.06,-18.92,-17.92,-17.78]) slab(g,a,.816,-11.8,.055,.014,1.49,straw);
  });
  prop('chest',g=>{
    slab(g,-22,.425,-11.2,1.54,.80,1,dark);
    slab(g,-22,.86,-11.2,1.63,.11,1.07,wood);
    for(const x of [-22.56,-21.44]) slab(g,x,.49,-10.69,.083,.73,.04,brass);
    slab(g,-22,.76,-10.64,.17,.23,.048,brass);
  });
  prop('wardrobe',g=>{
    slab(g,-30,1.23,-12.85,2.56,2.41,1.14,dark);
    for(const side of [-1,1]){
      slab(g,-30+side*.62,1.26,-12.23,1.19,2.2,.12,wood);
      for(const y of [.49,1.56])slab(g,-30+side*.62,y,-12.16,.98,y<1?.46:1.44,.04,dark);
      slab(g,-30+side*.153,1.23,-12.08,.048,.3,.14,brass);
    }
    slab(g,-30,2.49,-12.85,2.75,.145,1.35,wood);
  });
  function lowTable(g,x,z,w,d,h){
    slab(g,x,h-.066,z,w,.132,d,wood);
    for(const a of [-1,1]) for(const b of [-1,1])
      slab(g,x+a*(w/2-.103),(h-.09)/2,z+b*(d/2-.103),.125,h-.14,.125,dark);
  }
  const cup=[[0,0],[.105,0],[.133,.22],[.117,.22],[.083,.04],[0,.04]];
  function pot(g,x,h,z,r,m) {
    turned(g,x,h,z,[[0,0],[.67,0],[.96,.27],[1,.72],[.82,1],[.77,1.12],[.89,1.16],[.87,1.25],[0,1.25]],m).scale.setScalar(r);
    turned(g,x,h+1.25*r,z,[[0,0],[.92,0],[.84,.12],[.26,.29],[.2,.45],[0,.45]],dark).scale.setScalar(r);
  }
  prop('tea',g=>{
    lowTable(g,-10,-9.5,2.45,1.32,.62);
    pot(g,-10.51,.62,-9.56,.31,clay);
    const spout=new THREE.Mesh(new THREE.CylinderGeometry(.052,.105,.385,14),clay);
    spout.rotation.z=-.9;
    spout.position.set(-10.16,floor+.89,-9.56);
    g.add(spout);
    for(const z of [-9.78,-9.29])for(const x of [-9.72,-9.26])turned(g,x,.62,z,cup,cream);
  });
  prop('cushions',g=>{
    for(const x of [-7.46,-3.54])for(const z of [-10.32,-8.93])pillow(g,x,z,.188,.85,x<-5?rust:teal);
  });
  prop('hanging',g=>{
    // A short timber arm remains fixed to the partition in cutaway view.
    slab(g,-9.50,3.879,-8.75,1.36,.108,.148,bearing);
    strut(g,[-8.84,3.46,-8.75],[-9.36,3.86,-8.75],.079,bearing);
    turned(g,-10,2.13,-8.75,[[0,0],[.35,.04],[.56,.41],[.59,.48],[.51,.48],[.31,.1],[0,.1]],straw);
    for (const y of [.17,.29,.42]){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.33+y*.52,.024,5,24),dark);
      ring.rotation.x=Math.PI/2;
      ring.position.set(-10,floor+2.13+y,-8.75);
      g.add(ring);
    }
    for(const side of [-1,1]){
      const rope=slab(g,-10+side*.316,3.194,-8.75,.034,1.376,.034,straw);
      rope.rotation.z=side*.32;
    }
  });
  prop('stools',g=>{
    for(const x of [15.4,16.69]) lowTable(g,x,-7.22,.92,.68,.56);
  });
  const stone=standard('Batu_tungku','#514c46');
  prop('hearth',g=>{
    slab(g,22.33,.156,-11.2,2.19,.26,1.74,stone);
    for(const t of [0,2.094,4.189]){
      const base=slab(g,22.33+.38*Math.sin(t),.473,-11.2+.38*Math.cos(t),.44,.38,.35,stone);
      base.rotation.y=t;
    }
    pot(g,22.33,.66,-11.2,.55,clay);
    for(const side of [-1,1]) slab(g,22.33+side*.6,1.15,-11.2,.3,.09,.2,dark);
  });
  prop('dishes',g=>{
    for(const x of [24.63,25.42]){
      turned(g,x,1,-10.34,[[0,0],[.21,0],[.35,.08],[.34,.102],[.22,.035],[0,.035]],cream);
      turned(g,x,1.035,-10.34,[[0,0],[.11,0],[.24,.19],[.215,.19],[.093,.03],[0,.03]],teal);
    }
    for(const z of [-10.86,-10.41,-9.98])turned(g,26,1,z,cup,clay);
  });
  prop('pantry',g=>{
    pot(g,30.8,.03,-8.8,.64,clay);
    pot(g,30.3,.03,-7.69,.46,straw);
  });

  prop('loom',g=>{
    display(g,-22.65,-11.96,2.85,1.64,.51,'Bingkai tenun','02');
    for(const x of [-23.75,-21.55]){
      slab(g,x,1.54,-11.96,.135,2.08,.15,dark);
      slab(g,x,.59,-11.96,.22,.16,1.2,wood);
      strut(g,[x,.59,-11.46],[x,1.27,-11.96],.085);
    }
    for(const y of [.82,1.55,2.46])slab(g,-22.65,y,-11.96,2.52,.118,.16,wood);
    for(let i=0;i<25;i++)slab(g,-23.54+i*.074,1.63,-11.91,.026,1.66,.022,i%6<2?rust:cream);
    for(let i=0;i<12;i++)slab(g,-22.65,.91+i*.05,-11.874,1.81,.049,.027,i%3?teal:straw);
  });
  prop('textiles',g=>{
    slab(g,-19.17,3.18,-13.75,4.52,.095,.13,dark);
    for(const x of [-21.31,-17.03])slab(g,x,3.18,-13.96,.12,.135,.52,brass);
    const hues=[['#8e2e23','#f9ce83','#f9edd1'],['#19493e','#d28842','#fce3ac'],['#2d3a55','#e99453','#ffe0af']];
    for(let i=0;i<3;i++){
      const x=-20.59+1.42*i;
      fabric(g,x,floor+1.95,-13.68,1.23,2.48,hues[i],i);
      for(let j=0;j<12;j++)slab(g,x-.548+j*.1,.65,-13.68,.033,.16,.035,cream);
    }
  });
  prop('yarn',g=>{
    display(g,-18.27,-9.42,2.09,1.28,.78,'Benang','02');
    [rust,indigo,straw,teal,cream].forEach((m,i)=>{
      const x=-19.01+i*.37;
      turned(g,x,.78,-9.42,[[0,0],[.168,0],[.168,.055],[.092,.055],[.092,.59],[.168,.59],[.168,.65],[0,.65]],wood);
      turned(g,x,.84,-9.42,[[.08,0],[.152,.03],[.15,.5],[.09,.527]],m);
    });
  });
  prop('weaving',g=>{
    display(g,-13.34,-11.54,2.56,1.32,.66,'Jalinan bilah','03');
    for(const x of [-14.41,-12.27])slab(g,x,1.61,-11.54,.105,1.92,.14,dark);
    for(const y of [.78,2.49])slab(g,-13.34,y,-11.54,2.32,.11,.14,dark);
    artwork(g,'Bilah_silang',-13.34,floor+1.63,-11.54,2.09,1.67,(ctx,w,h)=>{
      ctx.fillStyle='#734123';ctx.fillRect(0,0,w,h);
      for(let i=0;i<15;i++)for(let j=0;j<12;j++){
        const x=w*i/15,y=h*j/12,q=w/15;
        const over=(i+j)%2;
        ctx.fillStyle=over?'#edc989':'#ba8044';
        ctx.fillRect(x+(over?2:0),y+(over?0:2),q-(over?4:0),q-(over?0:4));
        ctx.fillStyle='#fff4d155';ctx.fillRect(x+4,y+4,over?3:q-6,over?q-6:3);
      }
    },straw);
  });
  prop('mats',g=>{
    for(let i=0;i<3;i++){
      const x=-15.85+i*.46,h=2.35-i*.32;
      turned(g,x,.04,-12.55,[[0,0],[.215,0],[.215,h],[.16,h],[.16,h-.31]],i%2?wood:straw);
      for(const y of [.43,h-.31])turned(g,x,y,-12.55,[[.218,0],[.218,.074]],rust);
    }
    rug(g,-13.34,-7.76,3.85,2.47,teal);
  });
  prop('miniature',g=>{
    display(g,3,-10.52,4.88,2.94,.73,'Rumah Betang','05');
    for(let i=0;i<7;i++)for(const z of [-11.21,-9.96])slab(g,1.08+i*.64,1.03,z,.084,.61,.084,dark);
    slab(g,3,1.34,-10.58,4.34,.11,1.62,wood);
    slab(g,3,1.72,-10.86,4.02,.72,.94,wood);
    for(let i=0;i<6;i++){
      const x=1.26+i*.695;
      slab(g,x,1.65,-10.38,.22,.53,.04,i%2?teal:rust);
      slab(g,x,1.75,-9.89,.048,.83,.048,dark);
    }
    for(const x of [1.87,4.13]){
      for(const y of [1.49,1.65])slab(g,x,y,-9.84,1.77,.037,.046,straw);
      for(let i=0;i<10;i++)slab(g,x-.78+i*.171,1.52,-9.84,.031,.29,.037,dark);
    }
    for(const sign of [-1,1]){
      const roof=slab(g,3,2.28,-10.66+sign*.517,4.63,.079,1.21,ink);
      roof.rotation.x=sign*.52;
    }
    slab(g,3,2.58,-10.66,4.7,.091,.093,straw);
    for(let i=0;i<6;i++)slab(g,3,.8+i*.095,-9.16-i*.11,.48,.095,.15,wood);
  });
  prop('jihi',g=>{
    display(g,.23,-8.42,1.39,1.22,.53,'Jihi','05');
    for(const x of [-.04,.51])turned(g,x,.53,-8.42,[[0,0],[.17,0],[.139,1.83],[0,1.83]],dark);
    slab(g,.23,2.41,-8.42,1.24,.18,.36,wood);
    for(const z of [-8.72,-8.42,-8.12])slab(g,.23,2.55,z,1.33,.11,.28,straw);
  });
  prop('hejan',g=>{
    display(g,5.76,-8.84,1.59,2.31,.43,'Hejan','05');
    for(let i=0;i<8;i++)slab(g,5.76,.58+i*.169,-8.04-i*.216,1.06,.092,.211,wood);
    for(const x of [5.22,6.3]) {
      for(const y of [.44,1.03])strut(g,[x,y,-7.96],[x,y+1.39,-9.69],.081,dark);
      for(const i of [0,4,8])slab(g,x,.75+i*.174,-7.96-i*.216,.07,.65,.07,wood);
    }
  });
  prop('truss',g=>{
    const z=-13.72;
    const rafter=standard('Kayu_kaso','#c48a52');
    slab(g,3,1.78,z,5.4,.16,.17,dark);
    for(const sign of [-1,1]){
      strut(g,[3+sign*2.8,1.59,z],[3,3.43,z],.16,rafter);
      strut(g,[3,1.78,z],[3+sign*1.4,2.49,z],.102,straw);
      slab(g,3+sign*2.15,1.78,-13.93,.18,.18,.57,brass);
    }
    slab(g,3,2.57,z,.14,1.64,.14,dark);
  });
  prop('vessels',g=>{
    display(g,17.97,-11.69,2.14,1.43,.72,'Tempayan','07');
    for(const [i,m] of [teal,ochre,clay].entries()){
      const neck=.85+i*.22;
      turned(g,17.31+i*.66,.72,-11.69,[[0,0],[.195,0],[.298,.28],[.295,.55],[.14,.78],[.14,neck],[.18,neck+.045],[.18,neck+.12],[.128,neck+.12],[.11,.72],[0,.46]],m);
    }
  });
  prop('bowls',g=>{
    display(g,23.06,-10.37,1.98,1.51,.81,'Mangkuk','07');
    for(const i of [-1,1])for(const j of [-1,1])
      turned(g,23.06+i*.42,.81,-10.37+j*.34,[[0,0],[.13,0],[.304,.225],[.321,.31],[.293,.31],[.11,.048],[0,.048]],i===j?teal:ochre);
  });
  prop('profiles',g=>{
    display(g,20.62,-12.92,2.94,1.39,.89,'Bentuk tanah liat','07');
    for(let i=0;i<3;i++){
      const h=.23+i*.28;
      turned(g,19.74+.88*i,.89,-12.92,[[0,0],[.23,0],[.338,.12],[.321,h],[.28,h+.025],[.21,.156],[0,.12]],ochre);
    }
  });
  prop('jarBase',g=>display(g,20.5,-10.28,1.68,1.68,.54,'Balanga','07'));


  prop('bed', group => {
    bedFrame(group,-25,-11.1,2.04);
    pillow(group,-26.06,-11.54,.81,.82);
    pillow(group,-26.06,-10.66,.81,.82);
    box(group, 'Kasur_kapas', -25, floor + 0.60, -11.1, 3.05, 0.28, 1.91, cream);

  });
  prop('cloth', group => {
    box(group, 'Selimut_tenun', -24.58, floor + 0.753, -11.1, 1.92, 0.035, 1.94, rust);
    for (const x of [-25.32, -25.19, -24.6, -24.0, -23.87]) {
      box(group, 'Garis_tenun', x, floor + 0.774, -11.1, 0.045, 0.009, 1.93, x === -24.6 ? teal : cream);
    }
    for (const z of [-11.63, -11.1, -10.57]) {
      const band = box(group, 'Motif_belah_ketupat', -24.58, floor + 0.779, z, 0.23, 0.008, 0.23, cream);
      band.rotation.y = Math.PI / 4;
    }
  });
  prop('basket', group => {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.37, 0.54, 28, 1, true),
      standard('Anyaman_rotan', '#b88750', 0.87));
    basket.material.side = THREE.DoubleSide;
    basket.position.set(-20.55, floor + 0.31, -10);
    group.add(basket);
    for (let i = 0; i < 7; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.39 + i * 0.020, 0.019, 6, 28), i % 3 ? straw : dark);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(-20.55, floor + 0.073 + i * 0.082, -10);
      group.add(ring);
    }
  });
  prop('mat', group => {
    box(group, 'Amak', -5.5, floor + 0.046, -9.6, 4.9, 0.043, 3.1, straw);
    for (let i = 0; i < 27; i++) {
      const color = i < 3 || i > 23 || i === 13 ? rust : i % 2 ? straw : cream;
      box(group, 'Jalinan_amak', -7.86 + i * 0.181, floor + 0.071, -9.6, 0.073, 0.008, 3.06, color);
    }
  });
  prop('shelf', group => {
    for (const y of [0.2, 0.87, 1.55]) box(group, 'Ambalan', 28, floor + y, -12.55, 3.1, 0.10, 0.64, wood);
    for (const x of [26.49, 29.51]) box(group, 'Tiang_ambalan', x, floor + 0.94, -12.55, 0.14, 1.86, 0.69, dark);
    for (const x of [27, 27.72, 28.6]) {
      const caddy = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.25, 12), straw);
      caddy.position.set(x, floor + 1.04, -12.54);
      group.add(caddy);
    }
  });
  prop('jar', group => {
    const radius = [[0.04, 0], [0.33, 0], [0.44, 0.12], [0.58, 0.55], [0.55, 0.86],
      [0.31, 1.12], [0.28, 1.31], [0.35, 1.36], [0.35, 1.43], [0.26, 1.43], [0.25, 1.16]];
    const jar = new THREE.Mesh(new THREE.LatheGeometry(radius.map(([r, y]) => new THREE.Vector2(r, y)), 36), clay);
    jar.position.set(29.4, floor + 0.03, -10.5);
    group.add(jar);
    for (const y of [0.56, 0.72]) {
      const trim = new THREE.Mesh(new THREE.TorusGeometry(y < 0.6 ? 0.585 : 0.575, 0.018, 6, 36), straw);
      trim.rotation.x = Math.PI / 2;
      trim.position.set(29.4, floor + y, -10.5);
      group.add(trim);
    }
  });

  const [rack, single, gongBox, bench, prep, small] = props;
  // The standing rack bosses point +X in the source. The two horizontal gong
  // assets and two furniture assets have their functional faces on local -Y.
  const placements = [
    [rack, 'gongRack', 12.15, floor + 0.04, -12.12, 0.77, -Math.PI / 2, false],
    [gongBox, 'gongBox', 16.65, floor + 0.04, -9.25, 0.63, 0, true],
    [bench, 'bench', -5.5, floor + 0.04, -12.77, 0.76, Math.PI / 2, true],
    [prep, 'prepTable', 25.25, floor + 0.04, -10.5, 0.43, Math.PI / 2, false],
    [small, 'gongTable', 7.0, floor + 0.04, -9.7, 0.55, 0, true],
  ];
  prep.updateMatrixWorld(true);
  prep.traverse(mesh => {
    if (!mesh.isMesh || !/^Cube04[0125]$/.test(mesh.name)) return;
    const geometry = mesh.geometry.clone();
    const positions = geometry.attributes.position;
    const inverse = mesh.matrixWorld.clone().invert();
    const vertex = new THREE.Vector3();
    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
      vertex.y = THREE.MathUtils.mapLinear(vertex.y, -5.422, 0.159, -3.70, -1.64);
      vertex.applyMatrix4(inverse);
      positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();
    mesh.geometry = geometry;
  });
  for (const [model, id, ...transform] of placements) {
    place(model, ...transform);
    moveExhibit(model,id);
    root.add(model);
  }
  root.updateMatrixWorld(true);
  const rackBounds = new THREE.Box3().setFromObject(rack);
  const rackCenter = rackBounds.getCenter(new THREE.Vector3());
  const barY = rackBounds.max.y - 0.14;
  const rackTrim = new THREE.Group();
  box(rackTrim, 'Palang_gong_gantung', rackCenter.x, barY, rackCenter.z,
    rackBounds.max.x - rackBounds.min.x, 0.15, 0.24, dark);
  for (const name of ['Cylinder011', 'Cylinder013', 'Cylinder015']) {
    const gongBounds = new THREE.Box3().setFromObject(rack.getObjectByName(name));
    const x = gongBounds.getCenter(new THREE.Vector3()).x;
    for (const offset of [-0.11, 0.11]) {
      const top = new THREE.Vector3(x + offset, barY - 0.03, rackCenter.z);
      const bottom = new THREE.Vector3(x + offset, gongBounds.max.y - 0.17, gongBounds.max.z - 0.08);
      const span = top.clone().sub(bottom);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, span.length(), 6), straw);
      cord.name = 'Tali_gong_gantung';
      cord.position.copy(top).lerp(bottom, 0.5);
      cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), span.normalize());
      rackTrim.add(cord);
    }
  }
  register(rackTrim, 'gongRack');
  root.add(rackTrim);
  // These pieces are closed boxes; use back faces for the shadow pass to
  // avoid the dark stipple on the narrow legs of the gong stand.
  small.traverse(o=>{
    if (!o.isMesh) return;
    o.material=o.material.clone();
    o.material.shadowSide=THREE.BackSide;
  });
  const tableTop = new THREE.Box3().setFromObject(small).max.y;
  place(single, 7.0, tableTop + 0.005, -9.7, 0.47, 0, true);
  moveExhibit(single,'gongSingle');
  root.add(single);
  root.updateMatrixWorld(true);
  return { root, solid, upperPanels, roomStates };
}
 
// Ground each trunk separately. The Blender groups have different local origins.
export function plantYard(house, trees) {
  house.updateMatrixWorld(true);
  function anchor(group, x, z) {
    const bounds = new THREE.Box3().setFromObject(group, true);
    const center = bounds.getCenter(new THREE.Vector3());
    const delta = new THREE.Vector3(x - center.x, -0.12 - bounds.min.y, z - center.z);
    const inv = group.parent.matrixWorld.clone().invert();
    group.position.add(delta.applyMatrix4(inv).sub(new THREE.Vector3().applyMatrix4(inv)));
    group.updateMatrixWorld(true);
  }
  anchor(house.getObjectByName('Pisang_A'), 45.6, -31.2);
  anchor(house.getObjectByName('Pisang_A001'), 62, -10);
  anchor(house.getObjectByName('Pisang_B'), -51.3, 1.2);
  const grove = trees.clone();
  for (const [group, locations] of [[trees, [[4,-34],[27,-35],[-20,-32]]],
      [grove, [[-33,-33],[-45,-23],[-49,18]]]]) {
    group.scale.setScalar(1.13);
    group.updateMatrixWorld(true);
    ['A','B','C'].forEach((letter,i) => anchor(group.getObjectByName('Pohon_'+letter), ...locations[i]));
  }
  const bark = new THREE.MeshStandardMaterial({color:0x725035, roughness:1});
  const leaves = new THREE.MeshStandardMaterial({vertexColors:true, side:THREE.DoubleSide, roughness:0.83});
  const palm = new THREE.Group();
  palm.name = 'Sawit';
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.29,.46,5.5,12),bark);
  trunk.position.y=2.75;
  palm.add(trunk);
  const verts=[], colors=[];
  function triangle(a,b,c,color) {
    verts.push(...a.toArray(),...b.toArray(),...c.toArray());
    for (let i=0;i<3;i++) colors.push(...color.toArray());
  }
  for (let i=0;i<20;i++) {
    const a=i*2.4, tier=i%4;
    const side=new THREE.Vector3(-Math.sin(a),0,Math.cos(a));
    const along=new THREE.Vector3(Math.cos(a),0,Math.sin(a));
    const point=t=>along.clone().multiplyScalar(t*(4.4-tier*.68))
      .setY(5.35 + (3.4+tier*.68)*t - (5.4-tier*.96)*t*t);
    const green=new THREE.Color([0x35532c,0x486733,0x658336,0x7c953e][tier]);
    for(let j=0;j<25;j++){
      const t=j/25, p=point(t), q=point(t+.04);
      for(const sign of [-1,1]){
        const edge=p.clone().addScaledVector(side,sign*.054*(1-t));
        triangle(p,edge,q,green);
        if (j<2) continue;
        const tip=p.clone().addScaledVector(side,sign*(.22+.54*Math.sin(Math.PI*t))*(1-t*t))
          .addScaledVector(along,.25).addScaledVector(new THREE.Vector3(0,-1,0),.42*(1-t));
        triangle(p,tip,q,green.clone().multiplyScalar(.86+.08*(j%4)));
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(verts,3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  palm.add(new THREE.Mesh(geometry, leaves));
  for(const [x,z,k] of [[-37,14,1.05],[34.4,16,.91],[53,-27,1.1]]){
    const copy=palm.clone();
    copy.scale.setScalar(k/1.13);
    copy.position.set(x/1.13,-.12/1.13,z/1.13);
    copy.rotation.y=x;
    grove.add(copy);
  }
  return grove;
}
