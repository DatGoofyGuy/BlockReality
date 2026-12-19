// Untested draft of the Add-object picker (reference only; not wired in).
// Scene-tab button used: h('button',{className:'on',textContent:'＋ Add object',onclick:addObjectUI})
// Code-tab Upload Sound used: onclick:()=>{tab='sounds';showTab(1);uploadSound()}
/* ---- Add object picker: full-screen list with live 3D previews ---- */
var OBJD={Cube:'A solid box. Good for walls, crates and platforms.',Ball:'A low-poly sphere.',Cone:'A cone with the point up.',Cylinder:'A short column or barrel.',Tree:'A trunk with a leafy cone on top.',Ground:'A big flat floor, 24 by 24 units.',Coin:'A thin gold token to collect.'},PV=null,PVS=240;
function pvInit(){if(PV)return PV;if(PV===false)throw new Error('no webgl');try{var r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setSize(PVS,PVS,false);r.setClearColor(0x000000,0);var sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x445566,.95));var dl=new THREE.DirectionalLight(0xffffff,.85);dl.position.set(3,5,4);sc.add(dl);PV={r:r,sc:sc,cam:new THREE.PerspectiveCamera(38,1,.01,200),m:{},cur:null};return PV}catch(x){PV=false;throw x}}
function pvModel(k){var V=pvInit();if(V.m[k])return V.m[k];var g=makeObj(mkO(k));g.position.set(0,0,0);g.rotation.set(0,0,0);g.updateMatrixWorld(true);var box=new THREE.Box3().setFromObject(g),c=box.getCenter(new THREE.Vector3()),rad=box.getSize(new THREE.Vector3()).length()/2||1,pivot=new THREE.Group();g.position.set(-c.x,-c.y,-c.z);pivot.add(g);return V.m[k]={pivot:pivot,rad:rad}}
function pvFrame(k,ang,cv){var V=pvInit(),m=pvModel(k);if(V.cur!==m.pivot){if(V.cur)V.sc.remove(V.cur);V.sc.add(m.pivot);V.cur=m.pivot}m.pivot.rotation.y=ang;V.cam.position.set(0,m.rad*.85,m.rad*3.1);V.cam.lookAt(new THREE.Vector3(0,0,0));V.r.render(V.sc,V.cam);var c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.drawImage(V.r.domElement,0,0,cv.width,cv.height)}
function pvFallback(cv,k){var c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.fillStyle='#16a34a';c.beginPath();c.arc(cv.width/2,cv.height/2,cv.width*.32,0,7);c.fill();c.fillStyle='#fff';c.font='bold '+cv.width*.3+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(k[0],cv.width/2,cv.height/2+4)}
function addObjectUI(){var m=h('div',{className:'ov'}),loops={},esc=e=>{if(e.code==='Escape')close()},close=()=>{Object.keys(loops).forEach(k=>cancelAnimationFrame(loops[k]));loops={};removeEventListener('keydown',esc);m.remove()};
var cards=Object.keys(OBJ).map(k=>{var cv=h('canvas',{className:'pvc',width:PVS,height:PVS}),ang=.65,run=0,draw=()=>{try{pvFrame(k,ang,cv)}catch(x){pvFallback(cv,k)}},
start=()=>{if(run)return;run=1;var t0=performance.now(),a0=ang;(function tick(now){if(!run)return;ang=a0+(now-t0)/1000*.7;draw();loops[k]=requestAnimationFrame(tick)})(t0)},
stop=()=>{run=0;cancelAnimationFrame(loops[k]);ang=.65;draw()};setTimeout(draw,0);
return h('button',{className:'pcard',onclick:()=>{close();var o=mkO(k);P.objects.push(o);selo(o.id)},onpointerenter:start,onpointerleave:stop,onfocus:start,onblur:stop},cv,h('b',{textContent:k}),h('span',{className:'mu',textContent:OBJD[k]||''}))}),
imp=h('button',{className:'pcard imp',onclick:()=>{close();pickFile('.glb,.obj',importModel)}},h('div',{className:'pci',textContent:'⇪'}),h('b',{textContent:'Import 3D model'}),h('span',{className:'mu',textContent:'.glb or .obj. Imported models are locked: you can move, rotate and resize them, but not edit their points.'}));
m.append(h('div',{className:'card wide'},h('b',{textContent:'Add an object'}),h('div',{className:'mu',textContent:'Hover over a shape to spin it in 3D. Click one to place it in the scene. Esc closes this.'}),h('div',{className:'pgrid'},cards,imp),h('div',{},h('button',{textContent:'Close',onclick:close}))));
m.onclick=ev=>{if(ev.target===m)close()};addEventListener('keydown',esc);document.body.append(m)}

/* CSS used:
.card.wide{width:min(1100px,96vw);margin:3vh auto;max-height:94vh}.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:12px;overflow:auto;padding:4px}
.pcard{display:flex;flex-direction:column;align-items:center;gap:5px;padding:12px 10px;border:1px solid var(--bd);border-radius:12px;background:var(--pn);text-align:center;cursor:pointer}.pcard:hover,.pcard:focus-visible{border-color:var(--ac);box-shadow:0 8px 18px #0003}
.pcard b{font-size:14px}.pcard .mu{font-size:11px;padding:0}.pvc{width:150px;height:150px;border-radius:10px;background:radial-gradient(circle at 50% 40%,var(--hl),transparent 72%);transition:box-shadow .15s}.pcard:hover .pvc{box-shadow:inset 0 0 0 2px var(--ac)}
.pcard.imp .pci{width:150px;height:150px;display:flex;align-items:center;justify-content:center;font-size:64px;color:var(--ac);border:2px dashed var(--bd);border-radius:10px}
*/
