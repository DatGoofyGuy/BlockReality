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
var pos=[],col=[],uv=[],grp=[],imgs=[],imx={};
function gimg(m){var t=m&&m.pbrMetallicRoughness&&m.pbrMetallicRoughness.baseColorTexture;if(!t||!json.textures||!json.textures[t.index])return -1;var src=json.textures[t.index].source,im=json.images&&json.images[src];if(!im||im.bufferView==null)return -1;if(imx[src]==null){var bv=json.bufferViews[im.bufferView];imx[src]=imgs.length;imgs.push({mime:im.mimeType||'image/png',bytes:bin.slice(bv.byteOffset||0,(bv.byteOffset||0)+bv.byteLength)})}return imx[src]}
function prim(p,M){if(p.mode!=null&&p.mode!==4)return;if(p.attributes.POSITION==null)return;var P=acc(p.attributes.POSITION),I=p.indices!=null?acc(p.indices):null,n=I?I.length:P.length/3,c=[.8,.8,.8],m=p.material!=null&&json.materials&&json.materials[p.material];
if(m&&m.pbrMetallicRoughness&&m.pbrMetallicRoughness.baseColorFactor)c=m.pbrMetallicRoughness.baseColorFactor.slice(0,3).map(function(v){return Math.pow(v,1/2.2)});
var T=p.attributes.TEXCOORD_0!=null?acc(p.attributes.TEXCOORD_0):null,ti=T?gimg(m):-1;grp.push({s:pos.length/3,n:n,im:ti});
for(var i=0;i<n;i++){var j=I?I[i]:i,x=P[j*3],y=P[j*3+1],z=P[j*3+2];pos.push(M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]);col.push(c[0],c[1],c[2]);uv.push(T?T[j*2]:0,T?T[j*2+1]:0)}}
function node(i,PM){var nd=json.nodes[i],M=mmul(PM,nd.matrix||trs(nd.translation||[0,0,0],nd.rotation||[0,0,0,1],nd.scale||[1,1,1]));if(nd.mesh!=null)json.meshes[nd.mesh].primitives.forEach(function(p){prim(p,M)});(nd.children||[]).forEach(function(c){node(c,M)})}
var I4=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],sc=json.scenes&&json.scenes[json.scene||0];
if(sc)sc.nodes.forEach(function(n){node(n,I4)});else(json.meshes||[]).forEach(function(m){m.primitives.forEach(function(p){prim(p,I4)})});return imgs.length?{pos:pos,col:col,uv:uv,grp:grp,imgs:imgs}:{pos:pos,col:col}}
function parseModel(ext,buf){ext=String(ext).toLowerCase();var r=ext==='glb'?glbParse(buf):objParse(new TextDecoder().decode(buf));if(!r.pos.length)return null;var o=mnorm(r.pos,r.col);if(r.imgs){o.uv=r.uv;o.grp=r.grp;o.imgs=r.imgs}return o}
function impGeo(id){var md=MODELS[id],g;if(md){g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(md.pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(md.col,3));if(md.imgs){g.setAttribute('uv',new THREE.Float32BufferAttribute(md.uv,2));md.grp.forEach(function(q){g.addGroup(q.s,q.n,q.im+1)});g.userData.md=md}g.computeVertexNormals();return g}
var h='#999999';return geoOf({v:[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]],f:[[0,1,2,h],[0,2,3,h],[4,6,5,h],[4,7,6,h],[0,4,5,h],[0,5,1,h],[2,6,7,h],[2,7,3,h],[0,3,7,h],[0,7,4,h],[1,5,6,h],[1,6,2,h]]})}
/* roundness (m.sm, 0..1): two passes of Loop subdivision, each blended with the flat split by m.sm; points at the same place are welded first. Faces keep their colors, and face i of m becomes faces i*16..i*16+15 */
function smoothMesh(m,fu){var k=Math.max(0,Math.min(1,+m.sm||0));if(!k||!m.f.length)return m;var V=[],F=[],U=[],key={},wi=function(p){var s=p[0].toFixed(5)+','+p[1].toFixed(5)+','+p[2].toFixed(5);if(key[s]==null){key[s]=V.length;V.push([+p[0],+p[1],+p[2]])}return key[s]};
m.f.forEach(function(f,i){var a=m.v[f[0]],b=m.v[f[1]],c=m.v[f[2]];if(a&&b&&c){F.push([wi(a),wi(b),wi(c),f[3]]);U.push(fu?fu[i]:null)}});
for(var lv=0;lv<2;lv++){var E={},ek=function(a,b){return a<b?a+'_'+b:b+'_'+a},nb=V.map(function(){return{}}),bd=V.map(function(){return[]});
F.forEach(function(f){for(var i=0;i<3;i++){var a=f[i],b=f[(i+1)%3],c=f[(i+2)%3],q=ek(a,b),e=E[q]||(E[q]={a:a,b:b,o:[]});e.o.push(c);nb[a][b]=1;nb[b][a]=1}});
Object.keys(E).forEach(function(q){var e=E[q];if(e.o.length!==2){bd[e.a].push(e.b);bd[e.b].push(e.a)}});
var NV=V.map(function(v,i){var bn=bd[i];if(bn.length){if(bn.length!==2)return v.slice();return v.map(function(x,j){var s=.75*x+.125*(V[bn[0]][j]+V[bn[1]][j]);return x+(s-x)*k})}var ns=Object.keys(nb[i]),n=ns.length;if(n<3)return v.slice();var be=n>3?3/(8*n):3/16;return v.map(function(x,j){var t=0;ns.forEach(function(o){t+=V[o][j]});var s=(1-n*be)*x+be*t;return x+(s-x)*k})});
Object.keys(E).forEach(function(q){var e=E[q],A=V[e.a],B=V[e.b],p=[0,1,2].map(function(j){var fl=(A[j]+B[j])/2;if(e.o.length!==2)return fl;var s=.375*(A[j]+B[j])+.125*(V[e.o[0]][j]+V[e.o[1]][j]);return fl+(s-fl)*k});e.m=NV.length;NV.push(p)});
var NF=[],NU=[],md=function(p,q){return[(p[0]+q[0])/2,(p[1]+q[1])/2]};F.forEach(function(f,i){var a=f[0],b=f[1],c=f[2],ab=E[ek(a,b)].m,bc=E[ek(b,c)].m,ca=E[ek(c,a)].m,cl=f[3],u=U[i];NF.push([a,ab,ca,cl],[ab,b,bc,cl],[ca,bc,c,cl],[ab,bc,ca,cl]);if(u){var uab=md(u[0],u[1]),ubc=md(u[1],u[2]),uca=md(u[2],u[0]);NU.push([u[0],uab,uca],[uab,u[1],ubc],[uca,ubc,u[2]],[uab,ubc,uca])}else NU.push(null,null,null,null)});V=NV;F=NF;U=NU}
return{v:V,f:F,u:U,smooth:1}}
/* vertex normals for a rounded mesh: each corner averages the faces around its point that bend less than 60 degrees from its own face, so hard edges stay hard */
function smoothNormals(v,f){var fn=f.map(function(t){var a=v[t[0]],b=v[t[1]],c=v[t[2]],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];return[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]}),un=function(n){var l=Math.hypot(n[0],n[1],n[2])||1;return[n[0]/l,n[1]/l,n[2]/l]},at=v.map(function(){return[]}),out=[];
f.forEach(function(t,i){for(var j=0;j<3;j++)at[t[j]].push(i)});f.forEach(function(t,i){var me=un(fn[i]);for(var j=0;j<3;j++){var s=[0,0,0];at[t[j]].forEach(function(o){var on=un(fn[o]);if(on[0]*me[0]+on[1]*me[1]+on[2]*me[2]>.5){s[0]+=fn[o][0];s[1]+=fn[o][1];s[2]+=fn[o][2]}});var n=un(s);out.push(n[0],n[1],n[2])}});return out}
/* textures: m.tex is an image asset. m.tm 'wrap' projects it along each face's main axis, m.ts times per unit; otherwise ('paint') face slot f[4] owns half a cell of an m.tn x m.tn grid */
function atlasUV(s,n){var c=Math.floor(s/2),x=c%n,y=Math.floor(c/n),q=Math.min(.08,3*n/1024),r=s%2?[[x+1-q,y+1-q],[x+2.5*q,y+1-q],[x+1-q,y+2.5*q]]:[[x+q,y+q],[x+1-2.5*q,y+q],[x+q,y+1-2.5*q]];return r.map(function(p){return[p[0]/n,1-p[1]/n]})}
/* a 360° panorama (2:1 equirectangular) for the sky; made only once the image has loaded, because three.js converts it to a cube map once */
function skyTex(buf,mime,cb){var im=new Image();im.onload=function(){var t=new THREE.Texture(im);t.mapping=THREE.EquirectangularReflectionMapping;t.needsUpdate=true;URL.revokeObjectURL(im.src);cb(t)};im.onerror=function(){cb(null)};im.src=URL.createObjectURL(new Blob([buf],{type:mime||'image/png'}))}
/* the sky a scene shows: its own, or the project's */
function skyOf(P,S){return S&&S.bg?{c:S.bg.c||P.sky,img:S.bg.img}:{c:P.sky,img:P.skyimg}}
function imgTex(buf,mime,flip){var t=new THREE.Texture(),c=document.createElement('canvas');c.width=c.height=1;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1,1);t.image=c;t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.flipY=flip!==false;if(buf){var im=new Image();im.onload=function(){t.image=im;t.needsUpdate=true;URL.revokeObjectURL(im.src)};im.src=URL.createObjectURL(new Blob([buf],{type:mime||'image/png'}))}return t}
function meshMat(ge,texOf){var u=ge.userData,base=function(o){var b={roughness:.7,flatShading:!u.smooth,side:THREE.DoubleSide};for(var k in o)b[k]=o[k];return new THREE.MeshStandardMaterial(b)};
if(u.md){var md=u.md;md._tx=md._tx||md.imgs.map(function(q){return imgTex(q.bytes,q.mime,false)});return[base({vertexColors:true})].concat(md._tx.map(function(t){return base({vertexColors:true,map:t})}))}
var t=u.tex&&texOf&&texOf(u.tex);return t?base({map:t}):base({vertexColors:true})}
function geoOf(m){var pos=[],col=[],uv=[],c=new THREE.Color(),wr=m.tex&&m.tm==='wrap',ts=+m.ts||1,n=m.tn||1,fu=m.tex&&!wr?m.f.map(function(f){return f[4]==null?null:atlasUV(+f[4],n)}):null,m0=m;m=smoothMesh(m,fu);var U=m===m0?fu:m.u,fi=0;m.f.forEach(function(f){c.set(f[3]);var ax=0;if(wr){var a=m.v[f[0]],b=m.v[f[1]],d=m.v[f[2]],nx=(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),ny=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),nz=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);ax=Math.abs(nx)>=Math.abs(ny)&&Math.abs(nx)>=Math.abs(nz)?0:Math.abs(ny)>=Math.abs(nz)?1:2}var fq=U&&U[fi];fi++;
for(var i=0;i<3;i++){var p=m.v[f[i]];pos.push(p[0],p[1],p[2]);col.push(c.r,c.g,c.b);if(wr)uv.push((ax===0?p[2]:p[0])*ts,(ax===1?-p[2]:p[1])*ts);else if(m0.tex)uv.push(fq?fq[i][0]:.999,fq?fq[i][1]:.999)}});var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));if(uv.length){g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.userData.tex=m0.tex}if(m.smooth){g.setAttribute('normal',new THREE.Float32BufferAttribute(smoothNormals(m.v,m.f),3));g.userData.smooth=1}else g.computeVertexNormals();return g}
function place(g,o){g.position.fromArray(o.p);g.rotation.set(o.r[0]*D,o.r[1]*D,o.r[2]*D);g.scale.fromArray(o.s)}
/* o.pv: the pivot, the point of the model that sits at the object's place and that it turns, grows and spins around; absent = the model's own 0,0,0 */
function makeObj(o,texOf){var g=new THREE.Group(),ge=o.imp?impGeo(o.imp):geoOf(o.m);if(o.pv)ge.translate(-o.pv[0]||0,-o.pv[1]||0,-o.pv[2]||0);var ms=new THREE.Mesh(ge,meshMat(ge,texOf));ms.castShadow=ms.receiveShadow=true;g.add(ms);g.userData.id=o.id;place(g,o);return g}
function setupScene(sc,P){sc.background=new THREE.Color(P.sky);var h=new THREE.HemisphereLight(0xffffff,0x445566,.9),d=new THREE.DirectionalLight(0xffffff,.8);sc.add(h,d);litEnv(h,d,P);return d}
/* ---- 3D lighting (P.lit.on): off = the fixed, flat look; on = adjustable ambient light and sun, and light objects (o.lt) work ---- */
function litOn(P){return !!(P.lit&&P.lit.on)}
function litOf(P){var l=P.lit||{};return{amb:l.amb==null?40:+l.amb||0,ac:l.ac||'#ffffff'}}
/* the sun is one object for the whole project, P.lit.o (id 'sun'): its rotation aims the light, its place does not matter */
function litEnv(h,d,P){if(!litOn(P)){h.color.set(0xffffff);h.groundColor.set(0x445566);h.intensity=.9;d.color.set(0xffffff);d.intensity=.8;d.position.set(5,10,4);d.castShadow=false;return}
var L=litOf(P),o=P.lit.o,S=ltOf(o);h.color.set(L.ac);h.groundColor.set(L.ac).multiplyScalar(.55);h.intensity=Math.max(0,L.amb)/100;d.color.set(S.c);d.castShadow=!!S.sh;ltShadow(d,25,100);sunAim(d,new THREE.Quaternion().setFromEuler(new THREE.Euler(o.r[0]*D,o.r[1]*D,o.r[2]*D)),S.i)}
/* below the horizon the sun fades out, so turning it with blocks makes day and night */
function sunAim(d,q,i){var v=new THREE.Vector3(0,0,1).applyQuaternion(q);d.position.copy(v).multiplyScalar(40);d.intensity=Math.max(0,+i||0)/100*Math.max(0,Math.min(1,1+v.y*10))}
function ltShadow(l,r,far){var s=l.shadow,c=s.camera;s.mapSize.set(l.isPointLight?512:l.isSpotLight?1024:2048,l.isPointLight?512:l.isSpotLight?1024:2048);s.bias=-.0008;s.normalBias=.03;if(c.isOrthographicCamera){c.left=c.bottom=-r;c.right=c.top=r;c.near=.1;c.far=far;c.updateProjectionMatrix()}}
/* shadow maps use up texture slots, so only the first 4 lights of a scene (the sun first) cast shadows */
function litCap(root){var n=0;root.traverse(function(l){if(l.isLight&&l.castShadow&&++n>4)l.castShadow=false})}
/* a light object: k point|spot|dir|sun, c colour, i brightness %, rg range (m), an cone angle, so edge softness 0..1, sh shadows, vis bulb seen in the game */
function ltOf(o){var l=o.lt||{},r={k:'point',c:'#fff2d6',i:100,rg:8,an:60,so:.3,sh:0,vis:0};for(var k in l)r[k]=l[k];return r}
function ltKey(k){return{'range':'rg','cone angle':'an','edge softness':'so'}[k]||'i'}
/* spotlights and directional lights shine along the object's own -z, the way "move" goes */
function makeLight(o,on,bulb){var g=new THREE.Group(),L=ltOf(o),l=null;g.userData.id=o.id;place(g,o);
if(on){l=L.k==='spot'?new THREE.SpotLight():L.k==='dir'?new THREE.DirectionalLight():new THREE.PointLight();l.position.set(0,0,0);if(l.target){l.target.position.set(0,0,-1);g.add(l.target)}l.castShadow=!!L.sh;ltShadow(l,15,60);g.add(l);g.userData.lt=l}
if(bulb){var b=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),new THREE.MeshBasicMaterial());g.add(b);g.userData.bulb=b}lightUp(g,L,0);return g}
function lightUp(g,L,off){var l=g.userData.lt,b=g.userData.bulb;
if(l){l.color.set(L.c);l.intensity=off?0:Math.max(0,+L.i||0)/100*(l.isDirectionalLight?1:2);if(!l.isDirectionalLight){l.distance=Math.max(.1,+L.rg||0);l.decay=2}if(l.isSpotLight){l.angle=Math.max(1,Math.min(170,+L.an||0))/2*D;l.penumbra=Math.max(0,Math.min(1,+L.so||0))}}
if(b){b.material.color.set(L.c);b.visible=!off}}
/* operators shared by the game and the editor's value bubbles: q(i) is arg i's value, b(i) its truth */
function opVal(x,q,b){var a=x.a||[],tx=function(i){var v=q(i);return v==null?'':String(v)};switch(x.r){case'and':return b(0)&&b(1);case'or':return b(0)||b(1);case'not':return !b(0);case'gt':return cmp(q(0),'>',q(1));case'lt':return cmp(q(0),'<',q(1));case'eq':return cmp(q(0),'=',q(1));case'ge':return cmp(q(0),'>=',q(1));case'le':return cmp(q(0),'<=',q(1));case'ne':return cmp(q(0),'!=',q(1));case'compare':return cmp(q(0),{'≠':'!=','≥':'>=','≤':'<='}[a[1]]||a[1],q(2));
case'join':return tx(0)+tx(1);case'letter':var li=Math.floor(+q(0)),ls=tx(1);return li>=1&&li<=ls.length?ls[li-1]:'';case'strlen':return tx(0).length;case'contains':return tx(0).toLowerCase().indexOf(tx(1).toLowerCase())>=0;
case'math':var mx=+q(0)||0,my=+q(2)||0,mo=a[1];return mo==='+'?mx+my:mo==='-'?mx-my:mo==='*'?mx*my:(my?mx/my:0);
case'round':return Math.round(+q(0)||0);case'roundto':var rv=+q(0)||0,rd=Math.max(-15,Math.min(15,Math.round(+q(1)||0))),rs=String(rv),rp=Math.pow(10,rd),rr=/e/.test(rs)?Math.round(rv*rp)/rp:+(Math.round(+(rs+'e'+rd))+'e'+(-rd));return isFinite(rr)?rr:rv;case'clamp':var c1=+q(1)||0,c2=+q(2)||0;return Math.max(Math.min(c1,c2),Math.min(Math.max(c1,c2),+q(0)||0));case'pi':return Math.PI;case'bool':return a[0]!=='false';case'mathop':var v=+q(1)||0,o=a[0],r=o==='abs'?Math.abs(v):o==='floor'?Math.floor(v):o==='ceiling'?Math.ceil(v):o==='sqrt'?Math.sqrt(v):o==='sin'?+Math.sin(v*D).toFixed(10):o==='cos'?+Math.cos(v*D).toFixed(10):o==='tan'?((v%360+360)%360===90?Infinity:(v%360+360)%360===270?-Infinity:+Math.tan(v*D).toFixed(10)):o==='asin'?Math.asin(v)/D:o==='acos'?Math.acos(v)/D:o==='atan'?Math.atan(v)/D:o==='ln'?Math.log(v):o==='log'?Math.log(v)/Math.LN10:o==='e ^'?Math.exp(v):o==='10 ^'?Math.pow(10,v):0;return isFinite(r)?r:0;
case'rand':var lo=+q(0)||0,hi=+q(1)||0;if(lo>hi){var t=lo;lo=hi;hi=t}return lo%1===0&&hi%1===0?lo+Math.floor(Math.random()*(hi-lo+1)):lo+Math.random()*(hi-lo)}return 0}
/* compares like Scratch: as numbers when both are numbers, otherwise as text ignoring case */
function cmp(x,o,y){var a=Number(x),b=Number(y),ws=function(v){return v==null||typeof v==='string'&&!v.trim()},d;if(ws(x))a=NaN;if(ws(y))b=NaN;
if(isNaN(a)||isNaN(b)){var s=String(x).toLowerCase(),t=String(y).toLowerCase();d=s<t?-1:s>t?1:0}else d=a===b?0:a<b?-1:1;return o==='>'?d>0:o==='<'?d<0:o==='>='?d>=0:o==='<='?d<=0:o==='!='?d!==0:d===0}
/* ---- physics (cannon.js, loaded only for projects that use it), shared by the game and the editor ----
   o.phys holds only the settings the user changed; physOf fills in the rest. Names follow Unity's Rigidbody. */
function physOf(o){var e=o.id==='lhand'||o.id==='rhand',d={rb:false,mass:1,grav:true,kin:false,col:e?'none':'box',cvx:false,bounce:0,fric:.6,drag:0,adrag:.05,fp:[0,0,0],fr:[0,0,0]},p=o.phys||{},k;for(k in p)d[k]=p[k];if(e)d.rb=false;return d}
function physUsed(P){return P.scenes.some(function(s){return s.objects.some(function(o){return o.phys&&o.phys.rb})})}
/* ---- mesh colliders. cannon.js cannot collide boxes or hulls with a triangle mesh, and its own hull code picks wrong clipping planes, so this adds both.
   Like Unity's Mesh Collider: "convex" wraps the model in a hull (at most 64 points) and works for anything; otherwise the exact triangles are used, solid from their front
   side only, for things physics does not move. Shapes are built once per geometry, scaled copies reuse the work. ---- */
function MeshPhys(C,W){var N=W.narrowphase,BX=C.Shape.types.BOX,SP=C.Shape.types.SPHERE,CX=C.Shape.types.CONVEXPOLYHEDRON,TM=C.Shape.types.TRIMESH;
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function sub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function mad(a,b,k){return[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]}
function unit(a){var l=Math.sqrt(dot(a,a));return l>1e-12?[a[0]/l,a[1]/l,a[2]/l]:null}
/* q as a matrix; rot turns by it, tor turns back */
function mat(q){var x=q.x,y=q.y,z=q.z,w=q.w;return[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]}
function rot(m,v){return[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]}
function tor(m,v){return[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]]}
/* the geometry's triangles with points at the same place joined */
function weld(g){var p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count,bb=g.boundingBox,z=Math.max(bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z)||1,k=1e5/z,key=new Map(),V=[],F=[],t=[];
for(var i=0;i<n;i++){var j=ix?ix.getX(i):i,v=[p.getX(j),p.getY(j),p.getZ(j)],s=Math.round(v[0]*k)+','+Math.round(v[1]*k)+','+Math.round(v[2]*k),q=key.get(s);if(q===undefined){q=V.length;key.set(s,q);V.push(v)}t.push(q);
if(t.length===3){if(t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2])F.push(t);t=[]}}return{V:V,F:F,z:z}}
/* convex hull (quickhull; the farthest point first, so stopping at 64 points still fits well). {v, f: faces as point loops, e: edges [point, point, face, face]}, or null if the points are flat */
function hull(V,z){var eps=z*1e-4,i,far=function(f){var b=-1,m=eps*2;for(i=0;i<V.length;i++){var d=f(V[i]);if(d>m){m=d;b=i}}return b},a=0,b,c,d,n,F=[],used=4,ctr;
for(i=1;i<V.length;i++)if(V[i][0]<V[a][0])a=i;b=far(function(v){var e=sub(v,V[a]);return Math.sqrt(dot(e,e))});if(b<0)return null;var u=unit(sub(V[b],V[a]));c=far(function(v){var e=cross(sub(v,V[a]),u);return Math.sqrt(dot(e,e))});if(c<0)return null;
n=unit(cross(sub(V[b],V[a]),sub(V[c],V[a])));d=far(function(v){return Math.abs(dot(sub(v,V[a]),n))});if(d<0)return null;ctr=[0,1,2].map(function(k){return(V[a][k]+V[b][k]+V[c][k]+V[d][k])/4});
function mk(a,b,c,s){var n=unit(cross(sub(V[b],V[a]),sub(V[c],V[a])));if(!n)return null;var f={p:[a,b,c],n:n,d:dot(n,V[a]),o:[],m:eps,w:-1};if(s&&dot(n,ctr)>f.d){f.p=[a,c,b];f.n=[-n[0],-n[1],-n[2]];f.d=-f.d}return f}
function give(L,fs){L.forEach(function(q){for(var j=0;j<fs.length;j++){var f=fs[j],h=dot(f.n,V[q])-f.d;if(h>eps){f.o.push(q);if(h>f.m){f.m=h;f.w=q}return}}})}
F=[mk(a,b,c,1),mk(a,b,d,1),mk(a,c,d,1),mk(b,c,d,1)];if(F.some(function(f){return!f}))return null;give(V.map(function(v,i){return i}),F);
while(used<64){var t=null;F.forEach(function(f){if(f.w>=0&&(!t||f.m>t.m))t=f});if(!t)break;var w=t.w,ed={},vis=[],keep=[],nf=[],left=[];F.forEach(function(f){if(f===t||dot(f.n,V[w])-f.d>eps*.1)vis.push(f);else keep.push(f)});
vis.forEach(function(f){for(var k=0;k<3;k++)ed[f.p[k]+','+f.p[(k+1)%3]]=1;left=left.concat(f.o)});
vis.forEach(function(f){for(var k=0;k<3;k++){var x=f.p[k],y=f.p[(k+1)%3];if(!ed[y+','+x]){var g=mk(x,y,w);if(g)nf.push(g)}}});give(left.filter(function(q){return q!==w}),nf);F=keep.concat(nf);used++}
/* join neighbours that lie in one plane */
var by={},G=[];F.forEach(function(f,j){f.g=-1;for(var k=0;k<3;k++)by[f.p[k]+','+f.p[(k+1)%3]]=j});
F.forEach(function(s){if(s.g>=0)return;var id=G.length,q=[s],M=[];s.g=id;while(q.length){var f=q.pop();M.push(f);for(var k=0;k<3;k++){var o=F[by[f.p[(k+1)%3]+','+f.p[k]]];if(o&&o.g<0&&dot(o.n,s.n)>.9998&&o.p.every(function(x){return Math.abs(dot(s.n,V[x])-s.d)<eps*5})){o.g=id;q.push(o)}}}
var nx={},st=null,cnt=0;M.forEach(function(f){for(var k=0;k<3;k++){var x=f.p[k],y=f.p[(k+1)%3],o=F[by[y+','+x]];if(!o||o.g!==id){nx[x]=y;st=x;cnt++}}});var lp=[],x=st;do{lp.push(x);x=nx[x]}while(x!=null&&+x!==+st&&lp.length<=cnt);
if(lp.length===cnt&&+x===+st)G.push(lp.map(Number));else{M.forEach(function(f,j){f.g=j?G.length:id;G.push(f.p)})}});
var mp={},v=[],E=[],eb={};G=G.map(function(l){return l.map(function(q){if(mp[q]==null){mp[q]=v.length;v.push(V[q])}return mp[q]})});
G.forEach(function(l,j){l.forEach(function(x,k){var y=l[(k+1)%l.length],r=eb[y+','+x];if(r!=null)E.push([x,y,j,r]);else eb[x+','+y]=j})});return{v:v,f:G,e:E}}
/* a hull in some size, around its own middle c0 */
function sized(H,s){var fl=s[0]*s[1]*s[2]<0,v=H.v.map(function(p){return[p[0]*s[0],p[1]*s[1],p[2]*s[2]]}),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],r=0;v.forEach(function(p){for(var k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}});
var c=[0,1,2].map(function(k){return(lo[k]+hi[k])/2});v=v.map(function(p){var q=sub(p,c);r=Math.max(r,dot(q,q));return q});var f=fl?H.f.map(function(l){return l.slice().reverse()}):H.f,
n=f.map(function(l){var m=[0,0,0];for(var k=1;k<l.length-1;k++)m=mad(m,cross(sub(v[l[k]],v[l[0]]),sub(v[l[k+1]],v[l[0]])),1);return unit(m)||[0,1,0]});
return{v:v,f:f,n:n,d:f.map(function(l,j){return Math.max.apply(null,l.map(function(q){return dot(n[j],v[q])}))}),e:H.e,x:H.e.map(function(e){return cross(n[e[3]],n[e[2]])}),c:[0,0,0],c0:c,r:Math.sqrt(r)}}
/* the hull turned by m and moved by t */
function moved(H,m,t){var n=H.n.map(function(a){return rot(m,a)});return{v:H.v.map(function(a){return mad(rot(m,a),t,1)}),f:H.f,n:n,d:H.d.map(function(d,j){return d+dot(n[j],t)}),e:H.e,x:H.x.map(function(a){return rot(m,a)}),c:t,r:H.r}}
/* triangle tree: nodes are [first, count, left, right], children come after their parent */
function tree(B){var F=B.F,V=B.V,id=F.map(function(f,i){return i}),ce=F.map(function(f){return[0,1,2].map(function(k){return V[f[0]][k]+V[f[1]][k]+V[f[2]][k]})}),nd=[[0,id.length,0,0]];
for(var i=0;i<nd.length;i++){var q=nd[i],a=q[0],n=q[1];if(n<=4)continue;var lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];for(var j=a;j<a+n;j++)for(var k=0;k<3;k++){var x=ce[id[j]][k];if(x<lo[k])lo[k]=x;if(x>hi[k])hi[k]=x}
var ax=0;for(k=1;k<3;k++)if(hi[k]-lo[k]>hi[ax]-lo[ax])ax=k;var md=(lo[ax]+hi[ax])/2,l=a,r=a+n-1;while(l<=r){if(ce[id[l]][ax]<md)l++;else{var t=id[l];id[l]=id[r];id[r]=t;r--}}if(l===a||l===a+n)l=a+(n>>1);q[2]=nd.length;q[3]=nd.length+1;nd.push([a,l-a,0,0],[l,a+n-l,0,0])}
var by=new Map(),K=V.length;F.forEach(function(f,i){for(var k=0;k<3;k++){var a=f[k],b=f[(k+1)%3],s=a<b?a*K+b:b*K+a,L=by.get(s);if(!L)by.set(s,L=[]);L.push(f[(k+2)%3])}});
/* the third points of the triangles across each edge */
B.ac=F.map(function(f){return[0,1,2].map(function(k){var a=f[k],b=f[(k+1)%3],o=f[(k+2)%3];return by.get(a<b?a*K+b:b*K+a).filter(function(x){return x!==o})})});B.id=id;B.nd=nd}
/* the triangles in some size. ef: edges that stick out or have no neighbour, vf: points on such an edge; flat and inward edges never push, so nothing trips over the seams of a flat floor */
function meshed(B,s){if(!B.nd)tree(B);var fl=s[0]*s[1]*s[2]<0,v=B.V.map(function(p){return[p[0]*s[0],p[1]*s[1],p[2]*s[2]]}),M={v:v,F:B.F,fl:fl,n:[],d:[],ef:[],vf:new Uint8Array(v.length),nd:B.nd,id:B.id,bb:new Float64Array(B.nd.length*6),r:0};
v.forEach(function(p){M.r=Math.max(M.r,dot(p,p))});M.r=Math.sqrt(M.r);B.F.forEach(function(f,i){var a=v[f[0]],n=unit(cross(sub(v[f[1]],a),sub(v[f[2]],a)));if(n&&fl)n=[-n[0],-n[1],-n[2]];M.n.push(n);M.d.push(n?dot(n,a):0);
M.ef.push(n?B.ac[i].map(function(L,k){var p=v[f[k]],u=unit(sub(v[f[(k+1)%3]],p)),out=L.every(function(o){var w=sub(v[o],p),h=mad(w,u,-dot(w,u));return dot(n,w)<-.02*Math.sqrt(dot(h,h))});if(out)M.vf[f[k]]=M.vf[f[(k+1)%3]]=1;return out}):[])});
for(var i=M.nd.length-1;i>=0;i--){var q=M.nd[i],o=i*6,k,j;for(k=0;k<3;k++){M.bb[o+k]=1/0;M.bb[o+3+k]=-1/0}if(q[2])for(j=2;j<4;j++)for(k=0;k<3;k++){M.bb[o+k]=Math.min(M.bb[o+k],M.bb[q[j]*6+k]);M.bb[o+3+k]=Math.max(M.bb[o+3+k],M.bb[q[j]*6+3+k])}
else for(j=q[0];j<q[0]+q[1];j++)B.F[B.id[j]].forEach(function(x){for(k=0;k<3;k++){M.bb[o+k]=Math.min(M.bb[o+k],v[x][k]);M.bb[o+3+k]=Math.max(M.bb[o+3+k],v[x][k])}})}return M}
function near(M,lo,hi,fn){var st=[0],b=M.bb;while(st.length){var i=st.pop(),o=i*6;if(b[o]>hi[0]||b[o+1]>hi[1]||b[o+2]>hi[2]||b[o+3]<lo[0]||b[o+4]<lo[1]||b[o+5]<lo[2])continue;var q=M.nd[i];if(q[2])st.push(q[2],q[3]);else for(var j=q[0];j<q[0]+q[1];j++)if(M.n[M.id[j]])fn(M.id[j])}}
/* cuts polygon P to the inside of polygon R, whose front faces n */
function clip(P,R,n,sl){for(var i=0;i<R.length&&P.length;i++){var u=R[i],s=unit(cross(sub(R[(i+1)%R.length],u),n));if(!s)continue;var d=dot(s,u)+sl,O=[];for(var j=0;j<P.length;j++){var a=P[j],b=P[(j+1)%P.length],x=dot(s,a)-d,y=dot(s,b)-d;if(x<=0)O.push(a);if(x<0&&y>0||x>0&&y<0)O.push(mad(a,sub(b,a),x/(x-y)))}P=O}return P}
/* a contact is [normal from A to B, point on A, point on B]. Keeps the outermost few of each direction */
function few(L){var G=[];L.forEach(function(c){var g=G.find(function(g){return dot(g[0][0],c[0])>.99});if(g)g.push(c);else G.push([c])});var O=[];G.forEach(function(g){var n=g[0][0],t=unit(cross(n,Math.abs(n[0])<.7?[1,0,0]:[0,1,0])),u=cross(n,t),pk=[];
[t,u].forEach(function(a){[1,-1].forEach(function(s){var b=null,m=-1/0;g.forEach(function(c){var x=s*dot(a,c[1])+s*.01*dot(a===t?u:t,c[1]);if(x>m+1e-6){m=x;b=c}});pk.push(b)})});
pk.forEach(function(c,i){if(!pk.slice(0,i).some(function(o){var e=sub(o[1],c[1]);return dot(e,e)<1e-6}))O.push(c)})});return O}
function lines(p,u,q,v){var w=sub(p,q),a=dot(u,u),b=dot(u,v),c=dot(v,v),d=dot(u,w),e=dot(v,w),k=a*c-b*b;if(k<1e-12)return[p,q];return[mad(p,u,Math.max(0,Math.min(1,(b*e-c*d)/k))),mad(q,v,Math.max(0,Math.min(1,(a*e-b*d)/k)))]}
/* the face of A that B is least far behind: [distance, face] */
function facing(A,V){var m=-1/0,f=-1;for(var i=0;i<A.n.length;i++){var n=A.n[i],l=1/0;for(var j=0;j<V.length;j++){var d=dot(n,V[j]);if(d<l)l=d}l-=A.d[i];if(l>m){m=l;f=i;if(m>0)break}}return[m,f]}
function against(A,n){var m=1/0,b=0;for(var i=0;i<A.n.length;i++){var d=dot(A.n[i],n);if(d<m){m=d;b=i}}return A.f[b].map(function(x){return A.v[x]})}
function hullHull(A,B){var a=facing(A,B.v);if(a[0]>0)return[];var b=facing(B,A.v);if(b[0]>0)return[];var best=Math.max(a[0],b[0]),skin=Math.min(.005,.02*Math.min(A.r,B.r)),m=-1/0,ed=null;
if(best<-skin)for(var i=0;i<A.e.length;i++){var e=A.e[i],X=A.x[i],n1=A.n[e[2]],n2=A.n[e[3]];for(var j=0;j<B.e.length;j++){var g=B.e[j],c=-dot(B.n[g[2]],X),d=-dot(B.n[g[3]],X);if(c*d>=0)continue;var Y=B.x[j],p=dot(n1,Y),q=dot(n2,Y);if(p*q>=0||c*q<=0)continue;
var ax=unit(cross(X,Y));if(!ax)continue;var pa=A.v[e[0]];if(dot(ax,sub(pa,A.c))<0)ax=[-ax[0],-ax[1],-ax[2]];var s=dot(ax,sub(B.v[g[0]],pa));if(s>0)return[];if(s>m){m=s;ed=[ax,pa,sub(A.v[e[1]],pa),B.v[g[0]],sub(B.v[g[1]],B.v[g[0]])]}}}
if(ed&&m>best*.9+skin){var l=lines(ed[1],ed[2],ed[3],ed[4]);return[[ed[0],l[0],l[1]]]}
var sw=b[0]>a[0]+skin*.2,R=sw?B:A,I=sw?A:B,f=sw?b[1]:a[1],n=R.n[f],o=[];clip(against(I,n),R.f[f].map(function(x){return R.v[x]}),n,1e-4).forEach(function(p){var d=dot(n,p)-R.d[f];if(d<=0){var r=mad(p,n,-d);o.push(sw?[[-n[0],-n[1],-n[2]],p,r]:[n,r,p])}});return few(o)}
function hullMesh(H,M){var lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0],O=[],skin=Math.min(.02,.05*H.r);H.v.forEach(function(p){for(var k=0;k<3;k++){if(p[k]<lo[k])lo[k]=p[k];if(p[k]>hi[k])hi[k]=p[k]}});
near(M,lo,hi,function(i){var n=M.n[i],d=M.d[i],f=M.F[i],t=[M.v[f[0]],M.v[f[1]],M.v[f[2]]],dn=1/0,k,j;if(dot(n,H.c)<d)return;for(j=0;j<H.v.length;j++){var x=dot(n,H.v[j])-d;if(x<dn)dn=x}if(dn>0)return;var h=facing(H,t);if(h[0]>0)return;
var best=h[0],ed=null,use;if(dn<-.005)for(k=0;k<3;k++){var a=t[k],u=sub(t[(k+1)%3],a),w=sub(t[(k+2)%3],a);for(j=0;j<H.e.length;j++){var e=H.e[j],m=unit(cross(u,H.x[j]));if(!m)continue;if(dot(m,w)>0)m=[-m[0],-m[1],-m[2]];
/* the hull's edge must be its outermost one towards the triangle */
var n1=H.n[e[2]],n2=H.n[e[3]],X=H.x[j];if(dot(m,n1)+dot(m,n2)>=0||dot(cross(n1,m),X)*dot(cross(m,n2),X)<=0)continue;var p=H.v[e[0]],s=dot(m,sub(p,a));if(s>0)return;if(s>best+.001){best=s;ed=[m,p,sub(H.v[e[1]],p),a,u]}}}
use=dn>=best-skin;if(!use){var ax=ed?ed[0]:[-H.n[h[1]][0],-H.n[h[1]][1],-H.n[h[1]][2]];if(dot(ax,n)<-.05)return;var g=t.map(function(p){return dot(ax,p)}),mx=Math.max(g[0],g[1],g[2]),on=g.map(function(q){return q>mx-.001}),c=on.filter(Boolean).length;
if(c===3||c===2&&!M.ef[i][on[0]&&on[1]?0:on[1]&&on[2]?1:2]||c===1&&!M.vf[f[on.indexOf(true)]]){if(-dn>H.r*.5)return;use=1}}
if(use){var nn=[-n[0],-n[1],-n[2]];clip(against(H,n),M.fl?[t[0],t[2],t[1]]:t,n,1e-4).forEach(function(p){var q=dot(n,p)-d;if(q<=0)O.push([nn,p,mad(p,n,-q)])});return}
if(ed){var l=lines(ed[1],ed[2],ed[3],ed[4]);O.push([[-ax[0],-ax[1],-ax[2]],l[0],l[1]]);return}
var hn=H.n[h[1]],hd=H.d[h[1]];clip(t,H.f[h[1]].map(function(x){return H.v[x]}),hn,1e-4).forEach(function(p){var q=dot(hn,p)-hd;if(q<=0)O.push([hn,mad(p,hn,-q),p])})});return few(O)}
/* the closest point of a triangle to p, and where it lies: 0 inside, 1..3 on edge k-1, 4..6 at point k-4 */
function onTri(p,a,b,c){var ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap);if(d1<=0&&d2<=0)return[a,4];var bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return[b,5];var vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return[mad(a,ab,d1/(d1-d3)),1];
var cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return[c,6];var vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return[mad(a,ac,d2/(d2-d6)),3];var va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0)return[mad(b,sub(c,b),(d4-d3)/(d4-d3+d5-d6)),2];var k=1/(va+vb+vc);return[mad(mad(a,ab,vb*k),ac,vc*k),0]}
function ballAt(p,R,q,n){var d=sub(q,p),l=Math.sqrt(dot(d,d)),u=l>1e-6?[d[0]/l,d[1]/l,d[2]/l]:[-n[0],-n[1],-n[2]];return[u,mad(p,u,R),q]}
function ballMesh(p,R,M){var O=[];near(M,[p[0]-R,p[1]-R,p[2]-R],[p[0]+R,p[1]+R,p[2]+R],function(i){var n=M.n[i],f=M.F[i],h=dot(n,p)-M.d[i];if(h<0||h>R)return;var c=onTri(p,M.v[f[0]],M.v[f[1]],M.v[f[2]]),d=sub(c[0],p),w=c[1],q=dot(d,d);if(q>R*R||q>h*h+1e-9&&(w>0&&w<4&&!M.ef[i][w-1]||w>3&&!M.vf[f[w-4]]))return;
if(!O.some(function(o){var e=sub(o[2],c[0]);return dot(e,e)<1e-8}))O.push(ballAt(p,R,c[0],n))});return O.length>4?few(O):O}
function ballHull(p,R,H){var m=-1/0,f=0,b=null,bd=R*R;for(var i=0;i<H.n.length;i++){var d=dot(H.n[i],p)-H.d[i];if(d>R)return[];if(d>m){m=d;f=i}}if(m<=0)return[[[-H.n[f][0],-H.n[f][1],-H.n[f][2]],mad(p,H.n[f],-R),mad(p,H.n[f],-m)]];
H.f.forEach(function(l,i){if(dot(H.n[i],p)<=H.d[i])return;for(var k=1;k<l.length-1;k++){var c=onTri(p,H.v[l[0]],H.v[l[k]],H.v[l[k+1]])[0],e=sub(c,p),q=dot(e,e);if(q<bd){bd=q;b=c;f=i}}});return b?[ballAt(p,R,b,H.n[f])]:[]}
/* every solver call: works in the space of the second shape, then hands the contacts to cannon */
function pair(fn){return function(si,sj,xi,xj,qi,qj,bi,bj,rsi,rsj){var nw=this,mj=mat(qj),t=tor(mj,[xi.x-xj.x,xi.y-xj.y,xi.z-xj.z]),L;if(fn===ballMesh||fn===ballHull)L=fn(t,si.radius,fn===ballMesh?sj.M:hOf(sj));
else{var mi=mat(qi),a=tor(mj,[mi[0],mi[3],mi[6]]),b=tor(mj,[mi[1],mi[4],mi[7]]),c=tor(mj,[mi[2],mi[5],mi[8]]);L=fn(moved(hOf(si),[a[0],b[0],c[0],a[1],b[1],c[1],a[2],b[2],c[2]],t),fn===hullMesh?sj.M:hOf(sj))}
L.forEach(function(c){var r=nw.createContactEquation(bi,bj,si,sj,rsi,rsj),n=rot(mj,c[0]),p=rot(mj,c[1]),q=rot(mj,c[2]);r.ni.set(n[0],n[1],n[2]);r.ri.set(p[0]+xj.x-bi.position.x,p[1]+xj.y-bi.position.y,p[2]+xj.z-bi.position.z);r.rj.set(q[0]+xj.x-bj.position.x,q[1]+xj.y-bj.position.y,q[2]+xj.z-bj.position.z);nw.result.push(r);nw.createFrictionEquationsFromContact(r,nw.frictionResult)})}}
var CUBE=null;function hOf(s){if(s.H)return s.H;if(!CUBE){var v=[];for(var i=0;i<8;i++)v.push([i&1?1:-1,i&2?1:-1,i&4?1:-1]);CUBE=hull(v,2)}var h=s.halfExtents;return s.H=sized(CUBE,[h.x,h.y,h.z])}
N[BX|CX]=N[CX]=pair(hullHull);N[BX|TM]=N[CX|TM]=pair(hullMesh);N[SP|CX]=pair(ballHull);N[SP|TM]=pair(ballMesh);
/* the collision shape for a geometry at scale s: {sh, off}, or null when a hull is asked for and the model is flat */
return{weld:function(g){return g._mb||(g._mb=weld(g))},hull:function(g){var b=g._mb||(g._mb=weld(g));return b.H===undefined?b.H=hull(b.V,b.z):b.H},shape:function(g,s,cvx){if(!g._mb)g._mb=weld(g);var b=g._mb,k=(cvx?'h':'m')+s.map(function(x){return x.toFixed(6)}).join(),sh=new C.Shape(),D0,pts;s=s.map(function(x){return Math.abs(x)<1e-4?1e-4:x});if(cvx?!this.hull(g):!b.F.length)return null;
if(b.k!==k){b.k=k;b.S=cvx?sized(b.H,s):meshed(b,s)}D0=b.S;if(cvx){sh.type=CX;sh.H=D0;pts=D0.v}else{sh.type=TM;sh.M=D0;var o=D0.bb;pts=[];for(var i=0;i<8;i++)pts.push([o[i&1?3:0],o[i&2?4:1],o[i&4?5:2]])}
sh.boundingSphereRadius=D0.r;sh.updateBoundingSphereRadius=function(){};sh.volume=function(){return 1};sh.calculateWorldAABB=function(p,q,mn,mx){var m=mat(q),l=[1/0,1/0,1/0],h=[-1/0,-1/0,-1/0];pts.forEach(function(v){v=rot(m,v);for(var k=0;k<3;k++){l[k]=Math.min(l[k],v[k]);h[k]=Math.max(h[k],v[k])}});mn.set(l[0]+p.x,l[1]+p.y,l[2]+p.z);mx.set(h[0]+p.x,h[1]+p.y,h[2]+p.z)};
var f=cvx?D0.c0:[0,0,0];return{sh:sh,off:new C.Vec3(f[0],f[1],f[2])}}}}
/* box and sphere colliders for a bounding box at scale s: he half sizes, ce middle. Very flat models get some thickness, or things would fall through */
function colFit(bb,s){var g=function(v,k){return v.getComponent(k)},he=[0,1,2].map(function(k){return Math.abs((g(bb.max,k)-g(bb.min,k))*s[k])/2}),ce=[0,1,2].map(function(k){return(g(bb.max,k)+g(bb.min,k))/2*s[k]});
if(he[1]<.05){ce[1]-=.25-he[1];he[1]=.25}he[0]=Math.max(he[0],.05);he[2]=Math.max(he[2],.05);return{he:he,ce:ce}}
function PhysWorld(P){var C=window.CANNON,W=new C.World(),MP=null,L=[],FIX=1/120,acc=0,hit={},sn=0,G=P.phys&&P.phys.g!=null&&P.phys.g!==''?+P.phys.g||0:9.81,v=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
W.gravity.set(0,-G,0);W.broadphase=new C.NaiveBroadphase();W.solver.iterations=10;W.defaultContactMaterial.contactEquationRelaxation=W.defaultContactMaterial.frictionEquationRelaxation=6;
function wt(g){g.updateMatrixWorld(true);g.getWorldPosition(v);g.getWorldQuaternion(q);g.getWorldScale(s)}
function build(it){var ob=it.ob,c=it.c,g=ob.g,m=g.children[0];wt(g);it.s=s.toArray();if(!m||!m.geometry)return null;var gb=m.geometry;if(!gb.boundingBox)gb.computeBoundingBox();
var fit=colFit(gb.boundingBox,it.s),he=fit.he,ce=fit.ce;
var dyn=c.rb&&!c.kin,b=new C.Body({mass:dyn?Math.max(.001,+c.mass||1):0,type:dyn?C.Body.DYNAMIC:C.Body.KINEMATIC,linearDamping:Math.min(.999,1-Math.exp(-Math.max(0,+c.drag||0))),angularDamping:Math.min(.999,1-Math.exp(-Math.max(0,+c.adrag||0)))});
b.material=new C.Material();b.material.friction=Math.sqrt(Math.max(0,Math.min(1,+c.fric||0)));b.material.restitution=Math.sqrt(Math.max(0,Math.min(1,+c.bounce||0)));
var mc=null;if(c.col==='mesh'){MP=MP||MeshPhys(C,W);mc=MP.shape(gb,s.toArray(),dyn||c.cvx)}
if(mc)b.addShape(mc.sh,mc.off);else b.addShape(c.col==='sphere'?new C.Sphere(Math.max(he[0],he[1],he[2])):new C.Box(new C.Vec3(he[0],he[1],he[2])),new C.Vec3(ce[0],ce[1],ce[2]));
b.position.set(v.x,v.y,v.z);b.quaternion.set(q.x,q.y,q.z,q.w);b.allowSleep=false;W.addBody(b);it.dyn=dyn;it.at=v.toArray();it.aq=q.toArray();it.fix=v.toArray();return b}
function add(ob){if(ob.isHead||!ob.o.p||ob.o.lt)return;var c=physOf(ob.o);if(c.col==='none')return;var it={ob:ob,c:c};it.b=build(it);if(it.b)L.push(it)}
function clear(){L.forEach(function(it){W.removeBody(it.b)});L=[];acc=0}
function step(dt){L=L.filter(function(it){if(it.ob.dead){W.removeBody(it.b);return false}return true});
L.forEach(function(it){var b=it.b,g=it.ob.g;b.collisionResponse=g.visible;wt(g);
if(s.toArray().some(function(x,k){return Math.abs(x-it.s[k])>1e-6})){var lv=b.velocity.clone(),av=b.angularVelocity.clone();W.removeBody(b);b=it.b=build(it);b.velocity.copy(lv);b.angularVelocity.copy(av);it.go=it.at;return}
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
else if(e.k==='button'){var bim=e.a&&img(e.a),brr=e.rr==null?10:+e.rr;if(bim){x.save();uiRR(x,e.x,e.y,e.w,e.h,brr);x.clip();x.drawImage(bim,e.x,e.y,e.w,e.h);if(pr===e.id||hov===e.id){x.fillStyle=pr===e.id?'rgba(0,0,0,.25)':'rgba(255,255,255,.18)';x.fillRect(e.x,e.y,e.w,e.h)}x.restore()}else{x.fillStyle=uiShade(e.c,pr===e.id?-.25:hov===e.id?.18:0);uiRR(x,e.x,e.y,e.w,e.h,brr);x.fill()}x.fillStyle=e.tc||'#fff';x.font=uiFont(e);x.textAlign='center';x.textBaseline='middle';x.fillText(String(txt(e.t)),e.x+e.w/2,e.y+e.h/2+(pr===e.id?1:0));x.textAlign='left'}
else if(e.k==='img'){var im=e.a&&img(e.a);if(im)x.drawImage(im,e.x,e.y,e.w,e.h);else if(ed){x.globalAlpha*=.6;x.strokeStyle='#888';x.setLineDash([5,4]);x.strokeRect(e.x+.5,e.y+.5,e.w-1,e.h-1);x.setLineDash([]);x.fillStyle='#888';x.font='14px sans-serif';x.textBaseline='middle';x.fillText(e.a?'loading…':'no image',e.x+8,e.y+e.h/2)}}});x.globalAlpha=1}
/* a screen is drawn larger than its size in canvas pixels (up to 4×, at most 2048 px on its long side) so text and edges stay sharp; drawing still uses canvas pixels */
function uiCanvas(S,max){var w=+S.w||512,h=+S.h||256,k=Math.max(1,Math.min(4,(max||2048)/Math.max(w,h))),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);var x=c.getContext('2d');x.setTransform(k,0,0,k,0,0);x.imageSmoothingQuality='high';return{c:c,x:x}}
function uiTex(c){var t=new THREE.CanvasTexture(c);t.anisotropy=16;return t}
function uiHitEl(S,px,py,btn){for(var i=S.els.length-1;i>=0;i--){var e=S.els[i];if(e.hid||(btn&&e.k!=='button'))continue;if(px>=Math.min(e.x,e.x+e.w)&&px<=Math.max(e.x,e.x+e.w)&&py>=Math.min(e.y,e.y+e.h)&&py<=Math.max(e.y,e.y+e.h))return e}return null}
function imgMime(ext){ext=String(ext).toLowerCase();return ext==='svg'?'image/svg+xml':ext==='png'?'image/png':ext==='gif'?'image/gif':ext==='webp'?'image/webp':'image/jpeg'}
/* the look of the VR laser pointers at the start: c color, l length in metres */
function lasOf(P){var v=P.vr||{};return{c:v.lc||'#ffffff',l:v.ll==null?3:+v.ll||0}}
function Game(P,el,assets){
var R=new THREE.WebGLRenderer({antialias:true});R.xr.enabled=true;R.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(R.domElement);var cv=R.domElement;cv.style.cssText='width:100%;height:100%;display:block;touch-action:none';
if(getComputedStyle(el).position==='static')el.style.position='relative';
var sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.05,200),rig=new THREE.Group();cam.position.y=1.6;rig.add(cam);sc.add(rig);var sunL=setupScene(sc,P),lit=litOn(P),sunO=null;R.shadowMap.enabled=lit;R.shadowMap.type=THREE.PCFSoftShadowMap;
var HATS={start:1,boot:1,whenb:1,recv:1,whenui:1,cstart:1},DT=0,FRN=0,tm=0,say={t:"",u:0},V={},O={},T=[],ck=new THREE.Clock(),rt0=performance.now(),K={},wp=new THREE.Vector3(),yaw=0,pit=0,dn=null,ac;
function fmt(s){return String(s).replace(/\{([^{}]+)\}/g,function(m,k){return V[k]==null?0:V[k]})}
var hc=document.createElement('canvas');hc.width=512;hc.height=256;var hx=hc.getContext('2d'),ht=new THREE.CanvasTexture(hc),hud=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.6),new THREE.MeshBasicMaterial({map:ht,transparent:true,depthTest:false})),hs=null;hud.position.z=-1;hud.renderOrder=99;cam.add(hud);
var US=[],IM={},uhov=null,upr=null;
function imOf(id){if(IM[id]!==undefined)return IM[id]&&IM[id].complete&&IM[id].naturalWidth?IM[id]:null;IM[id]=null;var a=(P.assets||[]).find(function(x){return x.id===id});if(!a||!SA[id])return null;var im=new Image();im.onload=function(){US.forEach(function(u){u.key=null})};im.src=URL.createObjectURL(new Blob([SA[id]],{type:imgMime(a.ext)}));IM[id]=im;return null}
function uiClear(){US.forEach(function(u){u.mesh.parent&&u.mesh.parent.remove(u.mesh);u.mesh.geometry.dispose();u.tex.dispose();u.mesh.material.dispose()});US=[]}
function uiLoad(S){uiClear();(JSON.parse(JSON.stringify(S.ui||[]))).forEach(function(s,i){s.w=+s.w||512;s.h=+s.h||256;var u0=uiCanvas(s),c=u0.c,t=uiTex(c),hudm=s.mode!=='panel',W=hudm?s.w*1.2/512:(+s.pw||1.2),m=new THREE.Mesh(new THREE.PlaneGeometry(W,W*s.h/s.w),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:!hudm,side:THREE.DoubleSide}));
if(hudm){m.position.z=-1;m.renderOrder=90+i;cam.add(m)}else{var p=s.p||[0,1.5,-3];m.position.set(+p[0]||0,+p[1]||0,+p[2]||0);m.rotation.y=(+s.ry||0)*D;sc.add(m)}s.vis=s.vis==null?1:s.vis;US.push({S:s,cv:c,x:u0.x,tex:t,mesh:m,key:null})})}
function scrOf(id){for(var i=0;i<US.length;i++)if(US[i].S.id===id)return US[i];return null}
function elOf(id){for(var i=0;i<US.length;i++){var e=US[i].S.els.find(function(x){return x.id===id});if(e)return e}return null}
function uiHit(rc){var b=null,d=1e9;US.forEach(function(u){if(!u.S.vis)return;var h=rc.intersectObject(u.mesh,false)[0];if(!h||!h.uv)return;var e=uiHitEl(u.S,h.uv.x*u.S.w,(1-h.uv.y)*u.S.h,1);if(!e)return;var dd=u.S.mode==='panel'?h.distance:-1e3+(-u.mesh.renderOrder);if(dd<d){d=dd;b=e}});return b}
function uiRays(){var rs=[];if(R.xr.isPresenting)CT.forEach(function(c){rs.push(ctlRay(c))});else if(ptr.ok){var rc=new THREE.Raycaster();rc.setFromCamera({x:ptr.x,y:ptr.y},cam);rs.push(rc)}return rs}
function uiClick(e){if(!e)return;OB.forEach(function(ob){if(!ob.dead)ob.sx.forEach(function(s){s.h==='whenui'&&s.a[0]===e.id&&spawn(ob,s)})})}
function drawUI(){var hv=null;uiRays().some(function(rc){return hv=uiHit(rc)});uhov=hv?hv.id:null;US.forEach(function(u){u.mesh.visible=!!u.S.vis;if(!u.S.vis)return;var tx=u.S.els.map(function(e){return e.t!=null?fmt(e.t):''}).join('\u0001'),k=JSON.stringify(u.S.els)+tx+uhov+upr;if(k===u.key)return;u.key=k;uiDraw(u.x,u.S,fmt,imOf,uhov,upr);u.tex.needsUpdate=true})}
function drawHud(){var sy=say.u>0?fmt(say.t):'',s='#'+sy;if(s===hs)return;hs=s;hx.clearRect(0,0,512,256);if(sy){hx.font='bold 26px sans-serif';hx.textAlign='center';hx.textBaseline='bottom';hx.lineWidth=5;hx.strokeStyle='#000';hx.fillStyle='#fff';hx.strokeText(sy,256,246);hx.fillText(sy,256,246);hx.textAlign='left'}ht.needsUpdate=true}
function beep(f,d){try{actx();var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.1;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+(d||.15))}catch(e){}}
/* objects named in blocks: '_self' is the object running the block; positions are in the world (the head is the camera) */
function tgt(id,ob){return id==='_self'?ob:O[id]||null}
/* touching: the objects' world-space boxes overlap (or meet); the head is a 25 cm box around the camera, hidden or deleted objects touch nothing */
function boxOf(ob){if(ob.dead||ob.o.id===P.engine.bg)return null;if(ob.isHead)return new THREE.Box3().setFromCenterAndSize(cam.getWorldPosition(new THREE.Vector3()),new THREE.Vector3(.25,.25,.25));if(!ob.g.visible||ob.off)return null;var b=new THREE.Box3().setFromObject(ob.g);return b.isEmpty()?null:b}
/* a scene object named in "touching" means the object or any of its clones; myself is only this one */
function insts(id,ob){var t=tgt(id,ob);return !t?[]:id==='_self'||!CN?[t]:OB.filter(function(x){return x===t||(x.cln&&x.o===t.o)})}
function touchOb(A,B){var a=boxOf(A),b=boxOf(B);return !!(a&&b&&a.intersectsBox(b))}
function wpos(ob,v){return ob.isHead?cam.getWorldPosition(v):ob.g.getWorldPosition(v)}
function propOf(ob,k){if(k==='size')return ob.sz;if(/effect$/.test(k))return fxOf(ob)[k.split(' ')[0]];var ax='xyz'.indexOf(k[0]);if(/position/.test(k))return wpos(ob,new THREE.Vector3()).getComponent(ax);var e=new THREE.Euler();if(ob.isHead)e.setFromQuaternion(cam.getWorldQuaternion(new THREE.Quaternion()),'YXZ');else e.copy(ob.g.rotation);return Math.round([e.x,e.y,e.z][ax]/D*1e4)/1e4}
/* VR controller buttons (xr-standard gamepad): A/B on the right controller, X/Y on the left, 3 = thumbstick press */
function faceBtn(nm){var m={A:['right',4],B:['right',5],X:['left',4],Y:['left',5],'left stick':['left',3],'right stick':['right',3]}[nm],s=R.xr.getSession&&R.xr.getSession(),v=false;if(m&&s)s.inputSources.forEach(function(i){var b=i.handedness===m[0]&&i.gamepad&&i.gamepad.buttons[m[1]];if(b&&b.pressed)v=true});return v}
/* graphic effects: color (a hue shift, 200 = all the way round), brightness (-100 black to 100 white) and opacity (0 to 100) */
function fxOf(ob){return ob.fx||(ob.fx={color:0,brightness:0,opacity:100})}
function fxSet(ob,k,v){var f=fxOf(ob);if(!(k in f))return;f[k]=k==='opacity'?Math.max(0,Math.min(100,v)):k==='brightness'?Math.max(-100,Math.min(100,v)):v;fxUp(ob)}
function fxUp(ob){if(ob.isHead)return;ownMesh(ob);var f=fxOf(ob),hs=(((f.color%200)+200)%200)/200,br=f.brightness/100,op=f.opacity/100,c=new THREE.Color(),W=new THREE.Color(1,1,1),hsl={};
ob.g.traverse(function(m){if(!m.isMesh)return;var ms=Array.isArray(m.material)?m.material:[m.material],ca=m.geometry&&m.geometry.attributes.color;
if(ca&&ms.some(function(mt){return mt.vertexColors})){var o=m.userData.c0||(m.userData.c0=ca.array.slice()),A=ca.array;for(var i=0;i<A.length;i+=3){c.setRGB(o[i],o[i+1],o[i+2]);if(hs){c.getHSL(hsl);c.setHSL((hsl.h+hs)%1,hsl.s,hsl.l)}if(br>0)c.lerp(W,br);else if(br<0)c.multiplyScalar(1+br);A[i]=c.r;A[i+1]=c.g;A[i+2]=c.b}ca.needsUpdate=true}
ms.forEach(function(mt){if(mt.userData.t0===undefined)mt.userData.t0=mt.transparent;if(!mt.vertexColors)mt.color.setScalar(Math.max(0,1+br));var t=op<1||mt.userData.t0;if(mt.transparent!==t){mt.transparent=t;mt.needsUpdate=true}mt.opacity=op;if(!mt.userData.t0)mt.depthWrite=op>=1})})}
/* clones, as in Scratch: a copy of the object as it is now (place, turn, size, effects, hidden or not) that runs the same scripts. Only scene objects that are not lights
   can be cloned. Clones share the mesh of what they came from (userData.shr) until an effect recolours one of them. NQ holds "when I start as a clone" scripts, which run in the same frame */
var CN=0,NQ=[],CMX=P.cl&&P.cl.inf?Infinity:P.cl&&P.cl.max!=null?+P.cl.max||0:300;
function ownMesh(ob){ob.g.children.forEach(function(m){if(!m.userData.shr)return;m.userData.shr=0;m.geometry=m.geometry.clone();m.material=Array.isArray(m.material)?m.material.map(function(x){return x.clone()}):m.material.clone()})}
function mkClone(T0){if(!T0||T0.dead||T0.lt||T0.pnl||!(T0.cln||SO.indexOf(T0)>=0)||CN>=CMX)return;var g=new THREE.Group(),s=T0.g,ob=mkOb(T0.o,g);g.position.copy(s.position);g.rotation.copy(s.rotation);g.scale.copy(s.scale);g.visible=s.visible;g.userData.id=T0.o.id;
s.children.forEach(function(m){var c=new THREE.Mesh(m.geometry,m.material);c.castShadow=m.castShadow;c.receiveShadow=m.receiveShadow;c.userData.c0=m.userData.c0;m.userData.shr=c.userData.shr=1;g.add(c)});
ob.cln=1;ob.sz=T0.sz;if(T0.fx)ob.fx={color:T0.fx.color,brightness:T0.fx.brightness,opacity:T0.fx.opacity};sc.add(g);OB.push(ob);CN++;if(PW)PW.add(ob);ob.sx.forEach(function(q){if(q.h==='cstart'){spawn(ob,q);NQ.push(T[T.length-1])}})}
function rmClone(ob){if(!ob.cln||ob.dead)return;ob.dead=1;ob.g.visible=false;sc.remove(ob.g);CN--;OB=OB.filter(function(x){return x!==ob});T=T.filter(function(t){return t.ob!==ob});ob.g.children.forEach(function(m){if(m.userData.shr)return;m.geometry.dispose();[].concat(m.material).forEach(function(x){x.dispose()})})}
function rbOf(ob){var it=PW&&PW.get(ob);return it&&it.dyn?it:null}
/* velocities, in metres per second. A rigid body's comes from the physics; anything else is measured from how far it moved in the last frame (velUp), where a jump of more than 2 m counts as a teleport */
function velOf(ob){var it=rbOf(ob);if(it)return new THREE.Vector3(it.b.velocity.x,it.b.velocity.y,it.b.velocity.z);ob.vw=1;return ob.vv?ob.vv.clone():new THREE.Vector3()}
function velUp(dt){OB.forEach(function(ob){if(ob.dead||(ob.cln&&!ob.vw))return;var p=wpos(ob,new THREE.Vector3()),d=ob.vp?p.clone().sub(ob.vp):new THREE.Vector3(),l=d.length();ob.vp=p;if(dt>0)ob.vv=l>2||l<1e-6?d.set(0,0,0):d.divideScalar(dt)})}
function dist(ob){cam.getWorldPosition(wp);return ob.g.position.distanceTo(wp)}
function val(x,ob){if(!x||typeof x!=='object')return x;var a=x.a||[],q=function(i){return val(a[i],ob)};switch(x.r){
case'var':return V[a[0]]==null?0:V[a[0]];case'dist':return dist(ob);case'facebtn':return faceBtn(a[0]);case'touchobj':var TB=insts(a[1],ob);return insts(a[0],ob).some(function(A){return TB.some(function(B){return A!==B&&touchOb(A,B)})});case'dist2':var A2=tgt(a[0],ob),B2=tgt(a[1],ob);return A2&&B2?wpos(A2,new THREE.Vector3()).distanceTo(wpos(B2,new THREE.Vector3())):0;case'prop':var T2=tgt(a[1],ob);return T2?propOf(T2,String(a[0])):0;case'x':return ob.g.position.x;case'y':return ob.g.position.y;case'z':return ob.g.position.z;case'timer':return tm;case'vel':var VX=tgt(a[1]||'_self',ob);return VX&&!VX.dead?velOf(VX)[a[0]==='y'?'y':a[0]==='z'?'z':'x']:0;case'velof':var VT=tgt(a[0],ob);return VT&&!VT.dead?velOf(VT).length():0;case'speed':var vi=rbOf(ob);return vi?vi.b.velocity.length():0;case'touching':return !!(PW&&PW.touching(ob));case'invr':return !!R.xr.isPresenting;case'btndown':return upr!=null&&upr===a[0];case'elget':var ue=elOf(a[1]);if(!ue)return 0;var pk=a[0];if(pk==='text')return ue.t==null?'':fmt(ue.t);if(pk==='shown')return!ue.hid;if(pk==='opacity')return Math.round((ue.o==null?1:ue.o)*100);if(pk==='width'||pk==='height'){var bx=uiBox(hx,ue,fmt);return pk==='width'?bx.w:bx.h}return ue[pk==='x'?'x':'y'];case'runtime':return (performance.now()-rt0)/1000;case'stick':return stick(a[0],a[1]);case'keyd':return !!K[kc(a[0])];case'mouse':return !!(dtDown()||cs[0].trigger||cs[1].trigger);case'pointing':return pointing(ob);case'anykey':return Object.keys(K).some(function(k){return K[k]});case'trig':return held(a[0],a[1]);case'near':return dist(ob)<(+q(0)||0);}return opVal(x,q,function(i){return tr(a[i],ob)})}
function sfx(k){({coin:[880,1320],jump:[330,660],hit:[160,110],laser:[1200,300]}[k]||[440]).forEach(function(f,i){setTimeout(function(){beep(f,.1)},i*90)})}
function szUp(ob){if(ob.isHead)return;var k=ob.sz/100,s=ob.o.s||[1,1,1];ob.g.scale.set(s[0]*k,s[1]*k,s[2]*k)}
/* move and slide in the same frame add up to no more than the larger of the two, so going diagonally is not faster */
function stepMv(ob,f,s){if(ob.mvT!==FRN){ob.mvT=FRN;ob.mvF=ob.mvS=ob.mvX=ob.mvZ=0}ob.mvF+=f;ob.mvS+=s;var F=ob.mvF,S=ob.mvS,k=F&&S?Math.max(Math.abs(F),Math.abs(S))/Math.hypot(F,S):1,y=yw(ob),dx=(-Math.sin(y)*F+Math.cos(y)*S)*k,dz=(-Math.cos(y)*F-Math.sin(y)*S)*k,p=ob.g.position;p.x+=dx-ob.mvX;p.z+=dz-ob.mvZ;ob.mvX=dx;ob.mvZ=dz}
/* "set position/rotation/both to object". The player's feet go to the place and only their heading turns, so the view never tips over; hands are set relative to their controller */
function setTo(ob,T,k){if(!T||T===ob||T.dead)return;var g=ob.g,par=g.parent,v=wpos(T,new THREE.Vector3()),q=(T.isHead?cam:T.g).getWorldQuaternion(new THREE.Quaternion());
if(k!=='position'){if(ob.isHead)g.rotation.y+=new THREE.Euler().setFromQuaternion(q,'YXZ').y-camYaw();else if(!T.isHead&&T.g.parent===par)g.rotation.copy(T.g.rotation);
else{if(par)q.premultiply(par.getWorldQuaternion(new THREE.Quaternion()).invert());var e=new THREE.Euler().setFromQuaternion(q),f=function(x){return x>0?x-Math.PI:x+Math.PI},x=f(e.x),z=f(e.z);if(Math.abs(x)+Math.abs(z)<Math.abs(e.x)+Math.abs(e.z))e.set(x,Math.PI-e.y,z);g.rotation.copy(e)}}
if(k!=='rotation'){if(ob.isHead){var c=cam.getWorldPosition(new THREE.Vector3());g.position.set(g.position.x+v.x-c.x,v.y,g.position.z+v.z-c.z)}else g.position.copy(par?par.worldToLocal(v):v)}}
function camYaw(){return new THREE.Euler().setFromQuaternion(cam.getWorldQuaternion(new THREE.Quaternion()),'YXZ').y}
function yw(ob){return ob.isHead?camYaw():ob.g.rotation.y}
function stick(hd,ax){var s=R.xr.getSession&&R.xr.getSession(),v=0;if(s)s.inputSources.forEach(function(i){if(i.handedness===hd&&i.gamepad&&i.gamepad.axes.length>3)v=i.gamepad.axes[ax==='x'?2:3]});return v}
function kc(v){v=String(v);return v==='space'?'Space':v.length===1?'Key'+v.toUpperCase():'Arrow'+v[0].toUpperCase()+v.slice(1)}
function bcast(m){OB.forEach(function(ob){if(!ob.dead)ob.sx.forEach(function(s){s.h==='recv'&&String(val(s.a[0],ob))===String(m)&&spawn(ob,s)})})}
function* run(B,ob){for(var b of B){var a=b.a,g=function(i){return val(a[i],ob)},n=function(i){return +g(i)||0},p=ob.g.position;switch(b.t){
case'fwd':case'side':stepMv(ob,b.t==='fwd'?n(0):0,b.t==='side'?n(0):0);break;
case'move':p.x+=n(0);p.y+=n(1);p.z+=n(2);break;
case'setpos':p.set(n(0),n(1),n(2));break;
case'setax':p[a[0]]=n(1);break;case'chax':p[a[0]]+=n(1);break;
case'turn':ob.g.rotation.y+=n(0)*D;break;case'rot':ob.g.rotation[a[0]]+=n(1)*D;break;case'setto':setTo(ob,tgt(g(1),ob),a[0]);break;case'setrot':ob.g.rotation[a[0]]=n(1)*D;break;
case'face':cam.getWorldPosition(wp);ob.g.rotation.y=Math.atan2(p.x-wp.x,p.z-wp.z);break;
case'glide':var d=n(3)||.01,t0=0,s0=p.clone(),e0=new THREE.Vector3(n(0),n(1),n(2));while(t0<d){t0+=DT;p.lerpVectors(s0,e0,Math.min(1,t0/d));yield 0}break;
case'size':ob.sz=n(0);szUp(ob);break;case'chsize':ob.sz+=n(0);szUp(ob);break;
case'show':if(ob.lt){ob.off=0;lightUp(ob.g,ob.lt,0)}else if(ob.pnl)ob.o.vis=1;else ob.g.visible=true;break;case'hide':if(ob.lt){ob.off=1;lightUp(ob.g,ob.lt,1)}else if(ob.pnl)ob.o.vis=0;else ob.g.visible=false;break;
case'say':say.t=String(g(0));say.u=n(1)||2;break;case'fx':fxSet(ob,a[0]||'color',n(1));break;case'chfx':fxSet(ob,a[0]||'color',(fxOf(ob)[a[0]||'color']||0)+n(1));break;case'clrfx':if(ob.fx){ob.fx=null;fxUp(ob)}break;
/* lights: these act on the light the blocks are in; anything else ignores them. Hidden lights keep their settings (intensity 0, so shaders are not rebuilt) */
case'ltset':case'ltchg':if(ob.lt){var lk=ltKey(a[0]),lm=lk==='so'?.01:1,lv=n(1)*lm+(b.t==='ltchg'?+ob.lt[lk]||0:0);ob.lt[lk]=lk==='so'?Math.max(0,Math.min(1,lv)):lk==='an'?Math.max(1,Math.min(170,lv)):Math.max(0,lv);lightUp(ob.g,ob.lt,ob.off)}break;
case'ltcol':if(ob.lt){ob.lt.c=String(g(0));lightUp(ob.g,ob.lt,ob.off)}break;
case'wait':yield n(0)||.01;break;case'resettm':rt0=performance.now();break;
case'uishow':case'uihide':var us=scrOf(a[0]);if(us)us.S.vis=b.t==='uishow'?1:0;break;
case'elshow':case'elhide':var ue=elOf(a[0]);if(ue)ue.hid=b.t==='elhide'?1:0;break;
case'eltext':var ue=elOf(a[0]);if(ue)ue.t=String(g(1));break;case'elcol':var ue=elOf(a[0]);if(ue)ue.c=String(g(1));break;
case'elpos':var ue=elOf(a[0]);if(ue){ue.x=n(1);ue.y=n(2)}break;case'elmove':var ue=elOf(a[0]);if(ue){ue.x+=n(1);ue.y+=n(2)}break;
case'elsize':var ue=elOf(a[0]);if(ue){if(ue.k==='text')ue.z=Math.max(1,n(2));else{ue.w=n(1);ue.h=n(2)}}break;
case'elop':var ue=elOf(a[0]);if(ue)ue.o=Math.max(0,Math.min(1,n(1)/100));break;case'elimg':var ue=elOf(a[0]);if(ue)ue.a=a[1];break;
case'push':var pi=rbOf(ob);if(pi){pi.b.applyImpulse(new CANNON.Vec3(n(0),n(1),n(2)),pi.b.position)}break;
case'setvel':var pi=rbOf(ob);if(pi)pi.b.velocity.set(n(0),n(1),n(2));break;case'setvelto':var sa=tgt(a[0],ob),sb=tgt(a[1],ob),pi=sa&&!sa.dead&&rbOf(sa);if(pi&&sb&&!sb.dead){var vv=velOf(sb);pi.b.velocity.set(vv.x,vv.y,vv.z)}break;case'chvel':var pi=rbOf(ob);if(pi){pi.b.velocity.x+=n(0);pi.b.velocity.y+=n(1);pi.b.velocity.z+=n(2)}break;
case'spin':var pi=rbOf(ob);if(pi)pi.b.angularVelocity.set(n(0)*D,n(1)*D,n(2)*D);break;case'setgrav':if(PW)PW.setG(n(0));break;
case'repeat':for(var i=0,c=n(0);i<c;i++){yield*run(b.k,ob);yield 0}break;
case'forever':for(;;){yield*run(b.k,ob);yield 0}
case'until':while(!tr(a[0],ob)){yield*run(b.k,ob);yield 0}break;
case'while':while(tr(a[0],ob)){yield*run(b.k,ob);yield 0}break;
case'waitu':while(!tr(a[0],ob))yield 0;break;
case'if':if(tr(a[0],ob))yield*run(b.k,ob);break;
case'ifelse':if(tr(a[0],ob))yield*run(b.k,ob);else yield*run(b.k2||[],ob);break;
case'set':var v=g(1);V[a[0]]=typeof v==='string'?(v!==''&&String(+v)===v?+v:v):typeof v==='boolean'?+v:v;break; /* text stays text ("007" too); plain numbers become numbers */
case'change':V[a[0]]=(+V[a[0]]||0)+n(1);break;
case'bcast':bcast(g(0));break;
case'beep':beep(n(0)||440);break;case'sfx':sfx(a[0]);break;
case'scene':goto=a[0];return;
case'snd':playSnd(a[0],ob);break;case'snduntil':var sr=playSnd(a[0],ob);while(!sr.done)yield 0;break;case'stopsnd':stopSnds();break;
case'laser':var lon=String(g(1))!=='off';if(a[0]!=='right')LZ.left=lon;if(a[0]!=='left')LZ.right=lon;break;case'lascol':case'laslen':['left','right'].forEach(function(s){if(a[0]===s||a[0]==='both'){if(b.t==='lascol')LQ[s].c=String(g(1));else LQ[s].l=Math.max(0,Math.min(200,n(1)))}});break;case'stopall':T.length=0;return;
case'clone':mkClone(tgt(a[0],ob));break;case'delclone':if(ob.cln){rmClone(ob);return}break;
case'del':if(ob.cln){rmClone(ob);return}if(ob.pnl)ob.o.vis=0;ob.g.visible=false;ob.dead=1;return}}}
function spawn(ob,s){T.push({g:run(s.b,ob),w:0,ob:ob,boot:s.h==='boot'})}
var ptrHold=0,ptr={x:0,y:0,ok:0},CT=[],cs=[{trigger:0,grip:0},{trigger:0,grip:0}],lz0=!(P.vr&&P.vr.laser===0),LZ={left:lz0,right:lz0},LQ={left:lasOf(P),right:lasOf(P)};
/* the line is 1 m long and stretched to its length; its look never changes how far pointing reaches */
function laserUp(){CT.forEach(function(c,i){var l=c.userData.laser,s=c.userData.hand||(i?'right':'left'),q=LQ[s];if(!l||!q)return;l.visible=!!LZ[s]&&q.l>0;l.scale.z=q.l||1;if(l.userData.c!==q.c){l.userData.c=q.c;l.material.color.set(q.c)}})}
function dtDown(){return ptrHold>0||(!!dn&&dn.m<5)}
function tr(x,ob){var v=val(x,ob);return v===true||(!!v&&v!=='false'&&v!=='0')}
function ctlRay(c){var rc=new THREE.Raycaster();rc.ray.origin.setFromMatrixPosition(c.matrixWorld);rc.ray.direction.set(0,0,-1).applyMatrix4(new THREE.Matrix4().extractRotation(c.matrixWorld));return rc}
function pointing(ob){if(ob.isHead||ob.dead||!ob.g.visible)return false;var rs=[];if(R.xr.isPresenting)CT.forEach(function(c){rs.push(ctlRay(c))});else if(ptr.ok){var rc=new THREE.Raycaster();rc.setFromCamera({x:ptr.x,y:ptr.y},cam);rs.push(rc)}return rs.some(function(rc){return rc.intersectObject(ob.g,true).length>0})}
function held(hd,b){var r=false;if((hd==='any'||hd==='right')&&b==='trigger'&&dtDown())r=true;CT.forEach(function(c,i){var h=c.userData.hand||(i?'right':'left');if((hd==='any'||hd===h)&&cs[i][b])r=true});return r}
function sxOf(o){return (o.stacks||[]).filter(function(s){return s.b[0]&&HATS[s.b[0].t]}).map(function(s){return{h:s.b[0].t,a:s.b[0].a,b:s.b.slice(1)}})}
function mkOb(o,g,hd){return{o:o,g:g,st:{},dead:0,sz:100,sx:sxOf(o),isHead:hd}}
(P.vars||[]).forEach(function(n){V[n]=0});
var SA={},DB={},SRC=[];Object.keys(assets||{}).forEach(function(k){var v=assets[k];SA[k]=typeof v==='string'?b64buf(v):v});
var TX={};function texOf(id){if(TX[id]!==undefined)return TX[id];var a=(P.assets||[]).find(function(x){return x.id===id});TX[id]=a&&SA[id]?imgTex(SA[id],imgMime(a.ext)):null;return TX[id]}
(P.assets||[]).forEach(function(a){if(a.kind==='model'&&SA[a.id]&&!MODELS[a.id]){try{MODELS[a.id]=parseModel(a.ext,SA[a.id])}catch(e){}}});
function actx(){ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}
function dec(id){return DB[id]||(DB[id]=actx().decodeAudioData(SA[id].slice(0)))}
/* a sound asset with d3.on plays from an object (d3.o, '_self' = the one running the block), fading to silence at d3.far metres. If that object is not in this scene it plays normally */
function playSnd(id,ob){var r={done:false},as=(P.assets||[]).find(function(x){return x.id===id}),d=as&&as.d3,at=d&&d.on?tgt(d.o||'_self',ob):null;if(!SA[id]){r.done=true;return r}dec(id).then(function(b){var c=actx(),s=c.createBufferSource(),p=null;s.buffer=b;
if(at){p=c.createPanner();p.channelCount=1;p.channelCountMode='explicit';p.panningModel='HRTF';p.distanceModel='linear';p.refDistance=1;p.maxDistance=Math.max(2,+d.far||20);p.rolloffFactor=1;S3.push({s:s,p:p,ob:at});ears();s.connect(p);p.connect(c.destination)}else s.connect(c.destination);
s.onended=function(){r.done=true;SRC=SRC.filter(function(x){return x!==s});S3=S3.filter(function(x){return x.s!==s})};s.start();SRC.push(s)},function(){r.done=true});return r}
/* every frame: the listener follows the player's head, and each 3D sound its object */
var S3=[];function ears(){if(!S3.length)return;var L=ac.listener,v=cam.getWorldPosition(new THREE.Vector3()),q=cam.getWorldQuaternion(new THREE.Quaternion()),f=new THREE.Vector3(0,0,-1).applyQuaternion(q),u=new THREE.Vector3(0,1,0).applyQuaternion(q);
if(L.positionX){L.positionX.value=v.x;L.positionY.value=v.y;L.positionZ.value=v.z;L.forwardX.value=f.x;L.forwardY.value=f.y;L.forwardZ.value=f.z;L.upX.value=u.x;L.upY.value=u.y;L.upZ.value=u.z}else{L.setPosition(v.x,v.y,v.z);L.setOrientation(f.x,f.y,f.z,u.x,u.y,u.z)}
S3.forEach(function(x){wpos(x.ob,v);x.p.positionX.value=v.x;x.p.positionY.value=v.y;x.p.positionZ.value=v.z})}
function stopSnds(){SRC.forEach(function(s){try{s.stop()}catch(e){}});SRC=[];S3=[]}
var E=P.engine,HA={left:new THREE.Group(),right:new THREE.Group()},OB=[],EO=[],SO=[],goto=null,PW=window.CANNON&&physUsed(P)?PhysWorld(P):null;
function anchor(){HA.left.position.set(-.3,-.3,-.6);HA.right.position.set(.3,-.3,-.6);cam.add(HA.left);cam.add(HA.right)}
anchor();var gl=makeObj(E.lhand,texOf),gr=makeObj(E.rhand,texOf);HA.left.add(gl);HA.right.add(gr);place(rig,E.head);rig.scale.set(1,1,1);
EO=[mkOb(E.head,rig,1),mkOb(E.lhand,gl),mkOb(E.rhand,gr),mkOb(E.bg,new THREE.Group())];
if(lit){var sg=makeLight(P.lit.o,0,0);sg.userData.lt=sunL;sc.add(sg);sunO=mkOb(P.lit.o,sg);sunO.lt=ltOf(P.lit.o);EO.push(sunO)}
var SKT={},skyN=0;function skyUp(S){var b=skyOf(P,S),k=++skyN,a=b.img&&(P.assets||[]).find(function(x){return x.id===b.img});sc.background=new THREE.Color(b.c);if(!a||!SA[a.id])return;if(SKT[a.id]){sc.background=SKT[a.id];return}skyTex(SA[a.id],imgMime(a.ext),function(t){if(!t)return;SKT[a.id]=t;if(k===skyN)sc.background=t})}
function loadScene(id){var S=P.scenes.find(function(s){return s.id===id})||P.scenes[0];skyUp(S);OB.slice().forEach(rmClone);NQ=[];SO.forEach(function(ob){sc.remove(ob.g);var l=ob.g.userData.lt;if(l&&l.shadow.map)l.shadow.map.dispose()});uiLoad(S);upr=null;
T=T.filter(function(t){return t.boot&&EO.indexOf(t.ob)>=0});
SO=S.objects.map(function(o){var g=o.lt?makeLight(o,lit,lit&&o.lt.vis):makeObj(o,texOf);sc.add(g);var ob=mkOb(o,g);if(o.lt)ob.lt=ltOf(o);return ob});litCap(sc);
/* panels run their own blocks: the panel's mesh is what they move, turn and resize */
var PO=US.filter(function(u){return u.S.mode==='panel'}).map(function(u){var ob=mkOb(u.S,u.mesh);ob.pnl=1;return ob});O={};OB=EO.concat(SO,PO);OB.forEach(function(ob){O[ob.o.id]=ob;ob.st={}});
if(PW){PW.clear();EO.concat(SO).forEach(PW.add)}
OB.forEach(function(ob){ob.sx.forEach(function(s){s.h==='start'&&spawn(ob,s)})})}
loadScene(P.start);
OB.forEach(function(ob){ob.sx.forEach(function(s){s.h==='boot'&&spawn(ob,s)})});
cv.onpointerdown=function(e){if(ac&&ac.state==='suspended')ac.resume();ptrHold=2;var r=cv.getBoundingClientRect();ptr.x=(e.clientX-r.left)/r.width*2-1;ptr.y=-((e.clientY-r.top)/r.height)*2+1;ptr.ok=1;if(!R.xr.isPresenting){var rc=new THREE.Raycaster();rc.setFromCamera({x:ptr.x,y:ptr.y},cam);var ub=uiHit(rc);if(ub){upr=ub.id;uiClick(ub);return}}dn={x:e.clientX,y:e.clientY,m:0}};
cv.onpointermove=function(e){var r=cv.getBoundingClientRect();ptr.x=(e.clientX-r.left)/r.width*2-1;ptr.y=-((e.clientY-r.top)/r.height)*2+1;ptr.ok=1;if(!dn)return;var dx=e.clientX-dn.x,dy=e.clientY-dn.y;dn.x=e.clientX;dn.y=e.clientY;dn.m+=Math.abs(dx)+Math.abs(dy);rig.rotation.y-=dx*.005;pit=Math.max(-1.4,Math.min(1.4,pit-dy*.005));cam.rotation.x=pit};
cv.onpointerleave=function(){ptr.ok=0};
cv.onpointerup=function(){dn=null;upr=null};
var kd=function(e){K[e.code]=1},ku=function(e){K[e.code]=0};addEventListener('keydown',kd);addEventListener('keyup',ku);
for(var i=0;i<2;i++)(function(c,i){CT.push(c);
var ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-1)]),new THREE.LineBasicMaterial({color:0xffffff}));c.add(ln);c.userData.laser=ln;
c.addEventListener('connected',function(e){var h=(e.data&&e.data.handedness)||(i?'right':'left');c.userData.hand=h;if(HA[h]){c.add(HA[h]);HA[h].position.set(0,0,0)}});
c.addEventListener('selectstart',function(){cs[i].trigger=1;var ub=uiHit(ctlRay(c));if(ub){upr=ub.id;uiClick(ub)}});c.addEventListener('selectend',function(){cs[i].trigger=0;upr=null});
c.addEventListener('squeezestart',function(){cs[i].grip=1});c.addEventListener('squeezeend',function(){cs[i].grip=0});rig.add(c)})(R.xr.getController(i),i);
R.xr.addEventListener('sessionend',anchor);
var vb=document.createElement('button');vb.textContent='Enter VR';vb.style.cssText='position:absolute;right:12px;bottom:12px;padding:10px 16px;border:0;border-radius:8px;background:#166534;color:#fff;font:600 14px sans-serif;cursor:pointer;display:none';el.appendChild(vb);
if(navigator.xr)navigator.xr.isSessionSupported('immersive-vr').then(function(ok){vb.style.display='block';if(!ok){vb.textContent='VR headset not detected';vb.disabled=true}}).catch(function(){});
vb.onclick=function(){navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']}).then(function(s){R.xr.setSession(s)})};
var ro=new ResizeObserver(function(){var w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()});ro.observe(el);
R.setAnimationLoop(function(){var dt=Math.min(ck.getDelta(),.1);DT=dt;tm+=dt;FRN++;if(say.u>0)say.u-=dt;
if(ptrHold>0)ptrHold--;
OB.forEach(function(ob){if(ob.dead)return;ob.sx.forEach(function(sr,i){if(sr.h==='whenb'){var c=tr(sr.a[0],ob);if(c&&!ob.st[i])spawn(ob,sr);ob.st[i]=c}})});
function stepT(t){if(t.ob.cln&&t.ob.dead)return;if(t.w>0){t.w-=dt;return}var r=t.g.next();if(r.done){var ix=T.indexOf(t);if(ix>=0)T.splice(ix,1)}else if(r.value>0)t.w=r.value}
NQ=[];T.slice().forEach(stepT);
/* new clones start now, so they are never seen where they were made; after 12 ms the rest wait for the next frame, so clones that make clones cannot freeze the game */
for(var nq=0,q0=performance.now();nq<NQ.length&&performance.now()-q0<12;nq++)if(T.indexOf(NQ[nq])>=0)stepT(NQ[nq]);
if(PW)PW.step(dt);velUp(dt);
if(goto){var g0=goto;goto=null;loadScene(g0)}
if(sunO)sunAim(sunL,sunO.g.quaternion,sunO.off||sunO.dead?0:sunO.lt.i);
ears();laserUp();drawUI();drawHud();R.render(sc,cam)});
return{phys:function(){return PW},clones:function(){return OB.filter(function(o){return o.cln})},lasers:function(){laserUp();return CT.map(function(c){return c.userData.laser.visible})},peek:function(x,id){var ob=O[id];return ob?val(x,ob):undefined},stop:function(){stopSnds();Object.keys(IM).forEach(function(k){IM[k]&&URL.revokeObjectURL(IM[k].src)});try{ac&&ac.close()}catch(e){}R.setAnimationLoop(null);removeEventListener('keydown',kd);removeEventListener('keyup',ku);ro.disconnect();R.dispose();el.innerHTML=''}}}
