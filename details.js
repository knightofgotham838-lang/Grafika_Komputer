import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU=Math.PI*2;
const mat=(name,color,r=.82,metalness=0)=>new T.MeshStandardMaterial({name,color,roughness:r,metalness});
const bark=mat('Kayu gelap','#4f3020'), teak=mat('Kayu teras','#8f5733'), sienna=mat('Kayu tua','#653c27');
const cane=mat('Rotan madu','#cb9452'), palm=mat('Rotan tua','#8e5527'), edge=mat('Ukiran ulin','#b07942');
const metal=mat('Besi tempa','#382e24',.49,.54), brass=mat('Kuningan antik','#bc8845',.5,.42);
const v=(x,y,z)=>new T.Vector3(x,y,z);
const group=(parent,name,x=0,y=0,z=0)=>{
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
};
function mesh(g,geometry,m,x,y,z) {
  const o=new T.Mesh(geometry,m);o.position.set(x,y,z);
  o.castShadow=o.receiveShadow=true;
  g.add(o);return o;
}
function bar(g,m,x,y,z,w,h,d) {
  return mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);
}
function round(g,m,x,y,z,r,h,top=r,n=16) {
  return mesh(g,new T.CylinderGeometry(top,r,h,n),m,x,y,z);
}
function brace(g,m,a,b,w,thick=w){
  const p=a.clone().lerp(b,.5), o=bar(g,m,p.x,p.y,p.z,w,a.distanceTo(b),thick);
  o.quaternion.setFromUnitVectors(v(0,1,0),b.clone().sub(a).normalize());
  return o;
}
function hoop(g,m,x,y,z,r,t) {
  const o=mesh(g,new T.TorusGeometry(r,t,6,32),m,x,y,z);
  o.rotation.x=Math.PI/2;return o;
}
// Static pieces of the same material are submitted together. Moving leaves keep their pivots.
function batch(g,label) {
  const sets=new Map();
  for (const o of [...g.children]){
    if(!o.isMesh)continue;
    const list=sets.get(o.material)||[];
    o.updateMatrix();
    const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    geo.applyMatrix4(o.matrix);
    list.push(geo);sets.set(o.material,list);
    g.remove(o);o.geometry.dispose();
  }
  for(const [m,geos] of sets) {
    const o=mesh(g,mergeGeometries(geos),m,0,0,0);
    o.name=label+'_'+m.name;
    geos.forEach(b=>b.dispose());
  }
  return g;
}

// Directly seated against the underside of a timber ceiling beam, y = 8.33.
const shadeParts = new T.Group();
round(shadeParts,bark,0,-.042,0,.237,.11,.25,32);
round(shadeParts,brass,0,-.109,0,.166,.047,.216,32);
round(shadeParts,palm,0,-.157,0,.155,.092,.151,24);
function radius(t){return .151+.26*Math.sin(t*Math.PI*.81)+.05*t;}
for(let i=0;i<22;i++){
  const a=i*TAU/22, path=[];
  for(let j=0;j<=12;j++){
    const t=j/12, r=radius(t);
    path.push(v(r*Math.cos(a),-.185-.515*t,r*Math.sin(a)));
  }
  mesh(shadeParts,new T.TubeGeometry(new T.CatmullRomCurve3(path),14,.013,5,false),i%2?cane:palm,0,0,0);
}
for(let i=0;i<=9;i++) {
  const t=i/9;
  hoop(shadeParts,i===0||i===9?bark:cane,0,-.185-.515*t,0,radius(t),i===0||i===9?.025:.009);
}
for(const sign of [-1,1])for(let i=0;i<11;i++){
  const pts=[];
  for(let j=0;j<=8;j++){
    const t=.24+.655*j/8, a=TAU*(i+sign*.57*j/8)/11,r=radius(t)+.012;
    pts.push(v(r*Math.cos(a),-.185-.515*t,r*Math.sin(a)));
  }
  mesh(shadeParts,new T.TubeGeometry(new T.CatmullRomCurve3(pts),9,.008,4,false),palm,0,0,0);
}
hoop(shadeParts,brass,0,-.725,0,.354,.012);
batch(shadeParts,'Anyaman_lampu');
export function fitLamp(fixture,id,glow) {
  fixture.name='Lampu_rotan_'+id;
  fixture.position.y=8.33;
  const shell=shadeParts.clone();
  shell.children.forEach(o=>o.castShadow=false);
  fixture.add(shell);
  const core=mesh(fixture,new T.LatheGeometry([[0,-.688],[.16,-.684],[.312,-.644],[.378,-.51],
    [.327,-.37],[.222,-.266],[.114,-.201],[.112,-.146],[0,-.146]].map(p=>new T.Vector2(...p)),32),glow,0,0,0);
  core.name='Pendar_lampu_'+id;
  core.castShadow=false;
  core.material.side=T.DoubleSide;
  core.material.color.set('#ffdda3');
  core.material.emissive.set('#ffb24b');
}
function peg(g,x,y,z){
  round(g,brass,x,y,z,.021,.02,.021,10).rotation.x=Math.PI/2;
}
function lozenge(g,x,y,z,r,m) {
  const o=bar(g,m,x,y,z,r,r,.018);
  o.rotation.z=Math.PI/4;
}
export function porchWindow(frame,mid,floor,z) {
  frame.position.set(mid,floor+1.665,z);
  for(const side of [-1,1]){
    bar(frame,bark,1.236*side,0,0,.138,1.736,.45);
    bar(frame,teak,1.234*side,0,.238,.069,1.6,.047);
    for(const y of [-.57,.56])peg(frame,1.234*side,y,.27);
  }
  bar(frame,bark,0,.768,0,2.8,.147,.53);
  bar(frame,bark,0,-.762,0,2.83,.155,.59);
  bar(frame,teak,0,-.848,0,2.63,.057,.48);
  bar(frame,teak,0,.866,.008,2.92,.056,.57);
  bar(frame,sienna,0,.442,0,2.46,.081,.18);
  bar(frame,bark,0,-.116,0,.102,1.207,.22);
  bar(frame,sienna,0,.59,0,2.37,.052,.037);
  for(const s of [-1,1]){
    bar(frame,teak,0,-.706,s*.256,2.81,.043,.083);
    for(let i=-5;i<=5;i++) {
      lozenge(frame,i*.207,.575,s*.018,.139,edge);
      lozenge(frame,i*.207,.575,s*.034,.073,bark);
    }
  }
  for(const s of [-1,1])for(let j=1;j<=4;j++){
    const x=s*(.05+.223*j);
    round(frame,sienna,x,-.148,0,.028,1.132,.028,10);
    for(const y of [-.573,.284]) {
      round(frame,teak,x,y,0,.054,.115,.037,10);
      round(frame,edge,x,y-.052,0,.056,.021,.056,10);
    }
  }
  batch(frame,'Kisi_serambi');
}
// The frame uses local +Z outward and the existing Blender hinge uses local Y.
export function refineWindows(house) {
  for(let n=1;n<=4;n++){
    const suffix=String(n).padStart(2,'0');
    const frame=house.getObjectByName('Jendela_Ulin_'+suffix);
    const pivot=house.getObjectByName('Engsel_Jendela_'+suffix);
    const g=group(frame,'Kusen_tambahan_'+suffix);
    const depth=n===3?1.06:1.29;
    // Lining wraps the full wall thickness including the sloped faces.
    for(const side of [-1,1]){
      bar(g,sienna,side*.564,0,-depth*.49,.11,1.702,depth);
      bar(g,bark,0,side*.809,-depth*.49,1.2,.105,depth);
      bar(g,teak,side*.594,0,.062,.13,1.908,.083);
      bar(g,teak,side*.588,0,-depth,.161,1.87,.085);
      bar(g,bark,0,side*.837,-depth,1.47,.145,.16);
      for(const y of [-.681,.681]) peg(g,side*.592,y,.11);
      bar(g,bark,0,side*.827,.068,1.428,.131,.118);
    }
    bar(g,teak,0,-.94,.022,1.49,.098,.32);
    bar(g,bark,0,.972,-.028,1.52,.135,.41);
    bar(g,edge,0,1.044,.022,1.578,.04,.41);
    for(let i=-3;i<=3;i++){
      lozenge(g,i*.179,.965,.184,.074,edge);
      lozenge(g,i*.179,.965,.198,.033,bark);
    }
    // A rebate closes light slits around the shutter when it is closed.
    for(const side of [-1,1]){
      bar(g,sienna,.498*side,0,.046,.048,1.54,.058);
      bar(g,sienna,0,.748*side,.046,1.04,.038,.058);
    }
    for(const x of [-.33,-.11,.11,.33]){
      round(g,sienna,x,0,-.066,.026,1.531,.026,12);
      for(const y of [-.607,.607])round(g,teak,x,y,-.066,.044,.112,.037,10);
    }
    batch(g,'Kusen_Ulin');
    const leaf=group(pivot,'Daun_pelengkap_'+suffix);
    bar(leaf,sienna,.51,0,-.023,1.019,1.508,.014);
    for(const sign of [-1,1]){
      bar(leaf,teak,.51,sign*.683,.041,1.016,.108,.038);
      bar(leaf,teak,.51+sign*.456,0,.041,.095,1.29,.038);
      bar(leaf,metal,.111,.49*sign,.064,.301,.063,.024);
      round(leaf,metal,-.009,sign*.49,.055,.032,.18,.032,12);
      for(const x of [.07,.22])peg(leaf,x,.49*sign,.082);
    }
    bar(leaf,teak,.51,0,.041,.835,.068,.038);
    bar(leaf,metal,.835,-.06,.069,.069,.148,.024);
    const pull=mesh(leaf,new T.TorusGeometry(.06,.011,7,20),brass,.835,-.102,.099);
    pull.rotation.x=.18;
    batch(leaf,'Daun_Papan');
  }
}


// Inner lining bridges the irregular edges of the original Blender walls.
// Its cutouts follow the four opening centres and leave the real apertures clear.
export function sealHouse(root,solid,upperPanels,register) {
  const walls=group(root,'Pelapis_dinding');
  function panel(x,z,angle,span,apertures) {
    const g=group(walls,'Lapisan',x,0,z);
    g.rotation.y=angle;
    let start=-span/2;
    for(const centre of [...apertures,span/2+.6]){
      const end=centre-.60;
      if (end>start) bar(g,teak,(end+start)/2,6.47,0,end-start,4.44,.148);
      if(centre<span/2){
        bar(g,teak,centre,4.73,0,1.20,.94,.148);
        bar(g,teak,centre,7.77,0,1.20,1.79,.148);
      }
      start=centre+.6;
    }
    bar(g,bark,0,4.465,.087,span,.237,.083);
    bar(g,sienna,0,8.41,.075,span,.363,.119);
    batch(g,'Dinding_dalam');
    solid.push(...g.children);
    // Preserve visibility through the bars. Walking is blocked even with the shutters open.
    for (const centre of apertures) {
      const stop = bar(g,bark,centre,6.05,0,1.23,1.73,.14);
      stop.name = 'Batas_kisi_luar';
      stop.visible = false;
      solid.push(stop);
    }
  }
  panel(0,-13.98,0,66.54,[-12.33,-8.51]);
  panel(-32.96,-8.51,Math.PI/2,11.98,[.31]);
  panel(32.64,-8.51,-Math.PI/2,11.98,[-.31]);
  // Continuous sill and closing posts at the four wall returns.
  for(const [x,s] of [[-33.38,-1],[33.04,1]]){
    bar(walls,bark,x,4.382,-8.749,1.03,.206,11.39);
    bar(walls,sienna,x,6.42,-14.051,1.27,4.32,.46);
    // The gables lean outwards. Keep the corner timber outside that envelope
    // at every height instead of letting isolated triangles break through.
    const edgeX = s>0 ? 34.15 : -34.73;
    const innerX=x-s*.5725, midX=(innerX+edgeX)/2, width=Math.abs(edgeX-innerX);
    const post=bar(walls,bark,midX,6.385,-3.049,width,4.29,1.406);
    solid.push(post);
    const top=bar(walls,bark,midX,11.765,-3.049,width,6.47,1.406);
    upperPanels.push(top);
  }
  register(walls,'interior');
}

function randSource(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function seat(obj,y=-.08) {
  obj.updateWorldMatrix(true,true);
  const bottom=new T.Box3().setFromObject(obj,true).min.y;
  const inv=obj.parent.matrixWorld.clone().invert();
  obj.position.add(v(0,y-bottom,0).applyMatrix4(inv).sub(v(0,0,0).applyMatrix4(inv)));
  obj.updateMatrixWorld(true);
}
export function alignSite(house,environment,hall,statue) {
  house.updateMatrixWorld(true);
  environment.updateMatrixWorld(true);
  for(const name of ['Pasah_Parei','Sandong','Tiang_Pantar'])seat(environment.getObjectByName(name));
  seat(house.getObjectByName('Tanaman_Hanjuang001'));
  for(const o of house.children.filter(o=>/^Log\d*$/.test(o.name))) {
    if (new T.Box3().setFromObject(o).min.y<0) seat(o);
  }
  hall.position.y-=.066;
  statue.position.y-=.062;
  // Remove a loose modelling helper that was lying on the veranda.
  house.getObjectByName('Sphere')?.removeFromParent();
  // The rain gutter was separated from the eaves in the source mesh.
  const gutter=house.getObjectByName('WaterCatching');
  gutter.position.x-=.355;
  const river=environment.getObjectByName('Air');
  const geom=river.geometry.clone();
  geom.computeBoundingBox();
  const c=geom.boundingBox.getCenter(v(0,0,0));
  geom.translate(-c.x,0,-c.z).scale(4.6,1,1.051).translate(c.x,0,c.z);
  river.geometry=geom;
  environment.updateMatrixWorld(true);
}


const shingles=[mat('Sirap cokelat','#64432c'),mat('Sirap tua','#493023'),mat('Sirap madu','#79503a')];
const soil=mat('Tanah padat','#806039'),stone=mat('Batu kali','#544d42');
const pale=mat('Bulu putih','#ddc398'),red=mat('Jengger','#af3e22'),charcoal=mat('Bulu gelap','#20312c');
function lathRoof(g,y,width,depth) {
  const tilt=.56,half=depth/2,slope=half/Math.cos(tilt);
  for(const sign of [-1,1]) {
    bar(g,shingles[1],0,y-half*Math.tan(tilt)/2,sign*half/2,width,.11,slope).rotation.x=sign*tilt;
    const rows=7, cols=Math.ceil(width/.45);
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const d=(i+.5)*half/rows;
      const o=bar(g,shingles[(i*5+j*11+Math.floor(i*j*.5))%3],(j+.5)*width/cols-width/2,y+.073-d*Math.tan(tilt),sign*d,width/cols-.006,.055,slope/rows+.021);
      o.rotation.x=sign*(tilt+.038);
    }
    bar(g,bark,0,y-half*Math.tan(tilt),sign*half,width+.085,.177,.107);
    for(const a of [-1,1])brace(g,teak,v(a*width/2,y+.045,0),v(a*width/2,y-half*Math.tan(tilt),sign*half),.14);
  }
  bar(g,bark,0,y+.103,0,width+.22,.16,.237);
}
function hut(g,w,d,eave) {
  const top=eave+(d/2)*Math.tan(.56);
  for(const a of [-1,1]){
    for(const b of [-1,1]){
      bar(g,bark,a*w/2,(eave-.11)/2,b*d/2,.176,eave+.15,.176);
      brace(g,teak,v(a*w/2,eave-.75,b*d/2),v(a*(w/2-.76),eave-.081,b*d/2),.116);
    }
    bar(g,teak,0,eave-.107,a*d/2,w+.36,.203,.175);
    bar(g,bark,a*w/2,eave-.107,0,.161,.169,d+.27);
    bar(g,sienna,a*w/2,(top+eave)/2,0,.12,top-eave+.09,.13);
    for(const b of [-1,1])brace(g,sienna,v(a*w/2,top,0),v(a*w/2,eave,b*d/2),.132);
  }
  lathRoof(g,top,w+1.24,d+1.11);
}
function ell(g,m,x,y,z,rx,ry,rz,s=10) {
  const o=mesh(g,new T.SphereGeometry(1,s,7),m,x,y,z);
  o.scale.set(rx,ry,rz);
  return o;
}
function fence(g,x,z,X,Z,h,rand,dense=false) {
  const a=v(x,0,z),b=v(X,0,Z), length=a.distanceTo(b), along=b.clone().sub(a).normalize();
  const n=Math.ceil(length/(dense?.32:.39)),side=along.x>0||along.x<0;
  for(let i=0;i<=n;i++){
    const p=a.clone().lerp(b,i/n);
    const tall=i%7===0||i===n;
    const height=h*(tall?1.11:.88+.092*rand());
    const w=tall?.229:dense?.265:.119;
    bar(g,tall?bark:[sienna,teak,bark][Math.floor(rand()*3)],p.x,(height-.13)/2,p.z,side?w:.128,height+.13,side?.128:w);
    if(tall)bar(g,edge,p.x,height-.095,p.z,side?w+.027:.155,.059,side?.155:w+.027);
  }
  for(const yy of [.22,.7]){
    const p=a.clone().lerp(b,.5);
    bar(g,sienna,p.x+(side?0:.094),h*yy,p.z+(side?.094:0),side?length+.1:.097,.114,side?.097:length+.1);
  }
}
function homestead(g,rand){
  const home=group(g,'Rumah_kandang',0,0,-1.83);
  hut(home,4.65,2.75,2.47);
  bar(home,bark,0,.55,0,4.87,.16,2.92);
  for(let j=-10;j<=10;j++) {
    bar(home,j%3===0?sienna:teak,j*.219,1.526,-1.343,.208,1.835,.115);
    if (Math.abs(j)>=3) bar(home,j%3===0?sienna:teak,j*.219,1.405,1.344,.204,1.56,.11);
  }
  for(const side of [-1,1]){
    for(let i=-5;i<=5;i++)bar(home,teak,side*2.3,1.48,i*.225,.086,1.726,.152);
    bar(home,sienna,side*.57,1.435,1.432,.117,1.68,.11);
    for(const y of [.86,1.82])bar(home,bark,side*1.48,y,1.423,1.76,.096,.078);
  }
  bar(home,bark,0,2.18,1.431,4.6,.107,.12);
  for(let i=0;i<6;i++)bar(home,teak,0,.565-i*.101,1.545+i*.179,.888,.098,.2);
  batch(home,'Kandang');
  fence(g,-4,-3.96,4,-3.96,1.05,rand);
  for (const k of [-1,1]){
    fence(g,4*k,-3.75,4*k,3.33,1.05,rand);
    fence(g,k*4,3.5,k*.9,3.5,1.05,rand);
  }
  for(const [x,z,a,m] of [[-2.6,.1,.4,pale],[1.44,1.26,-.75,teak],[-.7,2.38,2.6,charcoal],[2.71,-.78,1.7,pale],[.32,1.55,3.6,palm]]) {
    const hen=group(g,'Ayam',x,-.052,z);hen.rotation.y=a;
    for(const b of [-1,1]){
      round(hen,cane,b*.068,.094,0,.014,.196);
      bar(hen,cane,b*.068,.012,.038,.036,.024,.143);
      ell(hen,m,b*.111,.286,-.033,.082,.102,.15);
    }
    ell(hen,m,0,.276,0,.158,.154,.229);
    ell(hen,m,0,.433,.143,.087,.162,.094);
    ell(hen,red,0,.61,.158,.036,.054,.09);
    ell(hen,edge,0,.495,.258,.043,.036,.071);
    ell(hen,charcoal,0,.383,-.203,.091,.172,.076).rotation.x=-.67;
    for(const a of [-1,1])ell(hen,charcoal,a*.079,.526,.186,.014,.014,.014);
    batch(hen,'Ayam');
  }
  batch(g,'Pagar_kandang');
}
function workshop(g) {
  hut(g,5.7,3.75,3.18);
  for(let i=-12;i<=12;i++)bar(g,i%3?teak:sienna,i*.218,1.04,-1.863,.201,2.25,.096);
  const brick=mat('Tanah bakar','#984f33');
  bar(g,stone,-1.69,.29,-.52,1.46,.716,1.52);
  for(let i=0;i<4;i++){
    bar(g,brick,-1.69,.72+.171*i,-1.1,1.43,.159,.289);
    for(const k of [-1,1])bar(g,brick,-1.69+k*.584,.72+.171*i,-.41,.271,.159,1.07);
  }
  for(let i=0;i<9;i++)ell(g,charcoal,-2+.31*(i%3),.696,-.615+.239*Math.floor(i/3),.182,.128,.142);
  for(const b of [-1,1])for(const a of [-1,1])bar(g,bark,1.36+b*1.015,.397,-.67+a*.384,.151,.93,.128);
  bar(g,teak,1.36,.904,-.67,2.46,.156,1.044);
  for(let i=0;i<4;i++)bar(g,metal,1.56,1.019,-.99+i*.179,1.51,.078,.082);
  round(g,bark,-.49,.202,1.097,.397,.586,.35);
  round(g,metal,-.49,.594,1.097,.294,.202,.296);
  round(g,teak,1.91,.325,1.097,.456,.771,.46,18);
  for(const y of [.103,.577])hoop(g,metal,1.91,y,1.097,.462,.026);
  round(g,mat('Air tampungan','#436867',.31),1.91,.716,1.097,.404,.015);
  batch(g,'Pondok');
}
function canoe(g,x,z,yaw){
  const boat=group(g,'Perahu_kayu',x,-.12,z);boat.rotation.y=yaw;
  for(let i=0;i<17;i++){
    const k=(i-8)/8, w=.44*(1-.93*k*k), rise=.195*k*k;
    bar(boat,sienna,(i-8)*.318,.019+rise,0,.347,.108,w*2);
    for(const s of [-1,1]){
      const strake=bar(boat,teak,(i-8)*.318,.148+rise,s*w,.386,.298,.066);
      strake.rotation.y=s*k*.305;strake.rotation.x=s*.19;
      bar(boat,bark,(i-8)*.318,.299+rise,s*(w+.026),.38,.05,.075).rotation.y=s*k*.305;
    }
    if(Math.abs(i-8)%5===0)bar(boat,edge,(i-8)*.318,.211+rise,0,.264,.062,w*2);
  }
  batch(boat,'Perahu');
}


function scatterGrass(scene,rand){
  // A tuft is a fan of tapered blades. Instances reuse one geometry and no image textures.
  const xyz=[],tone=[],idx=[];
  for(let i=0;i<9;i++) {
    const a=i*2.39996,dx=Math.cos(a),dz=Math.sin(a),h=.5+rand()*.51;
    const x=dx*rand()*.183,z=dz*rand()*.183,w=.018+.017*rand(),lean=.108+rand()*.237;
    const p=xyz.length/3;
    for(const [t,s] of [[0,-1],[0,1],[.59,-1],[.59,1],[1,0]]){
      const k=lean*(.35*t+.65*t*t);
      xyz.push(x+dx*k-s*dz*w*(1-.48*t)+.056*t*t,h*t,z+dz*k+s*dx*w*(1-.48*t));
      const value=.35+t*.82;
      tone.push(value*.88,value,value*.74);
    }
    idx.push(p,p+1,p+2,p+1,p+3,p+2,p+2,p+3,p+4);
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(idx);
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tone,3));geo.computeVertexNormals();
  const grass=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const colors=['#597838','#48662d','#648339','#496e38','#34532a','#47632c'].map(x=>new T.Color(x));
  const points=[];
  const pads=[[-22,14,4.68,4.81],[3.61,10.39,1.94,2.24],[45,-.5,7.4,7.4],
    [20,19,4.68,4.73],[-30,24,3.89,2.83],[-2,-22.4,2.04,2.03],[26,-20,1.6,1.6],
    [21,-32,.85,.84],[-14.57,-39,2.07,4.7],[12.43,-39,2.07,4.7]];
  const blocked=(x,z)=>Math.abs(x+7.85)<2.73&&z>9.44 ||
    Math.abs(x)<34.7&&z>-16.52&&z<7.47 ||
    (z<-41.74&&z>-56.37)||pads.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
  for(let i=0;i<25000;i++){
    const x=rand()*118-58,z=rand()*113-67;
    if(blocked(x,z))continue;
    const field=.52+.14*Math.sin(x*.54+z*.2)+.13*Math.sin(z*.72)+.18*Math.sin(x*.24-z*.32);
    if (rand()>field+.22)continue;
    const tall=.20+field*.36+rand()*.218;
    points.push([x,z,tall]);
    if(field>.62 && !blocked(x+.26,z+.25))points.push([x+.26,z+.25,tall*.84]);
  }
  const clumps=new T.InstancedMesh(geo,grass,points.length);
  const o=new T.Object3D();
  points.forEach(([x,z,h],i)=>{
    o.position.set(x,-.066,z);o.scale.set(1.03+rand()*.65,h,1.03+rand()*.65);
    o.rotation.y=rand()*TAU;o.updateMatrix();
    clumps.setMatrixAt(i,o.matrix);
    clumps.setColorAt(i,colors[Math.floor(rand()*colors.length)]);
  });
  clumps.name='Rumput_rumpun';clumps.receiveShadow=true;clumps.castShadow=false;
  clumps.computeBoundingSphere();scene.add(clumps);
}
function forest(scene,rand){
  const woods=group(scene,'Pepohonan_tepi');
  const palette=['#23452d','#365c36','#4e7136','#3d6935','#557838','#2d5132'];
  const centers=[];
  for(let i=0;i<114;i++){
    const x=-122+rand()*244,z=-77-rand()*33;
    centers.push([x,z,6+rand()*16]);
  }
  for(const s of [-1,1])for(let i=0;i<58;i++){
    centers.push([s*(81+rand()*24),-39+rand()*115,5+rand()*13]);
  }
  // Leave both gables and the approach to the pavilion clear, including crown radii.
  centers.push([-42.2,25.4,10.5],[-51.4,30,8.1],[-53,-13.7,9.7],
    [32.1,29.1,8.35],[62.3,22.8,11.2],[34.5,-27.4,8.35],[49,-15.7,8.2]);
  const canopy=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:1,flatShading:true}),centers.length*7);
  const o=new T.Object3D();let index=0;
  for(const [x,z,h] of centers){
    round(woods,bark,x,h*.42-.122,z,.041*h,h*.84,.014*h,8);
    for(let j=0;j<7;j++){
      const a=j*2.4,r=j===0?0:h*(.12+rand()*.154);
      const dx=r*Math.cos(a),dz=r*Math.sin(a),dy=j===0?.94:.61+rand()*.248;
      if(j>0&&h>9)brace(woods,bark,v(x,h*.44,z),v(x+dx,h*dy,z+dz),.017*h);
      o.position.set(x+dx,h*dy,z+dz);
      o.scale.set(h*(.196+rand()*.113),h*(.14+rand()*.113),h*(.18+rand()*.114));
      o.rotation.set(rand()*.23,a,rand()*.25);o.updateMatrix();
      canopy.setMatrixAt(index,o.matrix);
      canopy.setColorAt(index++,new T.Color(palette[Math.floor(rand()*palette.length)]));
    }
  }
  batch(woods,'Hutan');woods.children.forEach(o=>o.castShadow=false);woods.add(canopy);
  canopy.castShadow=canopy.receiveShadow=true;
  canopy.name='Tajuk';
}
function undergrowth(scene,rand) {
  const blades=[],cols=[];
  const base=new T.Color('#162e18');
  const bushes=[[-33,9],[-28,12.8],[-14,9.6],[-13,12],[-4,8.9],[6.4,10],[11,8.25],[18,9.2],[28,8.6],[38,15.6],
    [-32,19],[-35,25],[25,15],[15,22.3],[26,23.6],[27,24.5],[32,26],[-16,31],[9.4,28.1],[-5,35.9],[-13,35.4],
    [-22,-39.6],[-10,-39.4],[7,-40],[17,-39],[27,-40],[38,-38],[4,-19],[32,-18.6],[-27.6,-22]];
  for(const [x,z] of bushes)for(let j=0;j<9;j++){
    const cx=x+(rand()-.5)*3,cz=z+(rand()-.5)*2.4,scale=.67+rand()*1.04;
    const c=new T.Color(['#497635','#6c8a36','#305e2f','#465e25','#729342','#794735'][Math.floor(rand()*6)]);
    for(let i=0;i<11;i++){
      const a=i*2.4+rand()*.2, r=scale*(.43+rand()*.53),h=scale*(.36+rand()*.83);
      const top=v(Math.cos(a),0,Math.sin(a)),side=v(-top.z,0,top.x);
      const leaf=(t,s)=>v(cx,-.078,cz).addScaledVector(top,t*r)
        .addScaledVector(side,s*Math.sin(t*Math.PI)*scale*.119)
        .addScaledVector(v(0,1,0),h*(1.75*t-t*t)-Math.abs(s)*.066*Math.sin(Math.PI*t));
      for (let k=0;k<4;k++)for(const s of [-1,1]){
        const t=k/4,u=(k+1)/4;
        for(const [p,b] of [[t,0],[t,s],[u,0],[u,0],[t,s],[u,s]]){
          blades.push(...leaf(p,b).toArray());cols.push(...base.clone().lerp(c,.22+.74*p).multiplyScalar(b===0?1.22:.95).toArray());
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(blades,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
  const clump=mesh(scene,geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0);
  clump.name='Semak_tepi';clump.castShadow=false;
}
export function decorateYard(scene,register,obstacles,environment){
  const rand=randSource(10667);
  const proxy=(x,z,w,d,h=2.55)=>{
    const o=bar(scene,bark,x,h/2-.07,z,w,h,d);
    o.visible=false;o.userData.outdoor=true;o.name='Batas_luar';obstacles.push(o);
  };
  const base=group(scene,'Penyambung');
  for(const x of [-6.48,-9.18])bar(base,bark,x,.115,11.79,.48,.41,.51);
  bar(base,sienna,-7.81,.098,12.13,3.01,.338,.85);
  bar(base,teak,-7.81,.305,12.07,3.06,.082,.892);
  for(const z of [-42.04,-56.06])bar(base,soil,0,-.32,z,340,.526,.45);
  batch(base,'Pijakan');
  const paddock=group(scene,'Kandang_ternak',20,0,19);
  homestead(paddock,rand);
  register(paddock,'farm');proxy(20,17.17,4.86,2.95);
  const forge=group(scene,'Tempat_pandai_besi',-30,0,24);
  workshop(forge);register(forge,'forge');
  for(const side of [-1,1]){
    proxy(20+side*4,18.8,.18,7.5);
    proxy(20+side*2.45,22.5,3.1,.18);
    for(const end of [-1,1])proxy(-30+side*2.85,24+end*1.875,.24,.24);
  }
  proxy(20,15.04,8,.18);
  proxy(-30.49,25.097,.76,.76);
  proxy(-28.09,25.097,.9,.9);
  proxy(-30,22.13,5.86,.26);proxy(-31.69,23.48,1.46,1.59);proxy(-28.6,23.32,2.5,1.26);
  const boundary=group(scene,'Bakota');
  for(const [x,X] of [[-57,-10.76],[-4.94,56]]){
    fence(boundary,x,34.5,X,34.5,2.08,rand,true);
    proxy((x+X)/2,34.5,X-x,.33);
  }
  for(const x of [-57,56]){
    fence(boundary,x,-39.8,x,34.2,2.08,rand,true);
    proxy(x,-2.8,.29,74.4);
  }
  for(const x of [-10.71,-4.99]){
    bar(boundary,bark,x,1.86,34.5,.446,3.884,.399);
    for(const y of [.443,2.802,3.37])bar(boundary,edge,x,y,34.5,.476,.101,.453);
  }
  bar(boundary,teak,-7.85,3.55,34.5,6.77,.34,.336);
  bar(boundary,bark,-7.85,3.79,34.5,7.01,.14,.536);
  batch(boundary,'Bakota');register(boundary,'fence');
  const original=environment.getObjectByName('Dermaga_Lanting');
  const landing=original.clone();landing.name='Lanting_kedua';
  environment.add(landing);
  landing.position.x+=27;register(landing,'river');
  const ties=group(scene,'Penghubung_lanting');
  for (const x of [-14.57,12.43]){
    // Two continuous joists support the narrow gangway, including the last span.
    for (const side of [-1,1]){
      bar(ties,bark,x+side*.54,.369,-39.338,.147,.153,5.806);
      brace(ties,bark,v(x+.54*side,.088,-42.76),v(x+.54*side,.347,-42.07),.127);
    }
    bar(ties,teak,x,.304,-42.36,1.425,.107,.368);
    bar(ties,bark,x,.274,-36.274,1.4,.118,.411);
    bar(ties,teak,x,.109,-35.879,1.407,.113,.391);
    for(const side of [-1,1])brace(ties,bark,v(x+side*.5,-.097,-35.76),v(x+side*.5,.393,-36.63),.129);
  }
  batch(ties,'Tumpuan_lanting');register(ties,'river');
  canoe(scene,7.78,-46.24,-.47);
  canoe(scene,-11.71,-45.22,1.27);
  for(const obj of scene.children.filter(o=>o.name==='Perahu_kayu'))register(obj,'river');
  scatterGrass(scene,rand);forest(scene,rand);undergrowth(scene,rand);
}


