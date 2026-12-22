var D=Math.PI/180,MODELS={};
function b64buf(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
function mnorm(pos,col){var mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],i,k;for(i=0;i<pos.length;i+=3)for(k=0;k<3;k++){var v=pos[i+k];if(v<mn[k])mn[k]=v;if(v>mx[k])mx[k]=v}
var s=1/(Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])||1),c=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2],p=new Float32Array(pos.length);for(i=0;i<pos.length;i+=3)for(k=0;k<3;k++)p[i+k]=(pos[i+k]-c[k])*s;return{pos:p,col:new Float32Array(col)}}
function objParse(t){var V=[],C=[],pos=[],col=[],cur=[.8,.8,.8],mat={};
function mcol(n){if(!mat[n]){var h=0,i;for(i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;var hue=(h%360)/60,c=.55,x=c*(1-Math.abs(hue%2-1)),r=[[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(hue)%6];mat[n]=[r[0]+.3,r[1]+.3,r[2]+.3]}return mat[n]}
t.split('\n').forEach(function(l){var p=l.trim().split(/\s+/);if(p[0]==='v'){V.push([+p[1],+p[2],+p[3]]);C.push(p.length>=7?[+p[4],+p[5],+p[6]]:null)}else if(p[0]==='usemtl')cur=mcol(p[1]||'');
else if(p[0]==='f'){var ix=p.slice(1).map(function(s){var n=parseInt(s.split('/')[0]);return n<0?V.length+n:n-1});for(var i=1;i<ix.length-1;i++){var tri=[ix[0],ix[i],ix[i+1]];if(tri.every(function(j){return V[j]}))tri.forEach(function(j){var v=V[j],c=C[j]||cur;pos.push(v[0],v[1],v[2]);col.push(c[0],c[1],c[2])})}}});return{pos:pos,col:col}}
function glbParse(buf){var dv=new DataView(buf);if(dv.getUint32(0,true)!==0x46546C67)throw new Error('not a GLB');var off=12,json,bin;
while(off+8<=buf.byteLength){var cl=dv.getUint32(off,true),ct=dv.getUint32(off+4,true);if(ct===0x4E4F534A)json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off+8,cl)));else if(ct===0x004E4942)bin=buf.slice(off+8,off+8+cl);off+=8+cl}
var bd=new DataView(bin||new ArrayBuffer(0)),G={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'},Z={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
function acc(i){var a=json.accessors[i],bv=json.bufferViews[a.bufferView],n=N[a.type],sz=Z[a.componentType],st=bv.byteStride||n*sz,b0=(bv.byteOffset||0)+(a.byteOffset||0),o=new Float32Array(a.count*n);for(var k=0;k<a.count;k++)for(var j=0;j<n;j++)o[k*n+j]=bd[G[a.componentType]](b0+k*st+j*sz,true);return o}
function mmul(a,b){var o=new Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function trs(t,q,s){var x=q[0],y=q[1],z=q[2],w=q[3],xx=x*x,yy=y*y,zz=z*z,xy=x*y,xz=x*z,yz=y*z,wx=w*x,wy=w*y,wz=w*z;return[(1-2*(yy+zz))*s[0],2*(xy+wz)*s[0],2*(xz-wy)*s[0],0,2*(xy-wz)*s[1],(1-2*(xx+zz))*s[1],2*(yz+wx)*s[1],0,2*(xz+wy)*s[2],2*(yz-wx)*s[2],(1-2*(xx+yy))*s[2],0,t[0],t[1],t[2],1]}
var pos=[],col=[];
function prim(p,M){if(p.mode!=null&&p.mode!==4)return;if(p.attributes.POSITION==null)return;var P=acc(p.attributes.POSITION),I=p.indices!=null?acc(p.indices):null,n=I?I.length:P.length/3,c=[.8,.8,.8],m=p.material!=null&&json.materials&&json.materials[p.material];
if(m&&m.pbrMetallicRoughness&&m.pbrMetallicRoughness.baseColorFactor)c=m.pbrMetallicRoughness.baseColorFactor.slice(0,3).map(function(v){return Math.pow(v,1/2.2)});
for(var i=0;i<n;i++){var j=I?I[i]:i,x=P[j*3],y=P[j*3+1],z=P[j*3+2];pos.push(M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]);col.push(c[0],c[1],c[2])}}
function node(i,PM){var nd=json.nodes[i],M=mmul(PM,nd.matrix||trs(nd.translation||[0,0,0],nd.rotation||[0,0,0,1],nd.scale||[1,1,1]));if(nd.mesh!=null)json.meshes[nd.mesh].primitives.forEach(function(p){prim(p,M)});(nd.children||[]).forEach(function(c){node(c,M)})}
var I4=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],sc=json.scenes&&json.scenes[json.scene||0];
if(sc)sc.nodes.forEach(function(n){node(n,I4)});else(json.meshes||[]).forEach(function(m){m.primitives.forEach(function(p){prim(p,I4)})});return{pos:pos,col:col}}
function parseModel(ext,buf){ext=String(ext).toLowerCase();var r=ext==='glb'?glbParse(buf):objParse(new TextDecoder().decode(buf));return r.pos.length?mnorm(r.pos,r.col):null}
function impGeo(id){var md=MODELS[id],g;if(md){g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(md.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(md.col,3));g.computeVertexNormals();return g}
var h='#999999';return geoOf({v:[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]],f:[[0,1,2,h],[0,2,3,h],[4,6,5,h],[4,7,6,h],[0,4,5,h],[0,5,1,h],[2,6,7,h],[2,7,3,h],[0,3,7,h],[0,7,4,h],[1,5,6,h],[1,6,2,h]]})}
function geoOf(m){var pos=[],col=[],c=new THREE.Color();m.f.forEach(function(f){c.set(f[3]);for(var i=0;i<3;i++){var p=m.v[f[i]];pos.push(p[0],p[1],p[2]);col.push(c.r,c.g,c.b)}});var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
function place(g,o){g.position.fromArray(o.p);g.rotation.set(o.r[0]*D,o.r[1]*D,o.r[2]*D);g.scale.fromArray(o.s)}
function makeObj(o){var g=new THREE.Group();g.add(new THREE.Mesh(o.imp?impGeo(o.imp):geoOf(o.m),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,flatShading:true,side:THREE.DoubleSide})));g.userData.id=o.id;place(g,o);return g}
function setupScene(sc,P){sc.background=new THREE.Color(P.sky);sc.add(new THREE.HemisphereLight(0xffffff,0x445566,.9));var d=new THREE.DirectionalLight(0xffffff,.8);d.position.set(5,10,4);sc.add(d)}
/* operators shared by the game and the editor's value bubbles: q(i) is arg i's value, b(i) its truth */
function opVal(x,q,b){var a=x.a||[];switch(x.r){case'and':return b(0)&&b(1);case'or':return b(0)||b(1);case'not':return !b(0);case'gt':return cmp(q(0),'>',q(1));case'lt':return cmp(q(0),'<',q(1));case'eq':return cmp(q(0),'=',q(1));case'ge':return cmp(q(0),'>=',q(1));case'le':return cmp(q(0),'<=',q(1));case'ne':return cmp(q(0),'!=',q(1));
case'math':var mx=+q(0)||0,my=+q(2)||0,mo=a[1];return mo==='+'?mx+my:mo==='-'?mx-my:mo==='*'?mx*my:(my?mx/my:0);
case'mathop':var v=+q(1)||0,o=a[0],r=o==='abs'?Math.abs(v):o==='floor'?Math.floor(v):o==='ceiling'?Math.ceil(v):o==='sqrt'?Math.sqrt(v):o==='sin'?+Math.sin(v*D).toFixed(10):o==='cos'?+Math.cos(v*D).toFixed(10):o==='tan'?((v%360+360)%360===90?Infinity:(v%360+360)%360===270?-Infinity:+Math.tan(v*D).toFixed(10)):o==='asin'?Math.asin(v)/D:o==='acos'?Math.acos(v)/D:o==='atan'?Math.atan(v)/D:o==='ln'?Math.log(v):o==='log'?Math.log(v)/Math.LN10:o==='e ^'?Math.exp(v):o==='10 ^'?Math.pow(10,v):0;return isFinite(r)?r:0;
case'rand':var lo=+q(0)||0,hi=+q(1)||0;if(lo>hi){var t=lo;lo=hi;hi=t}return lo%1===0&&hi%1===0?lo+Math.floor(Math.random()*(hi-lo+1)):lo+Math.random()*(hi-lo)}return 0}
/* compares like Scratch: as numbers when both are numbers, otherwise as text ignoring case */
function cmp(x,o,y){var a=Number(x),b=Number(y),ws=function(v){return v==null||typeof v==='string'&&!v.trim()},d;if(ws(x))a=NaN;if(ws(y))b=NaN;
if(isNaN(a)||isNaN(b)){var s=String(x).toLowerCase(),t=String(y).toLowerCase();d=s<t?-1:s>t?1:0}else d=a===b?0:a<b?-1:1;return o==='>'?d>0:o==='<'?d<0:o==='>='?d>=0:o==='<='?d<=0:o==='!='?d!==0:d===0}
/* ---- physics (cannon.js, loaded only for projects that use it), shared by the game and the editor ----
   o.phys holds only the settings the user changed; physOf fills in the rest. Names follow Unity's Rigidbody. */
function physOf(o){var e=o.id==='lhand'||o.id==='rhand',d={rb:false,mass:1,grav:true,kin:false,col:e?'none':'box',bounce:0,fric:.6,drag:0,adrag:.05,fp:[0,0,0],fr:[0,0,0]},p=o.phys||{},k;for(k in p)d[k]=p[k];if(e)d.rb=false;return d}
function physUsed(P){return P.scenes.some(function(s){return s.objects.some(function(o){return o.phys&&o.phys.rb})})}
function PhysWorld(P){var C=window.CANNON,W=new C.World(),L=[],FIX=1/120,acc=0,hit={},sn=0,G=P.phys&&P.phys.g!=null&&P.phys.g!==''?+P.phys.g||0:9.81,v=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
W.gravity.set(0,-G,0);W.broadphase=new C.NaiveBroadphase();W.solver.iterations=10;W.defaultContactMaterial.contactEquationRelaxation=W.defaultContactMaterial.frictionEquationRelaxation=6;
function wt(g){g.updateMatrixWorld(true);g.getWorldPosition(v);g.getWorldQuaternion(q);g.getWorldScale(s)}
function build(it){var ob=it.ob,c=it.c,g=ob.g,m=g.children[0];wt(g);it.s=s.toArray();if(!m||!m.geometry)return null;var gb=m.geometry;if(!gb.boundingBox)gb.computeBoundingBox();
var mn=gb.boundingBox.min,mx=gb.boundingBox.max,he=[0,1,2].map(function(k){return Math.abs((mx.getComponent(k)-mn.getComponent(k))*s.getComponent(k))/2}),ce=[0,1,2].map(function(k){return(mx.getComponent(k)+mn.getComponent(k))/2*s.getComponent(k)});
if(he[1]<.05){ce[1]-=.25-he[1];he[1]=.25}he[0]=Math.max(he[0],.05);he[2]=Math.max(he[2],.05);
var dyn=c.rb&&!c.kin,b=new C.Body({mass:dyn?Math.max(.001,+c.mass||1):0,type:dyn?C.Body.DYNAMIC:C.Body.KINEMATIC,linearDamping:Math.min(.999,1-Math.exp(-Math.max(0,+c.drag||0))),angularDamping:Math.min(.999,1-Math.exp(-Math.max(0,+c.adrag||0)))});
b.material=new C.Material();b.material.friction=Math.sqrt(Math.max(0,Math.min(1,+c.fric||0)));b.material.restitution=Math.sqrt(Math.max(0,Math.min(1,+c.bounce||0)));
b.addShape(c.col==='sphere'?new C.Sphere(Math.max(he[0],he[1],he[2])):new C.Box(new C.Vec3(he[0],he[1],he[2])),new C.Vec3(ce[0],ce[1],ce[2]));
b.position.set(v.x,v.y,v.z);b.quaternion.set(q.x,q.y,q.z,q.w);b.allowSleep=false;W.addBody(b);it.dyn=dyn;it.at=v.toArray();it.aq=q.toArray();it.fix=v.toArray();return b}
function add(ob){if(ob.isHead||!ob.o.p)return;var c=physOf(ob.o);if(c.col==='none')return;var it={ob:ob,c:c};it.b=build(it);if(it.b)L.push(it)}
function clear(){L.forEach(function(it){W.removeBody(it.b)});L=[];acc=0}
function step(dt){L=L.filter(function(it){if(it.ob.dead){W.removeBody(it.b);return false}return true});
L.forEach(function(it){var b=it.b,g=it.ob.g;b.collisionResponse=g.visible;wt(g);
if(s.toArray().some(function(x,k){return Math.abs(x-it.s[k])>1e-6})){var lv=b.velocity.clone(),av=b.angularVelocity.clone();W.removeBody(b);b=it.b=build(it);b.velocity.copy(lv);b.angularVelocity.copy(av);return}
var moved=v.toArray().some(function(x,k){return Math.abs(x-it.at[k])>1e-7})||q.toArray().some(function(x,k){return Math.abs(x-it.aq[k])>1e-7});
if(it.dyn){if(moved){b.position.set(v.x,v.y,v.z);b.quaternion.set(q.x,q.y,q.z,q.w);it.fix=v.toArray()}}
else{var far=v.distanceTo(new THREE.Vector3(b.position.x,b.position.y,b.position.z))>2;if(dt>0&&!far)b.velocity.set((v.x-b.position.x)/dt,(v.y-b.position.y)/dt,(v.z-b.position.z)/dt);else b.velocity.set(0,0,0);it.go=v.toArray();b.quaternion.set(q.x,q.y,q.z,q.w)}});
acc+=dt;var n=0;while(acc>=FIX&&n<8){L.forEach(function(it){if(it.dyn&&!it.c.grav)it.b.force.y+=it.b.mass*G});W.step(FIX);acc-=FIX;n++;sn++;W.contacts.forEach(function(e){if(e.enabled!==false){hit[e.bi.id]=sn;hit[e.bj.id]=sn}});
L.forEach(function(it){if(!it.dyn)return;var b=it.b;for(var k=0;k<3;k++){var a='xyz'[k];if(it.c.fp[k]){b.position[a]=it.fix[k];b.velocity[a]=0}if(it.c.fr[k])b.angularVelocity[a]=0}})}if(n===8)acc=0;
L.forEach(function(it){var b=it.b,g=it.ob.g;if(it.dyn){g.position.set(b.position.x,b.position.y,b.position.z);g.quaternion.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w);it.at=g.position.toArray();it.aq=g.quaternion.toArray()}
else{b.position.set(it.go[0],it.go[1],it.go[2]);it.at=it.go}})}
function get(ob){for(var i=0;i<L.length;i++)if(L[i].ob===ob)return L[i];return null}
return{add:add,clear:clear,step:step,world:W,list:function(){return L},get:get,touching:function(ob){var it=get(ob);return!!(it&&hit[it.b.id]&&sn-hit[it.b.id]<6)},setG:function(g){G=+g||0;W.gravity.set(0,-G,0)}}}
/* ---- UI screens: drawn the same way in the editor and the game. S = {w,h,els}; txt formats {variables}; img(id) gives a loaded image or null ---- */
function uiFont(e){return 'bold '+(+e.z||20)+'px sans-serif'}
function uiBox(x,e,txt){if(e.k==='text'){x.font=uiFont(e);var ls=String(txt?txt(e.t):e.t).split('\n'),w=0;ls.forEach(function(l){w=Math.max(w,x.measureText(l).width)});return{x:e.x,y:e.y,w:Math.max(8,w),h:(+e.z||20)*1.2*ls.length}}return{x:e.x,y:e.y,w:e.w,h:e.h}}
function uiRR(x,a,b,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function uiShade(c,f){var m=/^#?([0-9a-f]{6})$/i.exec(c||'');if(!m)return c;var n=parseInt(m[1],16),k=function(v){return Math.max(0,Math.min(255,Math.round(f>0?v+(255-v)*f:v*(1+f))))};return'rgb('+k(n>>16)+','+k(n>>8&255)+','+k(n&255)+')'}
function uiDraw(x,S,txt,img,hov,pr,ed){x.clearRect(0,0,S.w,S.h);(S.els||[]).forEach(function(e){if(e.hid&&!ed)return;x.globalAlpha=(e.o==null?1:+e.o)*(e.hid?.35:1);x.fillStyle=e.c||'#fff';
if(e.k==='rect')x.fillRect(e.x,e.y,e.w,e.h);else if(e.k==='circle'){x.beginPath();x.ellipse(e.x+e.w/2,e.y+e.h/2,Math.abs(e.w/2),Math.abs(e.h/2),0,0,7);x.fill()}
else if(e.k==='text'){x.font=uiFont(e);x.textBaseline='top';String(txt(e.t)).split('\n').forEach(function(l,i){x.fillText(l,e.x,e.y+i*(+e.z||20)*1.2)})}
else if(e.k==='button'){x.fillStyle=uiShade(e.c,pr===e.id?-.25:hov===e.id?.18:0);uiRR(x,e.x,e.y,e.w,e.h,e.rr==null?10:+e.rr);x.fill();x.fillStyle=e.tc||'#fff';x.font=uiFont(e);x.textAlign='center';x.textBaseline='middle';x.fillText(String(txt(e.t)),e.x+e.w/2,e.y+e.h/2+(pr===e.id?1:0));x.textAlign='left'}
else if(e.k==='img'){var im=e.a&&img(e.a);if(im)x.drawImage(im,e.x,e.y,e.w,e.h);else if(ed){x.globalAlpha*=.6;x.strokeStyle='#888';x.setLineDash([5,4]);x.strokeRect(e.x+.5,e.y+.5,e.w-1,e.h-1);x.setLineDash([]);x.fillStyle='#888';x.font='14px sans-serif';x.textBaseline='middle';x.fillText(e.a?'loading…':'no image',e.x+8,e.y+e.h/2)}}});x.globalAlpha=1}
function uiHitEl(S,px,py,btn){for(var i=S.els.length-1;i>=0;i--){var e=S.els[i];if(e.hid||(btn&&e.k!=='button'))continue;if(px>=Math.min(e.x,e.x+e.w)&&px<=Math.max(e.x,e.x+e.w)&&py>=Math.min(e.y,e.y+e.h)&&py<=Math.max(e.y,e.y+e.h))return e}return null}
function imgMime(ext){ext=String(ext).toLowerCase();return ext==='svg'?'image/svg+xml':ext==='png'?'image/png':ext==='gif'?'image/gif':ext==='webp'?'image/webp':'image/jpeg'}
function Game(P,el,assets){
var R=new THREE.WebGLRenderer({antialias:true});R.xr.enabled=true;R.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(R.domElement);var cv=R.domElement;cv.style.cssText='width:100%;height:100%;display:block;touch-action:none';
if(getComputedStyle(el).position==='static')el.style.position='relative';
var sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.05,200),rig=new THREE.Group();cam.position.y=1.6;rig.add(cam);sc.add(rig);setupScene(sc,P);
var HATS={start:1,boot:1,whenb:1,recv:1,whenui:1},DT=0,tm=0,say={t:"",u:0},V={},O={},T=[],ck=new THREE.Clock(),rt0=performance.now(),K={},wp=new THREE.Vector3(),yaw=0,pit=0,dn=null,ac;
function fmt(s){return String(s).replace(/\{([^{}]+)\}/g,function(m,k){return V[k]==null?0:V[k]})}
var hc=document.createElement('canvas');hc.width=512;hc.height=256;var hx=hc.getContext('2d'),ht=new THREE.CanvasTexture(hc),hud=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.6),new THREE.MeshBasicMaterial({map:ht,transparent:true,depthTest:false})),hs=null;hud.position.z=-1;hud.renderOrder=99;cam.add(hud);
var US=[],IM={},uhov=null,upr=null;
function imOf(id){if(IM[id]!==undefined)return IM[id]&&IM[id].complete&&IM[id].naturalWidth?IM[id]:null;IM[id]=null;var a=(P.assets||[]).find(function(x){return x.id===id});if(!a||!SA[id])return null;var im=new Image();im.onload=function(){US.forEach(function(u){u.key=null})};im.src=URL.createObjectURL(new Blob([SA[id]],{type:imgMime(a.ext)}));IM[id]=im;return null}
function uiClear(){US.forEach(function(u){u.mesh.parent&&u.mesh.parent.remove(u.mesh);u.mesh.geometry.dispose();u.tex.dispose();u.mesh.material.dispose()});US=[]}
function uiLoad(S){uiClear();(JSON.parse(JSON.stringify(S.ui||[]))).forEach(function(s,i){var c=document.createElement('canvas');c.width=s.w||512;c.height=s.h||256;var t=new THREE.CanvasTexture(c),hudm=s.mode!=='panel',W=hudm?c.width*1.2/512:(+s.pw||1.2),m=new THREE.Mesh(new THREE.PlaneGeometry(W,W*c.height/c.width),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:!hudm,side:THREE.DoubleSide}));
if(hudm){m.position.z=-1;m.renderOrder=90+i;cam.add(m)}else{var p=s.p||[0,1.5,-3];m.position.set(+p[0]||0,+p[1]||0,+p[2]||0);m.rotation.y=(+s.ry||0)*D;sc.add(m)}s.vis=s.vis==null?1:s.vis;US.push({S:s,cv:c,x:c.getContext('2d'),tex:t,mesh:m,key:null})})}
function scrOf(id){for(var i=0;i<US.length;i++)if(US[i].S.id===id)return US[i];return null}
function elOf(id){for(var i=0;i<US.length;i++){var e=US[i].S.els.find(function(x){return x.id===id});if(e)return e}return null}
function uiHit(rc){var b=null,d=1e9;US.forEach(function(u){if(!u.S.vis)return;var h=rc.intersectObject(u.mesh,false)[0];if(!h||!h.uv)return;var e=uiHitEl(u.S,h.uv.x*u.cv.width,(1-h.uv.y)*u.cv.height,1);if(!e)return;var dd=u.S.mode==='panel'?h.distance:-1e3+(-u.mesh.renderOrder);if(dd<d){d=dd;b=e}});return b}
function uiRays(){var rs=[];if(R.xr.isPresenting)CT.forEach(function(c){rs.push(ctlRay(c))});else if(ptr.ok){var rc=new THREE.Raycaster();rc.setFromCamera({x:ptr.x,y:ptr.y},cam);rs.push(rc)}return rs}
function uiClick(e){if(!e)return;OB.forEach(function(ob){if(!ob.dead)ob.sx.forEach(function(s){s.h==='whenui'&&s.a[0]===e.id&&spawn(ob,s)})})}
function drawUI(){var hv=null;uiRays().some(function(rc){return hv=uiHit(rc)});uhov=hv?hv.id:null;US.forEach(function(u){u.mesh.visible=!!u.S.vis;if(!u.S.vis)return;var tx=u.S.els.map(function(e){return e.t!=null?fmt(e.t):''}).join('\u0001'),k=JSON.stringify(u.S.els)+tx+uhov+upr;if(k===u.key)return;u.key=k;uiDraw(u.x,u.S,fmt,imOf,uhov,upr);u.tex.needsUpdate=true})}
function drawHud(){var sy=say.u>0?fmt(say.t):'',s='#'+sy;if(s===hs)return;hs=s;hx.clearRect(0,0,512,256);if(sy){hx.font='bold 26px sans-serif';hx.textAlign='center';hx.textBaseline='bottom';hx.lineWidth=5;hx.strokeStyle='#000';hx.fillStyle='#fff';hx.strokeText(sy,256,246);hx.fillText(sy,256,246);hx.textAlign='left'}ht.needsUpdate=true}
function beep(f,d){try{actx();var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.1;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+(d||.15))}catch(e){}}
function rbOf(ob){var it=PW&&PW.get(ob);return it&&it.dyn?it:null}
function dist(ob){cam.getWorldPosition(wp);return ob.g.position.distanceTo(wp)}
function val(x,ob){if(!x||typeof x!=='object')return x;var a=x.a||[],q=function(i){return val(a[i],ob)};switch(x.r){
case'var':return V[a[0]]==null?0:V[a[0]];case'dist':return dist(ob);case'x':return ob.g.position.x;case'y':return ob.g.position.y;case'z':return ob.g.position.z;case'timer':return tm;case'vel':var vi=rbOf(ob);return vi?vi.b.velocity[a[0]==='y'?'y':a[0]==='z'?'z':'x']:0;case'speed':var vi=rbOf(ob);return vi?vi.b.velocity.length():0;case'touching':return !!(PW&&PW.touching(ob));case'invr':return !!R.xr.isPresenting;case'btndown':return upr!=null&&upr===a[0];case'elget':var ue=elOf(a[1]);if(!ue)return 0;var pk=a[0];if(pk==='text')return ue.t==null?'':fmt(ue.t);if(pk==='shown')return!ue.hid;if(pk==='opacity')return Math.round((ue.o==null?1:ue.o)*100);if(pk==='width'||pk==='height'){var bx=uiBox(hx,ue,fmt);return pk==='width'?bx.w:bx.h}return ue[pk==='x'?'x':'y'];case'runtime':return (performance.now()-rt0)/1000;case'stick':return stick(a[0],a[1]);case'keyd':return !!K[kc(a[0])];case'mouse':return !!(dtDown()||cs[0].trigger||cs[1].trigger);case'pointing':return pointing(ob);case'anykey':return Object.keys(K).some(function(k){return K[k]});case'trig':return held(a[0],a[1]);case'near':return dist(ob)<(+q(0)||0);}return opVal(x,q,function(i){return tr(a[i],ob)})}
function sfx(k){({coin:[880,1320],jump:[330,660],hit:[160,110],laser:[1200,300]}[k]||[440]).forEach(function(f,i){setTimeout(function(){beep(f,.1)},i*90)})}
function szUp(ob){if(ob.isHead)return;var k=ob.sz/100,s=ob.o.s||[1,1,1];ob.g.scale.set(s[0]*k,s[1]*k,s[2]*k)}
function camYaw(){return new THREE.Euler().setFromQuaternion(cam.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y}
function yw(ob){return ob.isHead?camYaw():ob.g.rotation.y}
function stick(hd,ax){var s=R.xr.getSession&&R.xr.getSession(),v=0;if(s)s.inputSources.forEach(function(i){if(i.handedness===hd&&i.gamepad&&i.gamepad.axes.length>3)v=i.gamepad.axes[ax==='x'?2:3]});return v}
function kc(v){v=String(v);return v==='space'?'Space':v.length===1?'Key'+v.toUpperCase():'Arrow'+v[0].toUpperCase()+v.slice(1)}
function bcast(m){OB.forEach(function(ob){if(!ob.dead)ob.sx.forEach(function(s){s.h==='recv'&&String(val(s.a[0],ob))===String(m)&&spawn(ob,s)})})}
function* run(B,ob){for(var b of B){var a=b.a,g=function(i){return val(a[i],ob)},n=function(i){return +g(i)||0},p=ob.g.position;switch(b.t){
case'fwd':p.x-=Math.sin(yw(ob))*n(0);p.z-=Math.cos(yw(ob))*n(0);break;case'side':p.x+=Math.cos(yw(ob))*n(0);p.z-=Math.sin(yw(ob))*n(0);break;
case'move':p.x+=n(0);p.y+=n(1);p.z+=n(2);break;
case'setpos':p.set(n(0),n(1),n(2));break;
case'setax':p[a[0]]=n(1);break;case'chax':p[a[0]]+=n(1);break;
case'turn':ob.g.rotation.y+=n(0)*D;break;case'rot':ob.g.rotation[a[0]]+=n(1)*D;break;
case'face':cam.getWorldPosition(wp);ob.g.rotation.y=Math.atan2(p.x-wp.x,p.z-wp.z);break;
case'glide':var d=n(3)||.01,t0=0,s0=p.clone(),e0=new THREE.Vector3(n(0),n(1),n(2));while(t0<d){t0+=DT;p.lerpVectors(s0,e0,Math.min(1,t0/d));yield 0}break;
case'size':ob.sz=n(0);szUp(ob);break;case'chsize':ob.sz+=n(0);szUp(ob);break;
case'show':ob.g.visible=true;break;case'hide':ob.g.visible=false;break;
case'say':say.t=String(g(0));say.u=n(1)||2;break;
case'wait':yield n(0)||.01;break;case'resettm':rt0=performance.now();break;
case'uishow':case'uihide':var us=scrOf(a[0]);if(us)us.S.vis=b.t==='uishow'?1:0;break;
case'elshow':case'elhide':var ue=elOf(a[0]);if(ue)ue.hid=b.t==='elhide'?1:0;break;
case'eltext':var ue=elOf(a[0]);if(ue)ue.t=String(g(1));break;case'elcol':var ue=elOf(a[0]);if(ue)ue.c=String(g(1));break;
case'elpos':var ue=elOf(a[0]);if(ue){ue.x=n(1);ue.y=n(2)}break;case'elmove':var ue=elOf(a[0]);if(ue){ue.x+=n(1);ue.y+=n(2)}break;
case'elsize':var ue=elOf(a[0]);if(ue){if(ue.k==='text')ue.z=Math.max(1,n(2));else{ue.w=n(1);ue.h=n(2)}}break;
case'elop':var ue=elOf(a[0]);if(ue)ue.o=Math.max(0,Math.min(1,n(1)/100));break;case'elimg':var ue=elOf(a[0]);if(ue)ue.a=a[1];break;
case'push':var pi=rbOf(ob);if(pi){pi.b.applyImpulse(new CANNON.Vec3(n(0),n(1),n(2)),pi.b.position)}break;
case'setvel':var pi=rbOf(ob);if(pi)pi.b.velocity.set(n(0),n(1),n(2));break;case'chvel':var pi=rbOf(ob);if(pi){pi.b.velocity.x+=n(0);pi.b.velocity.y+=n(1);pi.b.velocity.z+=n(2)}break;
case'spin':var pi=rbOf(ob);if(pi)pi.b.angularVelocity.set(n(0)*D,n(1)*D,n(2)*D);break;case'setgrav':if(PW)PW.setG(n(0));break;
case'repeat':for(var i=0,c=n(0);i<c;i++){yield*run(b.k,ob);yield 0}break;
case'forever':for(;;){yield*run(b.k,ob);yield 0}
case'until':while(!tr(a[0],ob)){yield*run(b.k,ob);yield 0}break;
case'while':while(tr(a[0],ob)){yield*run(b.k,ob);yield 0}break;
case'waitu':while(!tr(a[0],ob))yield 0;break;
case'if':if(tr(a[0],ob))yield*run(b.k,ob);break;
case'ifelse':if(tr(a[0],ob))yield*run(b.k,ob);else yield*run(b.k2||[],ob);break;
case'set':var v=g(1);V[a[0]]=(v!==''&&!isNaN(v))?+v:v;break;
case'change':V[a[0]]=(+V[a[0]]||0)+n(1);break;
case'bcast':bcast(g(0));break;
case'beep':beep(n(0)||440);break;case'sfx':sfx(a[0]);break;
case'scene':goto=a[0];return;
case'snd':playSnd(a[0]);break;case'snduntil':var sr=playSnd(a[0]);while(!sr.done)yield 0;break;case'stopsnd':stopSnds();break;
case'stopall':T.length=0;return;
case'del':ob.g.visible=false;ob.dead=1;return}}}
function spawn(ob,s){T.push({g:run(s.b,ob),w:0,ob:ob,boot:s.h==='boot'})}
var ptrHold=0,ptr={x:0,y:0,ok:0},CT=[],cs=[{trigger:0,grip:0},{trigger:0,grip:0}];
function dtDown(){return ptrHold>0||(!!dn&&dn.m<5)}
function tr(x,ob){var v=val(x,ob);return v===true||(!!v&&v!=='false'&&v!=='0')}
function ctlRay(c){var rc=new THREE.Raycaster();rc.ray.origin.setFromMatrixPosition(c.matrixWorld);rc.ray.direction.set(0,0,-1).applyMatrix4(new THREE.Matrix4().extractRotation(c.matrixWorld));return rc}
function pointing(ob){if(ob.isHead||ob.dead||!ob.g.visible)return false;var rs=[];if(R.xr.isPresenting)CT.forEach(function(c){rs.push(ctlRay(c))});else if(ptr.ok){var rc=new THREE.Raycaster();rc.setFromCamera({x:ptr.x,y:ptr.y},cam);rs.push(rc)}return rs.some(function(rc){return rc.intersectObject(ob.g,true).length>0})}
function held(hd,b){var r=false;if((hd==='any'||hd==='right')&&b==='trigger'&&dtDown())r=true;CT.forEach(function(c,i){var h=c.userData.hand||(i?'right':'left');if((hd==='any'||hd===h)&&cs[i][b])r=true});return r}
function sxOf(o){return o.stacks.filter(function(s){return s.b[0]&&HATS[s.b[0].t]}).map(function(s){return{h:s.b[0].t,a:s.b[0].a,b:s.b.slice(1)}})}
function mkOb(o,g,hd){return{o:o,g:g,st:{},dead:0,sz:100,sx:sxOf(o),isHead:hd}}
(P.vars||[]).forEach(function(n){V[n]=0});
var SA={},DB={},SRC=[];Object.keys(assets||{}).forEach(function(k){var v=assets[k];SA[k]=typeof v==='string'?b64buf(v):v});
(P.assets||[]).forEach(function(a){if(a.kind==='model'&&SA[a.id]&&!MODELS[a.id]){try{MODELS[a.id]=parseModel(a.ext,SA[a.id])}catch(e){}}});
function actx(){ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}
function dec(id){return DB[id]||(DB[id]=actx().decodeAudioData(SA[id].slice(0)))}
function playSnd(id){var r={done:false};if(!SA[id]){r.done=true;return r}dec(id).then(function(b){var c=actx(),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.onended=function(){r.done=true};s.start();SRC.push(s)},function(){r.done=true});return r}
function stopSnds(){SRC.forEach(function(s){try{s.stop()}catch(e){}});SRC=[]}
var E=P.engine,HA={left:new THREE.Group(),right:new THREE.Group()},OB=[],EO=[],SO=[],goto=null,PW=window.CANNON&&physUsed(P)?PhysWorld(P):null;
function anchor(){HA.left.position.set(-.3,-.3,-.6);HA.right.position.set(.3,-.3,-.6);cam.add(HA.left);cam.add(HA.right)}
anchor();var gl=makeObj(E.lhand),gr=makeObj(E.rhand);HA.left.add(gl);HA.right.add(gr);place(rig,E.head);rig.scale.set(1,1,1);
EO=[mkOb(E.head,rig,1),mkOb(E.lhand,gl),mkOb(E.rhand,gr),mkOb(E.bg,new THREE.Group())];
function loadScene(id){var S=P.scenes.find(function(s){return s.id===id})||P.scenes[0];SO.forEach(function(ob){sc.remove(ob.g)});uiLoad(S);upr=null;
T=T.filter(function(t){return t.boot&&EO.indexOf(t.ob)>=0});
SO=S.objects.map(function(o){var g=makeObj(o);sc.add(g);return mkOb(o,g)});O={};OB=EO.concat(SO);OB.forEach(function(ob){O[ob.o.id]=ob;ob.st={}});
if(PW){PW.clear();OB.forEach(PW.add)}
OB.forEach(function(ob){ob.sx.forEach(function(s){s.h==='start'&&spawn(ob,s)})})}
loadScene(P.start);
OB.forEach(function(ob){ob.sx.forEach(function(s){s.h==='boot'&&spawn(ob,s)})});
cv.onpointerdown=function(e){if(ac&&ac.state==='suspended')ac.resume();ptrHold=2;var r=cv.getBoundingClientRect();ptr.x=(e.clientX-r.left)/r.width*2-1;ptr.y=-((e.clientY-r.top)/r.height)*2+1;ptr.ok=1;if(!R.xr.isPresenting){var rc=new THREE.Raycaster();rc.setFromCamera({x:ptr.x,y:ptr.y},cam);var ub=uiHit(rc);if(ub){upr=ub.id;uiClick(ub);return}}dn={x:e.clientX,y:e.clientY,m:0}};
cv.onpointermove=function(e){var r=cv.getBoundingClientRect();ptr.x=(e.clientX-r.left)/r.width*2-1;ptr.y=-((e.clientY-r.top)/r.height)*2+1;ptr.ok=1;if(!dn)return;var dx=e.clientX-dn.x,dy=e.clientY-dn.y;dn.x=e.clientX;dn.y=e.clientY;dn.m+=Math.abs(dx)+Math.abs(dy);rig.rotation.y-=dx*.005;pit=Math.max(-1.4,Math.min(1.4,pit-dy*.005));cam.rotation.x=pit};
cv.onpointerleave=function(){ptr.ok=0};
cv.onpointerup=function(){dn=null;upr=null};
var kd=function(e){K[e.code]=1},ku=function(e){K[e.code]=0};addEventListener('keydown',kd);addEventListener('keyup',ku);
for(var i=0;i<2;i++)(function(c,i){CT.push(c);
c.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-3)]),new THREE.LineBasicMaterial({color:0xffffff})));
c.addEventListener('connected',function(e){var h=(e.data&&e.data.handedness)||(i?'right':'left');c.userData.hand=h;if(HA[h]){c.add(HA[h]);HA[h].position.set(0,0,0)}});
c.addEventListener('selectstart',function(){cs[i].trigger=1;var ub=uiHit(ctlRay(c));if(ub){upr=ub.id;uiClick(ub)}});c.addEventListener('selectend',function(){cs[i].trigger=0;upr=null});
c.addEventListener('squeezestart',function(){cs[i].grip=1});c.addEventListener('squeezeend',function(){cs[i].grip=0});rig.add(c)})(R.xr.getController(i),i);
R.xr.addEventListener('sessionend',anchor);
var vb=document.createElement('button');vb.textContent='Enter VR';vb.style.cssText='position:absolute;right:12px;bottom:12px;padding:10px 16px;border:0;border-radius:8px;background:#166534;color:#fff;font:600 14px sans-serif;cursor:pointer;display:none';el.appendChild(vb);
if(navigator.xr)navigator.xr.isSessionSupported('immersive-vr').then(function(ok){vb.style.display='block';if(!ok){vb.textContent='VR headset not detected';vb.disabled=true}}).catch(function(){});
vb.onclick=function(){navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']}).then(function(s){R.xr.setSession(s)})};
var ro=new ResizeObserver(function(){var w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()});ro.observe(el);
R.setAnimationLoop(function(){var dt=Math.min(ck.getDelta(),.1);DT=dt;tm+=dt;if(say.u>0)say.u-=dt;
if(ptrHold>0)ptrHold--;
OB.forEach(function(ob){if(ob.dead)return;ob.sx.forEach(function(sr,i){if(sr.h==='whenb'){var c=tr(sr.a[0],ob);if(c&&!ob.st[i])spawn(ob,sr);ob.st[i]=c}})});
T.slice().forEach(function(t){if(t.w>0){t.w-=dt;return}var r=t.g.next();if(r.done){var ix=T.indexOf(t);if(ix>=0)T.splice(ix,1)}else if(r.value>0)t.w=r.value});
if(PW)PW.step(dt);
if(goto){var g0=goto;goto=null;loadScene(g0)}
drawUI();drawHud();R.render(sc,cam)});
return{phys:function(){return PW},peek:function(x,id){var ob=O[id];return ob?val(x,ob):undefined},stop:function(){stopSnds();Object.keys(IM).forEach(function(k){IM[k]&&URL.revokeObjectURL(IM[k].src)});try{ac&&ac.close()}catch(e){}R.setAnimationLoop(null);removeEventListener('keydown',kd);removeEventListener('keyup',ku);ro.disconnect();R.dispose();el.innerHTML=''}}}
