var $=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,8),cl=x=>JSON.parse(JSON.stringify(x)),esc=s=>String(s).replace(/[<&>"]/g,'');
function h(t,p,...k){var e=document.createElement(t);for(var x in p||{})e[x]=p[x];k.flat(9).forEach(c=>{if(c!=null)e.append(c)});return e}
/* ---- mesh presets ---- */
function fromGeo(g,c,sc,of){var pa=g.attributes.position,ix=g.index,map={},v=[],f=[],id=[],i;
for(i=0;i<pa.count;i++){var p=[pa.getX(i)*sc[0]+of[0],pa.getY(i)*sc[1]+of[1],pa.getZ(i)*sc[2]+of[2]],k=p.map(x=>x.toFixed(4)).join();if(map[k]==null){map[k]=v.length;v.push(p)}id.push(map[k])}
var n=ix?ix.count:pa.count,q=j=>id[ix?ix.getX(j):j];for(i=0;i<n;i+=3){var a=q(i),b=q(i+1),d=q(i+2);if(a!=b&&b!=d&&a!=d)f.push([a,b,d,c])}return{v:v,f:f}}
var GF={cube:()=>new THREE.BoxGeometry(1,1,1),sphere:()=>new THREE.SphereGeometry(.5,8,6),cone:()=>new THREE.ConeGeometry(.5,1,10),cylinder:()=>new THREE.CylinderGeometry(.5,.5,1,10),pyramid:()=>new THREE.ConeGeometry(.5,1,4),plane:()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)};
var pre=(n,c,sc,of)=>fromGeo(GF[n](),c,sc||[1,1,1],of||[0,0,0]);
function merge(a,b){var o=a.v.length;b.f.forEach(f=>a.f.push([f[0]+o,f[1]+o,f[2]+o,f[3]]));a.v=a.v.concat(b.v);return a}
var OBJ={Cube:()=>[[0,.5,-3],[1,1,1],pre('cube','#3b82f6')],Ball:()=>[[0,.5,-3],[1,1,1],pre('sphere','#ef4444')],Cone:()=>[[0,.5,-3],[1,1,1],pre('cone','#f59e0b')],Cylinder:()=>[[0,.5,-3],[1,1,1],pre('cylinder','#14b8a6')],
Tree:()=>[[3,0,-5],[1,1,1],merge(pre('cylinder','#8b5a2b',[.25,1,.25],[0,.5,0]),pre('cone','#22a05a',[1.2,1.6,1.2],[0,1.8,0]))],Ground:()=>[[0,0,0],[24,1,24],pre('plane','#5fa36a')],Coin:()=>[[0,0,-3],[1,1,1],pre('cube','#facc15',[.5,.5,.1],[0,1,0])]};
function mkO(k,p,sc){var d=OBJ[k]();return{id:uid(),name:k,p:p||d[0],r:[0,0,0],s:d[1],m:d[2],stacks:sc||[]}}
function dp0(){var coin=(x,z)=>mkO('Coin',[x,0,z],[{x:30,y:30,b:[{t:'near',a:[1.3]},{t:'change',a:['score',1]},{t:'beep',a:[880]},{t:'del',a:[]}]},{x:30,y:230,b:[{t:'start',a:[]},{t:'forever',a:[],k:[{t:'turn',a:[4]}]}]}]);
return{ver:3,vars:['score'],name:'My VR Game',sky:'#8ec5ff',hud:[{id:uid(),k:'rect',x:14,y:10,w:150,h:44,c:'#000000',o:.45},{id:uid(),k:'text',x:26,y:18,w:0,h:0,z:28,c:'#ffffff',t:'Score: {score}'}],
objects:[mkO('Ground'),mkO('Cube',[0,.5,-4],[{x:30,y:30,b:[{t:'start',a:[]},{t:'set',a:['score',0]},{t:'forever',a:[],k:[{t:'turn',a:[1.5]}]}]},{x:330,y:30,b:[{t:'click',a:[]},{t:'change',a:['score',1]},{t:'beep',a:[660]}]}]),mkO('Tree'),coin(-2,-2),coin(2,-3)]}}
function engDefault(loco){var o=(id,n,m)=>({id:id,name:n,p:[0,0,0],r:[0,0,0],s:[1,1,1],m:m,stacks:[]}),mr=(x,op,y)=>({r:'math',a:[x,op,y]}),kd=k=>({r:'keyd',a:[k]}),st=(hd,ax)=>({r:'stick',a:[hd,ax]});
var e={head:o('head','Head',pre('sphere','#e8b48a',[.25,.3,.25])),lhand:o('lhand','Left Hand',pre('cube','#e8b48a',[.08,.08,.16])),rhand:o('rhand','Right Hand',pre('cube','#e8b48a',[.08,.08,.16])),bg:{id:'bg',name:'Background',stacks:[]}};
if(loco)e.head.stacks.push({x:30,y:30,b:[{t:'boot',a:[]},{t:'forever',a:[],k:[{t:'fwd',a:[mr(st('left','y'),'*',-.06)]},{t:'fwd',a:[mr(kd('w'),'*',.06)]},{t:'fwd',a:[mr(kd('s'),'*',-.06)]},{t:'side',a:[mr(st('left','x'),'*',.06)]},{t:'side',a:[mr(kd('d'),'*',.06)]},{t:'side',a:[mr(kd('a'),'*',-.06)]},{t:'turn',a:[mr(st('right','x'),'*',-2)]}]}]});return e}
function migrate4(p){if(p.ver>=4)return;var id=uid();p.scenes=[{id:id,name:'Scene 1',objects:p.objects||[]}];delete p.objects;p.start=p.cur=id;p.engine=engDefault(1);
p.scenes[0].objects.forEach(o=>o.stacks.forEach(s=>walk(s.b,b=>{if(b.t==='grip'){b.t='ctl';b.a=['any','grip']}})));p.ver=4}
function migrate5(p){if(p.ver>=5)return;var cm=(o,x,y)=>({r:o==='>'?'gt':o==='<'?'lt':'eq',a:[x,y]});
var fix=l=>l.forEach(b=>{if(b.t==='if'||b.t==='until'||b.t==='waitu')b.a=[cm(b.a[1],b.a[0],b.a[2])];else if(b.t==='ifnear'){b.t='if';b.a=[{r:'near',a:[b.a[0]]}]}if(b.k)fix(b.k)});
var hat={click:b=>[{r:'and',a:[{r:'pointing',a:[]},{r:'mouse',a:[]}]}],near:b=>[{r:'near',a:[b.a[0]]}],key:b=>[{r:'keyd',a:[b.a[0]]}],ctl:b=>[{r:'trig',a:[b.a[0],b.a[1]]}]};
[p.engine.head,p.engine.lhand,p.engine.rhand,p.engine.bg].concat(...p.scenes.map(s=>s.objects)).forEach(o=>o.stacks.forEach(s=>{if(s.b[0]&&hat[s.b[0].t]){s.b[0]={t:'whenb',a:hat[s.b[0].t](s.b[0])}}fix(s.b)}));p.ver=5}
function dp(){var p=dp0();migrate4(p);migrate5(p);p.assets=[];return p}
function blank(){var id=uid();return{ver:5,assets:[],name:'My VR Game',sky:'#8ec5ff',vars:[],hud:[],engine:engDefault(0),scenes:[{id:id,name:'Scene 1',objects:[]}],start:id,cur:id}}
function installP(p){Object.defineProperty(p,'objects',{configurable:true,enumerable:false,get(){return scn(p).objects},set(v){scn(p).objects=v}});return p}
var scn=p=>{p=p||P;return p.scenes.find(s=>s.id===p.cur)||p.scenes[0]};
var P=installP(dp()),sel=P.objects[1].id,btab='scene',tab='code',hover='scene',playing=0,K={},msel=[],pc='#3b82f6',ENG=()=>[P.engine.head,P.engine.lhand,P.engine.rhand,P.engine.bg],isEng=id=>['head','lhand','rhand','bg'].includes(id),cur=()=>ENG().find(o=>o.id===sel)||P.objects.find(o=>o.id===sel),eachObj=fn=>{ENG().forEach(fn);P.scenes.forEach(s=>s.objects.forEach(fn))};
function toast(m){var t=$('#toast');t.textContent=m;clearTimeout(t.k);t.classList.remove('out');t.style.display='block';t.style.animation='none';void t.offsetWidth;t.style.animation='';t.k=setTimeout(()=>{t.classList.add('out');t.k=setTimeout(()=>t.style.display='none',260)},2300)}
/* ---- generic 3D view: orbit, WASD fly, move/rotate/scale gizmo ---- */
function View(el,cb){var R=new THREE.WebGLRenderer({antialias:true}),S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.05,500),root=new THREE.Group(),gz=new THREE.Group(),H=[],cols=[0xff4444,0x44cc44,0x4488ff],mv=null,v={S:S,root:root,dirty:1,tool:'move',th:.6,ph:1.05,rad:9,tg:new THREE.Vector3(0,1,0)};
el.append(R.domElement);S.background=new THREE.Color(0x1b2a21);S.add(root,gz,new THREE.HemisphereLight(0xffffff,0x445566,.9),new THREE.GridHelper(40,40,0x888888,0x555555));var dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(5,10,4);S.add(dl);
for(let i=0;i<3;i++){var ax=new THREE.Vector3().setComponent(i,1),ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),ax]),new THREE.LineBasicMaterial({color:cols[i],depthTest:false})),hd=new THREE.Mesh(new THREE.BoxGeometry(.01,.01,.01),new THREE.MeshBasicMaterial({color:cols[i],depthTest:false}));ln.renderOrder=hd.renderOrder=999;hd.position.copy(ax);hd.userData.ax=i;gz.add(ln,hd);H.push(hd)}
gz.visible=false;
v.setTool=t=>{v.tool=t;H.forEach((hd,i)=>{hd.geometry.dispose();hd.geometry=t==='move'?new THREE.ConeGeometry(.09,.3,10):t==='rotate'?new THREE.TorusGeometry(.12,.035,6,14):new THREE.BoxGeometry(.2,.2,.2);hd.rotation.set(0,0,0);if(t==='move'){if(i==0)hd.rotation.z=-Math.PI/2;if(i==2)hd.rotation.x=Math.PI/2}});v.dirty=1};v.setTool('move');
v.scr=p=>{var q=p.clone().project(cam);return{x:(q.x+1)/2*el.clientWidth,y:(1-q.y)/2*el.clientHeight}};
v.ray=(x,y)=>{var rc=new THREE.Raycaster();rc.setFromCamera({x:x/el.clientWidth*2-1,y:-(y/el.clientHeight)*2+1},cam);return rc};
v.upd=()=>{var p=cb.pivot();gz.visible=!!p;if(p)gz.position.copy(p);v.dirty=1};
var c=R.domElement;
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);var r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;mv={x:e.clientX,y:e.clientY,m:0,g:null};
if(gz.visible){gz.updateMatrixWorld(true);var best=22;H.forEach(hd=>{var s=v.scr(hd.getWorldPosition(new THREE.Vector3())),d=Math.hypot(s.x-x,s.y-y);if(d<best){best=d;mv.g=hd.userData.ax}});
if(mv.g!=null){var ax=new THREE.Vector3().setComponent(mv.g,1),a=v.scr(gz.position),b=v.scr(gz.position.clone().addScaledVector(ax,gz.scale.x)),l=Math.hypot(b.x-a.x,b.y-a.y)||1;mv.pp=l;mv.dx=(b.x-a.x)/l;mv.dy=(b.y-a.y)/l;mv.u=l/gz.scale.x}}};
c.onpointermove=e=>{if(!mv)return;var dx=e.clientX-mv.x,dy=e.clientY-mv.y;mv.x=e.clientX;mv.y=e.clientY;mv.m+=Math.abs(dx)+Math.abs(dy);
if(mv.g!=null){var d=dx*mv.dx+dy*mv.dy,t=v.tool;cb.drag(t,mv.g,t==='move'?d/mv.u:t==='rotate'?d*.7:Math.max(.05,1+d/mv.pp));v.upd()}else{v.th-=dx*.01;v.ph=Math.max(.1,Math.min(3,v.ph-dy*.01));v.dirty=1}};
c.onpointerup=e=>{if(mv&&mv.m<5&&mv.g==null){var r=c.getBoundingClientRect();cb.click(e.clientX-r.left,e.clientY-r.top,e.shiftKey)}mv=null};
c.onwheel=e=>{e.preventDefault();v.rad=Math.max(1.5,Math.min(80,v.rad*(1+e.deltaY*.001)));v.dirty=1};
v.step=(dt,act)=>{if(act){var f=(K.KeyW?1:0)-(K.KeyS?1:0),s=(K.KeyD?1:0)-(K.KeyA?1:0),u=(K.KeyE?1:0)-(K.KeyQ?1:0);if(f||s||u){var sp=dt*Math.max(3,v.rad)*.8;v.tg.x+=(-Math.sin(v.th)*f+Math.cos(v.th)*s)*sp;v.tg.z+=(-Math.cos(v.th)*f-Math.sin(v.th)*s)*sp;v.tg.y+=u*sp;v.dirty=1}}
var w=el.clientWidth,hh=el.clientHeight;if(!w||!hh)return;if(w!==v.w||hh!==v.h){v.w=w;v.h=hh;R.setSize(w,hh,false);cam.aspect=w/hh;cam.updateProjectionMatrix();v.dirty=1}
if(v.dirty){cam.position.set(v.tg.x+v.rad*Math.sin(v.ph)*Math.sin(v.th),v.tg.y+v.rad*Math.cos(v.ph),v.tg.z+v.rad*Math.sin(v.ph)*Math.cos(v.th));cam.lookAt(v.tg);gz.scale.setScalar(gz.position.distanceTo(cam.position)*.17);R.render(S,cam);v.dirty=0}};
return v}
/* ---- scene view (the stage) ---- */
var EOFF={head:[0,1.6,0],lhand:[-.3,1.25,-.4],rhand:[.3,1.25,-.4]};
function vpos(o){var f=EOFF[o.id];if(!f)return o.p.slice();var b=o.id==='head'?[0,0,0]:P.engine.head.p;return[o.p[0]+b[0]+f[0],o.p[1]+b[1]+f[1],o.p[2]+b[2]+f[2]]}
function vplace(g,o){place(g,Object.assign({},o,{p:vpos(o)}))}
var gOf=id=>SV.root.children.find(c=>c.userData.id===id),bx=null,SV=View($('#stage'),{
pivot:()=>{var o=cur();return o&&o.p?new THREE.Vector3().fromArray(vpos(o)):null},
drag:(t,a,d)=>{var o=cur();if(!o||!o.p)return;if(t==='move')o.p[a]+=d;else if(t==='rotate')o.r[a]+=d;else o.s[a]=Math.max(.02,o.s[a]*d);if(o.id==='head')ssync();else{vplace(gOf(o.id),o);bx&&bx.update()}props()},
click:(x,y)=>{var hit=SV.ray(x,y).intersectObjects(SV.root.children.filter(c=>c.userData.id),true)[0];if(hit){var m=hit.object;while(!m.userData.id)m=m.parent;selo(m.userData.id)}}});
SV.tg.set(0,1,-2);
function ssync(){SV.root.traverse(m=>m.geometry&&m.geometry.dispose());SV.root.clear();SV.S.background=new THREE.Color(P.sky);
['head','lhand','rhand'].forEach(k=>{var o=P.engine[k],g=makeObj(o);vplace(g,o);SV.root.add(g)});P.objects.forEach(o=>SV.root.add(makeObj(o)));bx=null;var g=gOf(sel);if(g){bx=new THREE.BoxHelper(g,0xffee00);SV.root.add(bx)}SV.upd()}
function selo(id){sel=id;msel=[];if(isEng(id))btab='engine';else if(btab==='engine')btab='scene';spUI();ssync();if(tab==='code')showTab();if(tab==='model')mdraw()}
function gotoScene(id){P.cur=id;sel=P.objects[0]&&P.objects[0].id;msel=[];spUI();ssync();if(tab==='code'||tab==='model')showTab()}
function tiles(){var s=$('#sp .tl');if(!s)return;s.innerHTML='';
if(btab==='project'){P.scenes.forEach(sc=>s.append(h('div',{className:'tile'+(sc.id===P.cur?' on':''),onclick:()=>gotoScene(sc.id)},h('i',{style:'background:#2f7d4f'}),(sc.id===P.start?'★ ':'')+sc.name)));return}
(btab==='engine'?ENG():P.objects).forEach(o=>s.append(h('div',{className:'tile'+(o.id===sel?' on':''),onclick:()=>selo(o.id)},h('i',{style:'background:'+(o.id==='bg'?P.sky:o.m&&o.m.f[0]?o.m.f[0][3]:'#999')}),o.name)))}
function props(){var s=$('#sp .pr');if(!s)return;s.innerHTML='';
if(btab==='project'){var c=scn();s.append(h('label',{className:'f'},'Scene name',h('input',{value:c.name,onchange:e=>{c.name=e.target.value||'Scene';spUI();if(tab==='code')showTab()}})),h('span',{className:'mu',textContent:c.id===P.start?'This is the starting scene.':'Not the starting scene.'}));return}
var o=cur();if(!o)return;
if(o.id==='bg'){s.append(h('label',{className:'f'},'Background color',h('input',{type:'color',value:P.sky,oninput:e=>{P.sky=e.target.value;SV.S.background=new THREE.Color(P.sky);SV.dirty=1}})));return}
var up=()=>{if(o.id==='head')ssync();else{vplace(gOf(o.id),o);bx&&bx.update();SV.upd()}},eng=isEng(o.id),pl=o.id==='head'?'start ':eng?'offset ':'';
if(!eng)s.append(h('label',{className:'f'},'Name',h('input',{value:o.name,onchange:e=>{o.name=e.target.value;tiles()}})));
s.append(...[[pl+'x',o.p,0],[pl+'y',o.p,1],[pl+'z',o.p,2],['rot x',o.r,0],['rot y',o.r,1],['rot z',o.r,2],['size x',o.s,0],['size y',o.s,1],['size z',o.s,2]].map(a=>num(a[0],a[1],a[2],up,.1)))}
function num(l,o,k,cb,st){return h('label',{className:'f'},l,h('input',{type:'number',step:st||.1,value:+(+o[k]).toFixed(3),oninput:e=>{o[k]=+e.target.value;cb()}}))}
function toolbar(v,key){var b=h('span',{});[['move','Move (1)'],['rotate','Rotate (2)'],['scale','Scale (3)']].forEach(t=>b.append(h('button',{className:v.tool===t[0]?'on':'',textContent:t[1],onclick:()=>{v.setTool(t[0]);key()}})));return b}
function tl(){var t=$('#tl');t.innerHTML='';t.append(toolbar(SV,tl),h('span',{className:'mu',textContent:scn().name}))}
function addScene(){var s={id:uid(),name:'Scene '+(P.scenes.length+1),objects:[]};P.scenes.push(s);gotoScene(s.id)}
function dupScene(){var c=cl(scn());c.id=uid();c.name+=' copy';c.objects.forEach(o=>o.id=uid());P.scenes.push(c);gotoScene(c.id)}
function delScene(){if(P.scenes.length<2)return toast('A project needs at least one scene');var c=scn();confirmUI('Delete "'+c.name+'" and everything in it?',()=>{P.scenes=P.scenes.filter(s=>s.id!==c.id);if(P.start===c.id)P.start=P.scenes[0].id;eachObj(o=>o.stacks.forEach(s=>walk(s.b,b=>{if(b.t==='scene'&&b.a[0]===c.id)b.a[0]=P.start})));gotoScene(P.scenes[0].id)},'Delete scene')}
function spUI(anim){var sp=$('#sp');sp.innerHTML='';if(anim){sp.classList.add('swap');setTimeout(()=>sp.classList.remove('swap'),320)}
var tabs=h('div',{className:'tabs'},[['engine','Engine'],['project','Project'],['scene','Scene']].map(t=>h('button',{className:btab===t[0]?'on':'',textContent:t[1],onclick:()=>{btab=t[0];if(btab==='engine'&&!isEng(sel))sel='head';else if(btab==='scene'&&isEng(sel))sel=P.objects[0]&&P.objects[0].id;msel=[];spUI(1);ssync();if(tab==='code')showTab();if(tab==='model')mdraw()}}))),top,hint;
if(btab==='scene'){top=h('div',{},h('button',{className:'on',textContent:'＋ Add object',onclick:addObjectUI}),h('button',{textContent:'🗑 Delete (Backspace)',onclick:()=>delKey('scene')}));hint='Stage: drag to orbit, WASD to fly, Q/E down/up, scroll to zoom, click to select. Keys 1/2/3 choose Move/Rotate/Scale.'}
else if(btab==='engine'){top=h('div',{className:'mu'},'Engine objects belong to the whole project, cannot be deleted, and keep running when scenes change.');hint='Head: the player. Nothing moves the player until you code it in the Code tab. Hands follow your controllers (on desktop they float in front of the camera). Background: choose its color; its scripts run for the whole project.'}
else{top=h('div',{},h('button',{textContent:'＋ New scene',onclick:addScene}),h('button',{textContent:'Duplicate',onclick:dupScene}),h('button',{textContent:'★ Start here',onclick:()=>{P.start=P.cur;spUI()}}),h('button',{textContent:'🗑 Delete',onclick:delScene}));hint='Each scene has its own objects. Use a "switch to scene" block to change scenes while playing. ★ marks the scene the game starts in. Click a scene to edit it.'}
sp.append(tabs,top,h('div',{className:'tl'}),h('div',{className:'pr'}),h('div',{className:'mu'},hint));tiles();props();tl()}
/* ---- blocks ---- */
var AX=['x','y','z'],OPS=['>','<','='];
var CATS=[['Events','#ffbf00',['boot','start','whenb','recv','bcast']],['Motion','#4c97ff',['fwd','side','move','setpos','setax','chax','turn','rot','glide','face']],['Looks','#14b8a6',['size','chsize','show','hide','say']],['Sound','#e0629a',['beep','sfx','snd','snduntil','stopsnd']],
['Flow','#ffab19',['wait','repeat','forever','while','until','waitu','if','ifelse','scene','stopall','del']],['Control','#e5533d',[],['stick','keyd','anykey','mouse','pointing','trig']],['Sensing','#5cb1d6',[],['dist','x','y','z','timer','near']],['Operators','#59c059',[],['math','rand','and','or','not','gt','lt','eq']],['Variables','#ff8c1a',['set','change']]];
var BL={boot:['when game starts',[],1],start:['when scene starts',[],1],whenb:['when {} becomes true',['@bool'],1],recv:['when I receive {}',['message1'],1],bcast:['broadcast {}',['message1']],
fwd:['move {} steps',[1]],side:['slide {} steps sideways',[1]],move:['change position x{} y{} z{}',[0,.5,0]],setpos:['go to x{} y{} z{}',[0,1,-3]],setax:['set {} to {}',[AX,0]],chax:['change {} by {}',[AX,1]],turn:['turn {} degrees',[15]],rot:['rotate {} by {} degrees',[AX,15]],glide:['glide to x{} y{} z{} in {} seconds',[0,1,-3,1]],face:['point toward player',[]],
size:['set size to {} %',[100]],chsize:['change size by {}',[10]],show:['show',[]],hide:['hide',[]],say:['say {} for {} seconds',['Hello!',2]],beep:['play beep {} Hz',[440]],sfx:['play built-in sound {}',[['coin','jump','hit','laser']]],snd:['play sound {}',['@sound']],snduntil:['play sound {} until done',['@sound']],stopsnd:['stop all sounds',[]],
wait:['wait {} seconds',[1]],repeat:['repeat {}',[10],0,1],forever:['forever',[],0,1],while:['while {}',['@bool'],0,1],until:['repeat until {}',['@bool'],0,1],waitu:['wait until {}',['@bool']],if:['if {} then',['@bool'],0,1],ifelse:['if {} then',['@bool'],0,1,1],scene:['switch to scene {}',['@scene']],stopall:['stop all scripts',[]],del:['delete this',[]],
set:['set {} to {}',['@var',0]],change:['change {} by {}',['@var',1]]};
var KEYS=['space','up','down','left','right','w','a','s','d','e','f','q','r'];
var RP={dist:['distance to player',[]],x:['my x',[]],y:['my y',[]],z:['my z',[]],rand:['pick random {} to {}',[1,10]],timer:['timer',[]],stick:['{} thumbstick {}',[['left','right'],['x','y']]],math:['{} {} {}',[0,['+','-','*','/'],0]],
and:['{} and {}',['@bool','@bool'],1],or:['{} or {}',['@bool','@bool'],1],not:['not {}',['@bool'],1],gt:['{} > {}',[0,0],1],lt:['{} < {}',[0,0],1],eq:['{} = {}',[0,0],1],
mouse:['mouse down',[],1],anykey:['any key pressed',[],1],pointing:['pointing at this object',[],1],keyd:['key {} pressed',[KEYS],1],trig:['{} controller {} held',[['any','left','right'],['trigger','grip']],1],near:['player within {} m',[2],1]};
var isB=r=>!!(RP[r.r]&&RP[r.r][2]),cc=t=>CATS.find(c=>c[2].includes(t))[1],rcol=r=>r.r==='var'?'#ff8c1a':['stick','keyd','anykey','mouse','pointing','trig'].includes(r.r)?'#e5533d':['math','rand','and','or','not','gt','lt','eq'].includes(r.r)?'#59c059':'#5cb1d6',dflt=x=>Array.isArray(x)?x[0]:x==='@bool'?null:x==='@var'?(P.vars[0]||''):x==='@sound'?(sounds()[0]||{id:''}).id:x==='@scene'?(P.scenes.find(s=>s.id!==P.cur)||P.scenes[0]).id:x;
function rep(r,a,i,def){var e=h('span',{className:'rep'+(isB(r)?' bool':'')});e.style.setProperty('--c',rcol(r));e._r={a:a,i:i,def:def==='@bool'?null:def==null||typeof def==='object'?0:def};if(r.r==='var')e.append(r.a[0]);else RP[r.r][0].split('{}').forEach((s,k,ar)=>{e.append(s);if(k<ar.length-1)e.append(inp(r.a,k,RP[r.r][1][k]))});return e}
function inp(a,i,def){var v=a[i];if(v&&typeof v==='object')return rep(v,a,i,def);if(def==='@bool'){var bs=h('span',{className:'bslot'});bs._a=a;bs._i=i;return bs}var e;
if(def==='@scene'){e=h('select',{},P.scenes.map(s=>h('option',{value:s.id,textContent:s.name})));e.value=v}
else if(def==='@sound'){var ss=sounds();e=h('select',{},(ss.length?ss:[{id:'',name:'(no sounds yet)'}]).map(s=>h('option',{value:s.id,textContent:s.name})));e.value=v}
else if(def==='@var'||Array.isArray(def)){e=h('select',{},(def==='@var'?P.vars:def).map(x=>h('option',{textContent:x})));e.value=v}
else{e=h('input',{type:typeof def==='number'?'number':'text',value:v,step:'any'});e._a=a;e._i=i}
e.oninput=e.onchange=()=>a[i]=e.value;return e}
function fill(row,t,a){var d=BL[t];d[0].split('{}').forEach((s,k,arr)=>{row.append(s);if(k<arr.length-1)row.append(inp(a,k,d[1][k]))})}
var slotAt=(e,r)=>document.elementsFromPoint(e.clientX,e.clientY).find(x=>x._a&&(x.tagName==='INPUT'||(x.classList.contains('bslot')&&r&&isB(r)))),hot=s=>{[].forEach.call(document.querySelectorAll('.hot'),x=>x.classList.remove('hot'));if(s)s.classList.add('hot')};
/* ---- variables ---- */
function walk(l,fn){l.forEach(b=>{fn(b,l);if(b.k)walk(b.k,fn);if(b.k2)walk(b.k2,fn)})}
function prune(l,f){for(var i=l.length-1;i>=0;i--){if(f(l[i]))l.splice(i,1);else{if(l[i].k)prune(l[i].k,f);if(l[i].k2)prune(l[i].k2,f)}}}
function repWalk(a,fn){a.forEach((x,i)=>{if(x&&typeof x==='object'){fn(x,a,i);repWalk(x.a||[],fn)}})}
function eachRep(fn){eachObj(o=>{o.stacks.forEach(s=>walk(s.b,b=>repWalk(b.a,fn)));(o.loose||[]).forEach(it=>repWalk(it.r.a||[],fn))})}
function dialog(title,body,btns){var m=h('div',{className:'ov'});m.append(h('div',{className:'card',style:'width:min(380px,92vw)'},h('b',{textContent:title}),body,h('div',{},btns(m))));document.body.append(m);return m}
function ask(title,val,ok){var ti=h('input',{value:val,style:'width:100%'}),go=m=>ok(ti.value.trim(),m),m=dialog(title,ti,m=>[h('button',{className:'on',textContent:'OK',onclick:()=>go(m)}),h('button',{textContent:'Cancel',onclick:()=>m.remove()})]);ti.onkeydown=e=>{if(e.key==='Enter')go(m);if(e.key==='Escape')m.remove()};ti.focus();ti.select()}
function confirmUI(msg,ok,label){dialog(label?'Delete?':'Start over?',h('div',{textContent:msg}),m=>[h('button',{className:'on',textContent:label||'Start new project',onclick:()=>{m.remove();ok()}}),h('button',{textContent:'Cancel',onclick:()=>m.remove()})])}
function mkVar(){ask('New variable name','',(n,m)=>{if(!n||/[{}]/.test(n))return toast('Type a name without { or }');if(P.vars.includes(n))return toast('That variable already exists');P.vars.push(n);m.remove();showTab()})}
function renVar(o){ask('Rename variable',o,(n,m)=>{if(!n||/[{}]/.test(n)||(n!==o&&P.vars.includes(n)))return toast('Pick a different name');eachObj(ob=>ob.stacks.forEach(s=>walk(s.b,b=>{if((b.t==='set'||b.t==='change')&&b.a[0]===o)b.a[0]=n})));eachRep(r=>{if(r.r==='var'&&r.a[0]===o)r.a[0]=n});eachObj(ob=>(ob.loose||[]).forEach(it=>{if(it.r.r==='var'&&it.r.a[0]===o)it.r.a[0]=n}));P.hud.forEach(e=>{if(e.t)e.t=e.t.split('{'+o+'}').join('{'+n+'}')});P.vars[P.vars.indexOf(o)]=n;m.remove();showTab()})}
function delVar(n){eachObj(o=>{o.stacks.forEach(s=>prune(s.b,b=>(b.t==='set'||b.t==='change')&&b.a[0]===n));o.stacks=o.stacks.filter(s=>s.b.length)});eachRep((r,a,i)=>{if(r.r==='var'&&r.a[0]===n)a[i]=0});eachObj(o=>{o.loose=(o.loose||[]).filter(it=>!(it.r.r==='var'&&it.r.a[0]===n))});P.vars=P.vars.filter(x=>x!==n);showTab()}
function migrate(p){if(p.ver>=3)return;p.vars=[];var add=n=>{if(n&&!p.vars.includes(n))p.vars.push(n)};
p.objects.forEach(o=>{o.stacks=o.stacks||[];o.stacks.forEach(s=>prune(s.b,b=>b.t==='color'));o.stacks=o.stacks.filter(s=>s.b.length);o.stacks.forEach(s=>walk(s.b,b=>{if(b.t==='set'||b.t==='change')add(b.a[0]);if(b.t==='if'){add(b.a[0]);b.a[0]={r:'var',a:[b.a[0]]}}if(b.t==='size')b.a[0]=(+b.a[0]||1)*100}))});
(p.hud||[]).forEach(e=>(e.t||'').replace(/\{([^{}]+)\}/g,(m,k)=>add(k)));p.ver=3}
var landed=null,bsel=null,bselL=null,fl=null,stacks=()=>{var o=cur();return o?o.stacks:[]};
function list(arr,cls){var w=h('div',{className:cls});arr.forEach(b=>{var d=BL[b.t],e=h('div',{className:'blk'+(d[3]?' c':'')+(d[2]?' hat':'')+(b===bsel?' sel':'')+(b===landed?' landed':'')}),r=h('div');e._b=b;e._l=arr;e.style.setProperty('--c',cc(b.t));fill(r,b.t,b.a);e.append(r);if(b.k)e.append(list(b.k,'kids'));if(b.k2){e.append(h('div',{className:'els',textContent:'else'}));e.append(list(b.k2,'kids'))}w.append(e)});return w}
function wsDraw(){var sa=$('#sa'),o=cur();if(!sa)return;sa.innerHTML='';if(!o){sa.append(h('div',{className:'mu',style:'position:absolute;left:12px;top:8px',textContent:'Add an object (＋ Add object, bottom right) to start coding.'}));return}o.stacks.forEach(s=>sa.append(h('div',{className:'stack',style:'left:'+s.x+'px;top:'+s.y+'px'},list(s.b,'stk'))));(o.loose||[]).forEach(it=>{var pe=rep(it.r,it,'r',0);pe._loose=it;sa.append(h('div',{className:'stack lr',style:'left:'+it.x+'px;top:'+it.y+'px'},pe))});
if(!o.stacks.length&&!(o.loose||[]).length)sa.append(h('div',{className:'mu',style:'position:absolute;left:12px;top:8px;max-width:380px',textContent:'Drag blocks here to program '+o.name+'. Drag any block to move it along with everything below it. Drop blocks on the palette, right-click them, or press Backspace to delete.'}))}
function tidy(){var y=20,o=cur(),sa=$('#sa');[].forEach.call(sa.querySelectorAll('.stack:not(.lr)'),(e,i)=>{var s=stacks()[i];s.x=20;s.y=y;e.style.left='20px';e.style.top=y+'px';y+=e.offsetHeight+20});[].forEach.call(sa.querySelectorAll('.stack.lr'),(e,i)=>{var it=o.loose[i];it.x=20;it.y=y;e.style.left='20px';e.style.top=y+'px';y+=e.offsetHeight+14})}
function delBlock(b,arr){var i=arr.indexOf(b);if(i<0)return;arr.splice(i,1);if(!arr.length){var k=stacks().findIndex(s=>s.b===arr);if(k>=0)stacks().splice(k,1)}if(bsel===b)bsel=null;wsDraw()}
var newB=t=>{var d=BL[t],b={t:t,a:d[1].map(dflt)};if(d[3])b.k=[];if(d[4])b.k2=[];return b};
function press(e,begin,click){if(e.button||e.target.closest('input,select'))return;e.preventDefault();var x0=e.clientX,y0=e.clientY,go=0,id=e.pointerId,mv,up,cx;
var done=(ev,cancel)=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',cx);document.body.classList.remove('grabbing');if(go)endFl(ev,cancel);else if(click&&!cancel)click()};
mv=ev=>{if(ev.pointerId!==id)return;if(!go&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>4){go=1;document.body.classList.add('grabbing');begin(ev)}if(go)moveFl(ev)};
up=ev=>{if(ev.pointerId===id)done(ev)};cx=ev=>{if(ev.pointerId===id)done(ev,1)};
addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',cx)}
function startFl(t,ev,ox,oy){wsDraw();var el=h('div',{className:'fl'},list(t,'stk'));document.body.append(el);fl={t:t,el:el,ox:ox,oy:oy,sn:null}}
function findSnap(){var r=fl.el.getBoundingClientRect(),hf=BL[fl.t[0].t][2],best=32,sn=null;
[].forEach.call($('#sa').querySelectorAll('.blk'),be=>{var b=be._b,l=be._l,br=be.getBoundingClientRect(),d;
if(!hf){d=Math.hypot(r.left-br.left,r.top-br.bottom);if(d<best){best=d;sn={l:l,i:l.indexOf(b)+1,x:br.left,y:br.bottom,w:br.width}}
if(b.k){var kr=be.querySelector(':scope>.kids').getBoundingClientRect();d=Math.hypot(r.left-kr.left-4,r.top-kr.top-2);if(d<best){best=d;sn={l:b.k,i:0,x:kr.left+4,y:kr.top+2,w:Math.max(60,br.width-16)}}}if(b.k2){var k2=be.querySelectorAll(':scope>.kids')[1].getBoundingClientRect();d=Math.hypot(r.left-k2.left-4,r.top-k2.top-2);if(d<best){best=d;sn={l:b.k2,i:0,x:k2.left+4,y:k2.top+2,w:Math.max(60,br.width-16)}}}}
var st=stacks().find(s=>s.b===l);if(st&&l[0]===b&&!BL[b.t][2]){d=Math.hypot(r.left-br.left,r.bottom-br.top);if(d<best){best=d;sn={st:st,x:br.left,y:br.top,w:br.width}}}});return sn}
function moveFl(e){if(!fl)return;fl.el.style.left=(e.clientX-fl.ox)+'px';fl.el.style.top=(e.clientY-fl.oy)+'px';if(fl.rep){hot(slotAt(e,fl.rep));return}var n=fl.sn=findSnap(),s=$('#snap');s.style.display=n?'block':'none';if(n){s.style.left=n.x+'px';s.style.top=(n.y-2)+'px';s.style.width=n.w+'px'}}
function endFl(e,keep){var f=fl;fl=null;$('#snap').style.display='none';hot(null);if(f.rep){var sl=slotAt(e,f.rep),sar=$('#sa').getBoundingClientRect(),er=f.el.getBoundingClientRect(),ok=!keep&&e.clientX>=sar.left,o=cur();f.el.remove();if(ok&&sl)sl._a[sl._i]=cl(f.rep);else if((ok||keep)&&o)(o.loose=o.loose||[]).push({x:Math.max(0,er.left-sar.left+$('#sa').scrollLeft),y:Math.max(0,er.top-sar.top+$('#sa').scrollTop),r:cl(f.rep)});wsDraw();return}var sa=$('#sa'),sr=sa.getBoundingClientRect(),r=f.el.getBoundingClientRect(),t=f.t;f.el.remove();
if(!keep&&e.clientX<sr.left){bsel=null}
else if(!keep&&f.sn&&f.sn.st){f.sn.st.b.unshift(...t);f.sn.st.y=Math.max(0,f.sn.st.y-r.height)}
else if(!keep&&f.sn)f.sn.l.splice(f.sn.i,0,...t);
else stacks().push({x:Math.max(0,r.left-sr.left+sa.scrollLeft),y:Math.max(0,r.top-sr.top+sa.scrollTop),b:t});landed=t[0];wsDraw();landed=null}
function startRep(r,ev,ox,oy){wsDraw();var el=h('div',{className:'fl'},rep(r,[],0,0));document.body.append(el);fl={rep:r,el:el,ox:ox,oy:oy}}
function palRep(r){var e=rep(r,[],0,0);e.onpointerdown=ev=>{if(!cur()){toast('Add an object first');return}var q=e.getBoundingClientRect(),ox=ev.clientX-q.left,oy=ev.clientY-q.top;press(ev,x=>startRep(cl(r),x,ox,oy),null)};return e}
function goCat(pal,hd,ci){pal._lock=ci;[].forEach.call(document.querySelectorAll('#rail button'),(b,i)=>b.classList.toggle('cur',i===ci));var first=hd===pal.querySelector('h4'),top=first?0:hd.getBoundingClientRect().top-pal.getBoundingClientRect().top+pal.scrollTop-6;pal.scrollTo({top:top,behavior:'smooth'})}
function codeUI(p){bsel=null;var pal=h('div',{id:'pal'}),sa=h('div',{id:'sa'}),rail=h('div',{id:'rail'});
CATS.forEach((c,ci)=>{var hd=h('h4',{textContent:c[0]});pal.append(hd);
if(c[0]==='Sound'){pal.append(h('button',{textContent:'Upload Sound',onclick:()=>{tab='sounds';showTab(1);uploadSound()}}));sounds().forEach(s=>pal.append(h('div',{className:'vr snd'},h('span',{className:'sn',textContent:s.name,title:s.name}),h('button',{textContent:'▶',title:'Preview',onclick:()=>prevSnd(s.id)}),h('button',{textContent:'✂',title:'Edit in the Sounds tab',onclick:()=>{selSnd=s.id;tab='sounds';showTab(1)}}),h('button',{textContent:'✎',title:'Rename',onclick:()=>renSnd(s.id)}),h('button',{textContent:'×',title:'Delete sound',onclick:()=>delSnd(s.id)}))))}
if(c[0]==='Variables'){pal.append(h('button',{textContent:'Make a Variable',onclick:mkVar}));P.vars.forEach(n=>pal.append(h('div',{className:'vr'},palRep({r:'var',a:[n]}),h('button',{textContent:'✎',title:'Rename',onclick:()=>renVar(n)}),h('button',{textContent:'×',title:'Delete variable',onclick:()=>delVar(n)}))))}
(c[3]||[]).forEach(t=>pal.append(h('div',{className:'vr'},palRep({r:t,a:RP[t][1].map(dflt)}))));
c[2].forEach(t=>{var e=h('div',{className:'blk'+(BL[t][2]?' hat':'')});e.style.setProperty('--c',c[1]);fill(e,t,BL[t][1].map(dflt));if(BL[t][4])e.append(h('div',{className:'els',textContent:'else'}));
e.onpointerdown=ev=>{if(!cur()){toast('Add an object first');return}var r=e.getBoundingClientRect(),ox=ev.clientX-r.left,oy=ev.clientY-r.top;press(ev,x=>startFl([newB(t)],x,ox,oy),()=>{var k=stacks().length%8;stacks().push({x:30+k*16,y:30+k*16,b:[newB(t)]});wsDraw()})};pal.append(e)});
rail.append(h('button',{onclick:()=>goCat(pal,hd,ci)},h('i',{style:'background:'+c[1]}),c[0]))});
rail.append(h('button',{textContent:'Tidy up',title:'Arrange scripts in a column',onclick:tidy}));
sa.onpointerdown=e=>{if(e.target.closest('input,select'))return;var re=e.target.closest('.rep');
if(re&&re._loose){var it=re._loose,r1=re.getBoundingClientRect(),ox1=e.clientX-r1.left,oy1=e.clientY-r1.top;press(e,ev=>{var o=cur();o.loose.splice(o.loose.indexOf(it),1);startRep(it.r,ev,ox1,oy1)},null);return}
if(re&&re._r){var q=re._r,r0=re.getBoundingClientRect(),ox0=e.clientX-r0.left,oy0=e.clientY-r0.top;press(e,ev=>{var r=q.a[q.i];q.a[q.i]=q.def;startRep(r,ev,ox0,oy0)},null);return}
var be=e.target.closest('.blk');if(!be||!be._b)return;var b=be._b,arr=be._l,r=be.getBoundingClientRect(),ox=e.clientX-r.left,oy=e.clientY-r.top;
press(e,ev=>{var i=arr.indexOf(b),st=stacks().find(s=>s.b===arr),t;if(st&&i===0){stacks().splice(stacks().indexOf(st),1);t=st.b}else t=arr.splice(i);startFl(t,ev,ox,oy)},()=>{bsel=b;bselL=arr;wsDraw()})};
sa.oncontextmenu=e=>{e.preventDefault();var re=e.target.closest('.rep');if(re&&re._loose){var o=cur();o.loose.splice(o.loose.indexOf(re._loose),1);wsDraw();return}if(re&&re._r){re._r.a[re._r.i]=re._r.def;wsDraw();return}var be=e.target.closest('.blk');if(be&&be._b)delBlock(be._b,be._l)};
p.append(rail,pal,sa);wsDraw();var hds=[].slice.call(pal.querySelectorAll('h4')),rbs=[].slice.call(rail.children),gap=h('div'),spy=()=>{if(pal._lock!=null)return;var t=pal.getBoundingClientRect().top+28,c=0;hds.forEach((x,i)=>{if(x.getBoundingClientRect().top<=t)c=i});if(pal.scrollTop+pal.clientHeight>=pal.scrollHeight-2&&pal.scrollTop>0)c=hds.length-1;rbs.forEach((b,i)=>b.classList.toggle('cur',i===c&&i<hds.length))},fit=()=>{var last=hds[hds.length-1],lt=last.getBoundingClientRect().top-pal.getBoundingClientRect().top+pal.scrollTop,sec=pal.scrollHeight-gap.offsetHeight-lt;gap.style.height=Math.max(0,pal.clientHeight-sec-8)+'px'};pal.append(gap);pal.onwheel=pal.ontouchmove=pal.onpointerdown=()=>{pal._lock=null};new ResizeObserver(fit).observe(pal);fit();pal.onscroll=spy;spy()}
/* ---- model editor ---- */
var mvEl=h('div',{className:'vw'}),M=()=>{var o=cur();return o&&o.m},cen=()=>{var m=M(),c=new THREE.Vector3();msel.forEach(i=>c.add(new THREE.Vector3().fromArray(m.v[i])));return c.divideScalar(msel.length)};
var MV=View(mvEl,{pivot:()=>msel.length&&M()?cen():null,
drag:(t,a,d)=>{var m=M(),c=cen(),ca=c.getComponent(a);msel.forEach(i=>{var v=m.v[i];if(t==='move')v[a]+=d;else if(t==='scale')v[a]=ca+(v[a]-ca)*d;else{var u=(a+1)%3,w=(a+2)%3,s=Math.sin(d*D),k=Math.cos(d*D),pu=v[u]-c.getComponent(u),pw=v[w]-c.getComponent(w);v[u]=c.getComponent(u)+pu*k-pw*s;v[w]=c.getComponent(w)+pu*s+pw*k}});mdraw()},
click:(x,y,sh)=>{var m=M();if(!m)return;var best=14,bi=-1;m.v.forEach((v,i)=>{var s=MV.scr(new THREE.Vector3().fromArray(v)),d=Math.hypot(s.x-x,s.y-y);if(d<best){best=d;bi=i}});if(bi<0){if(!sh)msel=[]}else{var k=msel.indexOf(bi);if(sh){k<0?msel.push(bi):msel.splice(k,1)}else msel=[bi]}mdraw();MV.upd()}});
function mdraw(){var m=M(),r=MV.root;r.traverse(x=>x.geometry&&x.geometry.dispose());r.clear();MV.upd();if(!m)return;
r.add(new THREE.Mesh(geoOf(m),new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide,roughness:.7})));
var lp=[];m.f.forEach(f=>{for(var i=0;i<3;i++)lp.push(...m.v[f[i]],...m.v[f[(i+1)%3]])});var lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));r.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x222222})));
var pg=new THREE.BufferGeometry(),cs=[];m.v.forEach((v,i)=>cs.push(...(msel.includes(i)?[1,.8,0]:[1,1,1])));pg.setAttribute('position',new THREE.Float32BufferAttribute(m.v.flat(),3));pg.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));
var pt=new THREE.Points(pg,new THREE.PointsMaterial({size:9,sizeAttenuation:false,vertexColors:true,depthTest:false}));pt.renderOrder=5;r.add(pt)}
function setP(n,add){var o=cur();if(!o)return toast('Add an object first');var f=pre(n,pc);if(add&&o.m.v.length)merge(o.m,f);else o.m=f;msel=[];mdraw()}
function mkFace(){var m=M(),s=msel;if(!m)return;if(s.length==3)m.f.push([s[0],s[1],s[2],pc]);else if(s.length==4)m.f.push([s[0],s[1],s[2],pc],[s[0],s[2],s[3],pc]);else return toast('Select 3 points (triangle) or 4 points (quad), in order, then press F');mdraw()}
function addV(){if(!M())return;var m=M(),c=msel.length?cen():new THREE.Vector3();m.v.push([c.x+.3,c.y+.3,c.z]);msel=[m.v.length-1];mdraw()}
function delV(){var m=M();if(!m||!msel.length)return;var keep=[],map={};m.v.forEach((v,i)=>{if(!msel.includes(i)){map[i]=keep.length;keep.push(v)}});m.f=m.f.filter(f=>f.slice(0,3).every(i=>map[i]!=null)).map(f=>[map[f[0]],map[f[1]],map[f[2]],f[3]]);m.v=keep;msel=[];mdraw()}
function paint(){if(!M())return;M().f.forEach(f=>{if(!msel.length||f.slice(0,3).every(i=>msel.includes(i)))f[3]=pc});mdraw()}
function modelUI(p){var oc=cur();if(oc&&oc.imp){var ia=(P.assets||[]).find(x=>x.id===oc.imp),im=MODELS[oc.imp];p.append(h('div',{className:'col'},h('div',{className:'mu',style:'padding:16px;max-width:480px'},h('b',{textContent:'Imported model: '+(ia?ia.name+'.'+ia.ext:'missing')}),h('p',{textContent:im?(im.pos.length/9|0)+' triangles. Imported models are locked: you can move, rotate and resize the object (the Scene tab, or the gizmo on the stage) but you cannot edit its points or faces.':'This model file is missing from the project, so a gray cube is shown instead.'}),h('p',{textContent:'To change its shape, edit the original file in a 3D program and import it again. For a mesh you can edit here, add a shape from the Scene tab.'}))));return}
var bar=h('div',{className:'bar'}),mk=(l,fn)=>h('button',{textContent:l,onclick:fn});
var tb=toolbar(MV,()=>showTab());bar.append(tb,mk('Select all',()=>{msel=(M()?M().v:[]).map((_,i)=>i);mdraw()}),mk('+ Point (V)',addV),mk('Make face (F)',mkFace),mk('Delete (⌫)',delV),h('input',{type:'color',value:pc,title:'Paint color',oninput:e=>pc=e.target.value}),mk('Paint faces',paint));
var b2=h('div',{className:'bar'},'Start from:',Object.keys(GF).map(n=>mk(n,()=>setP(n,0))),h('span',{},'Add shape:'),Object.keys(GF).map(n=>mk('+'+n,()=>setP(n,1))));
p.append(h('div',{className:'col'},bar,b2,mvEl,h('div',{className:'mu'},'Click points to select (Shift adds). Use the gizmo handles to move, rotate or scale the selection. WASD fly, Q/E down/up, drag to orbit, scroll to zoom. Make a face from 3 or 4 selected points.')));mdraw()}
/* ---- HUD (SVG) editor ---- */
var hsel=null,hd=null,htool='select',hcol='#ffffff';
function hdraw(){var s=$('#hs');if(!s)return;var e0=P.hud[hsel],sb='';
s.innerHTML='<rect width="512" height="256" fill="none" stroke="#888" stroke-dasharray="4"/>'+P.hud.map((e,i)=>{var a='data-i="'+i+'" fill="'+e.c+'" opacity="'+(e.o==null?1:e.o)+'"';return e.k==='rect'?'<rect '+a+' x="'+e.x+'" y="'+e.y+'" width="'+e.w+'" height="'+e.h+'"/>':e.k==='circle'?'<ellipse '+a+' cx="'+(e.x+e.w/2)+'" cy="'+(e.y+e.h/2)+'" rx="'+e.w/2+'" ry="'+e.h/2+'"/>':'<text '+a+' x="'+e.x+'" y="'+e.y+'" font-size="'+e.z+'" font-weight="700" style="dominant-baseline:hanging">'+esc(e.t)+'</text>'}).join('')+(e0?(()=>{var w=e0.k==='text'?e0.t.length*e0.z*.6:e0.w,hh=e0.k==='text'?e0.z*1.2:e0.h;return'<rect x="'+e0.x+'" y="'+e0.y+'" width="'+w+'" height="'+hh+'" fill="none" stroke="#16a34a" stroke-dasharray="3" pointer-events="none"/><rect data-r="1" x="'+(e0.x+w-5)+'" y="'+(e0.y+hh-5)+'" width="10" height="10" fill="#16a34a"/>'})():'')}
function hprops(){var s=$('#hpr');if(!s)return;s.innerHTML='';var e=P.hud[hsel];if(!e){s.append(h('span',{className:'mu',textContent:'Pick a tool and drag on the canvas to draw, or select a shape. Backspace deletes, arrow keys nudge (Shift = 10).'}));return}
s.append(h('label',{className:'f'},'Color',h('input',{type:'color',value:e.c,oninput:x=>{e.c=hcol=x.target.value;hdraw()}})),h('label',{className:'f'},'Opacity',h('input',{type:'range',min:.1,max:1,step:.05,value:e.o==null?1:e.o,oninput:x=>{e.o=+x.target.value;hdraw()}})));
if(e.k==='text')s.append(h('label',{className:'f'},'Text ({name} shows a variable)',h('input',{value:e.t,style:'width:180px',oninput:x=>{e.t=x.target.value;hdraw()}})),num('Font size',e,'z',hdraw,1),h('label',{className:'f'},'Insert variable',h('select',{onchange:x=>{if(x.target.value){e.t+='{'+x.target.value+'}';hdraw();hprops()}}},h('option',{value:'',textContent:'Choose...'}),P.vars.map(v=>h('option',{textContent:v})))));
else s.append(num('Width',e,'w',hdraw,1),num('Height',e,'h',hdraw,1));s.append(num('X',e,'x',hdraw,1),num('Y',e,'y',hdraw,1),h('button',{textContent:'Delete (⌫)',onclick:()=>delKey('hud')}))}
function hudUI(p){var bar=h('div',{className:'bar',id:'ht'});[['select','Select'],['rect','Rectangle'],['circle','Ellipse'],['text','Text']].forEach(t=>bar.append(h('button',{className:htool===t[0]?'on':'',textContent:t[1],onclick:()=>{htool=t[0];[].forEach.call(bar.children,b=>b.classList.toggle('on',b.textContent===t[1]))}})));
var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='hs';svg.setAttribute('viewBox','0 0 512 256');
var pt=e=>{var m=svg.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return{x:Math.round(q.x),y:Math.round(q.y)}};
svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);var q=pt(e),i=e.target.dataset&&e.target.dataset.i;
if(e.target.dataset&&e.target.dataset.r)hd={m:'r',p:q};else if(htool==='select'){if(i!=null){hsel=+i;hd={m:'m',p:q}}else hsel=null}
else{P.hud.push({id:uid(),k:htool,x:q.x,y:q.y,w:4,h:4,z:28,c:hcol,o:1,t:P.vars[0]?'{'+P.vars[0]+'}':'Hello'});hsel=P.hud.length-1;hd={m:'r',p:q};htool='select';[].forEach.call(bar.children,b=>b.classList.toggle('on',b.textContent==='Select'))}hdraw();hprops()};
svg.onpointermove=e=>{if(!hd||hsel==null)return;var q=pt(e),x=P.hud[hsel],dx=q.x-hd.p.x,dy=q.y-hd.p.y;hd.p=q;if(hd.m==='m'){x.x+=dx;x.y+=dy}else if(x.k==='text')x.z=Math.max(8,x.z+dy);else{x.w=Math.max(4,x.w+dx);x.h=Math.max(4,x.h+dy)}hdraw()};
svg.onpointerup=()=>{hd=null;hprops()};
p.append(h('div',{className:'col'},bar,h('div',{className:'vw',style:'background:'+P.sky+';display:flex;align-items:center;justify-content:center'},svg),h('div',{className:'bar',id:'hpr'}),h('div',{className:'mu'},'This 2D canvas is your heads-up display. It stays in front of the player in VR.')));hdraw();hprops()}
/* ---- tabs, keys, loop ---- */
function showTab(anim){var p=$('#pane');if(typeof stopPlay==='function')stopPlay();if(anim){p.classList.add('swap');setTimeout(()=>p.classList.remove('swap'),320)}if(tab!=='model')ssync();p.innerHTML='';$('#tb').innerHTML='';[['code','Code'],['model','Model'],['hud','HUD'],['sounds','Sounds']].forEach(t=>$('#tb').append(h('button',{className:tab===t[0]?'on':'',textContent:t[1],onclick:()=>{if(tab==='model')ssync();tab=t[0];showTab(1)}})));
tab==='code'?codeUI(p):tab==='model'?modelUI(p):tab==='sounds'?soundsUI(p):hudUI(p)}
function delKey(c){c=c||(hover==='main'?tab:'scene');if(c==='scene'&&cur()){if(isEng(sel))return toast('Engine objects cannot be deleted');P.objects=P.objects.filter(o=>o.id!==sel);selo(P.objects[0]&&P.objects[0].id)}else if(c==='model')delV();else if(c==='sounds'&&typeof sndCut==='function')sndCut();else if(c==='code'&&bsel)delBlock(bsel,bselL);else if(c==='hud'&&hsel!=null){P.hud.splice(hsel,1);hsel=null;hdraw();hprops()}}
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||playing||$('.ov'))return;K[e.code]=1;var c=hover==='main'?tab:'scene';
if(e.code==='Backspace'||e.code==='Delete'){e.preventDefault();delKey()}
var t={Digit1:'move',Digit2:'rotate',Digit3:'scale'}[e.code];if(t&&c!=='code'&&c!=='hud'){var v=c==='model'?MV:SV;v.setTool(t);c==='model'?showTab():tl()}
if(c==='sounds'&&typeof soundKey==='function')soundKey(e);
if(c==='model'){if(e.code==='KeyF')mkFace();if(e.code==='KeyV')addV();if(e.code==='Escape'){msel=[];mdraw()}if(e.ctrlKey&&e.code==='KeyA'){e.preventDefault();msel=(M()?M().v:[]).map((_,i)=>i);mdraw()}}
if(c==='hud'&&hsel!=null&&/Arrow/.test(e.code)){e.preventDefault();var x=P.hud[hsel],s=e.shiftKey?10:1;if(e.code==='ArrowLeft')x.x-=s;if(e.code==='ArrowRight')x.x+=s;if(e.code==='ArrowUp')x.y-=s;if(e.code==='ArrowDown')x.y+=s;hdraw();hprops()}});
addEventListener('keyup',e=>K[e.code]=0);addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('#pane'))e.preventDefault()});
$('#pane').onmouseenter=()=>hover='main';$('#stage').onmouseenter=()=>hover='scene';
var lt=performance.now();(function loop(){var n=performance.now(),dt=Math.min((n-lt)/1000,.1);lt=n;if(!playing)SV.step(dt,hover==='scene');if(tab==='model')MV.step(dt,hover==='main');requestAnimationFrame(loop)})();

/* ---- Add object dialog: one card per preset, hover or focus spins it in 3D ---- */
var OBJD={Cube:'A solid box. Good for walls, crates and platforms.',Ball:'A low-poly sphere.',Cone:'A cone with the point up.',Cylinder:'A short column or barrel.',Tree:'A trunk with a leafy cone on top.',Ground:'A big flat floor, 24 by 24 units.',Coin:'A thin gold token to collect.'},PV=null,PVS=240,PVA=.65;
/* one renderer shared by every card; PV===false means WebGL failed, so cards draw pvFallback */
function pvInit(){if(PV&&PV.r.getContext().isContextLost())PV=null;if(PV===false)throw new Error('no webgl');if(PV)return PV;
try{var r=new THREE.WebGLRenderer({antialias:true,alpha:true}),sc=new THREE.Scene(),dl=new THREE.DirectionalLight(0xffffff,.5);r.setSize(PVS,PVS,false);r.setClearColor(0,0);dl.position.set(3,5,4);sc.add(new THREE.HemisphereLight(0xffffff,0x778899,.65),dl);return PV={r:r,sc:sc,cam:new THREE.PerspectiveCamera(38,1,.01,200),m:{},cur:null}}catch(x){PV=false;throw x}}
function pvModel(V,k){if(V.m[k])return V.m[k];var g=makeObj(mkO(k)),pivot=new THREE.Group();g.position.set(0,0,0);var box=new THREE.Box3().setFromObject(g);g.position.copy(box.getCenter(new THREE.Vector3())).negate();pivot.add(g);return V.m[k]={pivot:pivot,rad:box.getSize(new THREE.Vector3()).length()/2||1}}
function pvDraw(cv,k,ang){var c=cv.getContext('2d'),w=cv.width;try{var V=pvInit(),m=pvModel(V,k);if(V.cur!==m.pivot){if(V.cur)V.sc.remove(V.cur);V.sc.add(V.cur=m.pivot)}
m.pivot.rotation.y=ang;V.cam.position.set(0,m.rad*1.3,m.rad*2.9);V.cam.lookAt(0,0,0);V.r.render(V.sc,V.cam);c.clearRect(0,0,w,w);c.drawImage(V.r.domElement,0,0,w,w)}catch(x){pvFallback(c,w,k)}}
function pvFallback(c,w,k){c.clearRect(0,0,w,w);c.fillStyle='#16a34a';c.beginPath();c.arc(w/2,w/2,w*.32,0,7);c.fill();c.fillStyle='#fff';c.font='bold '+w*.3+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(k[0],w/2,w/2+4)}
function addObjectUI(){if(PV===false)PV=null;var m=h('div',{className:'ov'}),from=document.activeElement,raf=0,live=null,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,
stop=()=>{cancelAnimationFrame(raf);if(live)pvDraw(live.cv,live.k,PVA);live=null},
spin=(cv,k)=>{if(live&&live.cv===cv)return;stop();if(calm)return;live={cv:cv,k:k};var t0=performance.now(),tick=()=>{pvDraw(cv,k,PVA+(performance.now()-t0)/1000*.7);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)},
close=()=>{cancelAnimationFrame(raf);live=null;removeEventListener('keydown',key,true);m.remove();if(from&&from.isConnected)from.focus()},
/* capture phase: editor shortcuts (Backspace deletes!) must not reach the scene behind the dialog */
key=e=>{e.stopPropagation();if(e.code==='Escape'){e.preventDefault();close()}else if(e.code==='Tab'){var b=[...m.querySelectorAll('button')],i=b.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===b.length-1){e.preventDefault();b[e.shiftKey?b.length-1:0].focus()}}},
cards=Object.keys(OBJ).map(k=>{var cv=h('canvas',{className:'pvc',width:PVS,height:PVS}),on=()=>spin(cv,k),off=()=>{if(live&&live.cv===cv)stop()};setTimeout(()=>{if(m.isConnected&&!(live&&live.cv===cv))pvDraw(cv,k,PVA)});
return h('button',{className:'pcard',onpointerenter:on,onpointerleave:off,onfocus:on,onblur:off,onclick:()=>{close();var o=mkO(k);P.objects.push(o);selo(o.id)}},cv,h('b',{textContent:k}),h('span',{className:'mu',textContent:OBJD[k]||''}))}),
card=h('div',{className:'card wide',tabIndex:-1},h('b',{textContent:'Add an object'}),h('div',{className:'mu',textContent:'Point at a shape to see it in 3D. Click one to add it to the scene.'}),
h('div',{className:'pgrid'},cards,h('button',{className:'pcard',onclick:()=>{close();pickFile('.glb,.obj',importModel)}},h('div',{className:'pvc pci',textContent:'⇪'}),h('b',{textContent:'Import 3D model (.glb, .obj)'}),h('span',{className:'mu',textContent:'Use a model file from your computer.'}))),
h('div',{},h('button',{textContent:'Close',onclick:close})));
card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','Add an object');
m.onclick=e=>{if(e.target===m)close()};addEventListener('keydown',key,true);m.append(card);document.body.append(m);card.focus()}

/* ---- project assets: custom sounds and imported models ---- */
var selSnd=null,SEC={},BIN={},prevCtx=null,prevSrc=null,sounds=()=>(P.assets||[]).filter(a=>a.kind==='sound');
var fmtBytes=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
function toB64(buf){var b=new Uint8Array(buf),s='',i=0;for(;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(s)}
function pickFile(accept,cb){var i=document.createElement('input');i.type='file';i.accept=accept;i.style.display='none';document.body.append(i);i.onchange=()=>{var f=i.files[0];i.remove();if(f)f.arrayBuffer().then(b=>cb(f,b))};i.oncancel=()=>i.remove();i.click()}
function uploadSound(){pickFile('.wav,.mp3,.ogg,.m4a,audio/*',(f,b)=>{var ctx=new (window.AudioContext||window.webkitAudioContext)();ctx.decodeAudioData(b.slice(0)).then(()=>{ctx.close();var id=uid(),nm=f.name.replace(/\.[^.]+$/,'').slice(0,40)||'sound';BIN[id]=b;P.assets.push({id:id,kind:'sound',name:nm,ext:(f.name.split('.').pop()||'wav').toLowerCase()});selSnd=id;toast('Added sound "'+nm+'" ('+fmtBytes(b.byteLength)+')');showTab()},()=>{ctx.close();toast('Could not read that audio file. Try a .wav or .mp3.')})})}
function prevSnd(id){prevCtx=prevCtx||new (window.AudioContext||window.webkitAudioContext)();prevCtx.resume();prevCtx.decodeAudioData(BIN[id].slice(0)).then(b=>{try{prevSrc&&prevSrc.stop()}catch(e){}var s=prevCtx.createBufferSource();s.buffer=b;s.connect(prevCtx.destination);s.start();prevSrc=s})}
function renSnd(id){var a=P.assets.find(x=>x.id===id);ask('Rename sound',a.name,(n,m)=>{if(!n)return toast('Type a name');a.name=n;m.remove();showTab()})}
function delSnd(id){eachObj(o=>{o.stacks.forEach(s=>prune(s.b,b=>(b.t==='snd'||b.t==='snduntil')&&b.a[0]===id));o.stacks=o.stacks.filter(s=>s.b.length)});P.assets=P.assets.filter(a=>a.id!==id);delete BIN[id];delete SEC[id];if(selSnd===id)selSnd=null;showTab()}
function importModel(f,b){var ext=(f.name.split('.').pop()||'').toLowerCase();if(ext!=='glb'&&ext!=='obj')return toast('Use a .glb or .obj file');var md=null;try{md=parseModel(ext,b)}catch(e){}if(!md)return toast('I could not read any triangles from that model');
var id=uid(),nm=f.name.replace(/\.[^.]+$/,'').slice(0,30)||'Model';BIN[id]=b;MODELS[id]=md;P.assets.push({id:id,kind:'model',name:nm,ext:ext});var o={id:uid(),name:nm,p:[0,.5,-3],r:[0,0,0],s:[1,1,1],imp:id,stacks:[]};P.objects.push(o);selo(o.id);toast('Imported '+nm+' ('+(md.pos.length/9|0)+' triangles). Its shape is locked; move, rotate and resize it.')}
function gcAssets(){var used={};eachObj(o=>{if(o.imp)used[o.imp]=1});P.assets=(P.assets||[]).filter(a=>a.kind==='sound'||used[a.id]);Object.keys(BIN).forEach(k=>{if(!P.assets.some(a=>a.id===k))delete BIN[k]})}
async function saveFile(name,blob,isZip){var dl=null;try{dl=window.claude&&claude.use?await claude.use('downloads'):null}catch(x){}
if(dl){try{await dl.save({filename:name,data:blob});return 'saved'}catch(x){if(!(x&&x.code==='rejected_extension'))return x&&x.code==='declined'?'declined':'error';
try{var b2=blob;if(!isZip&&window.JSZip){var z=new JSZip();z.file(name,blob);b2=await z.generateAsync({type:'blob'})}await dl.save({filename:name.replace(/\.[^.]+$/,'.zip'),data:b2});return 'zipped'}catch(y){return y&&y.code==='declined'?'declined':'error'}}}
var a=h('a',{href:URL.createObjectURL(blob),download:name});document.body.append(a);a.click();a.remove();return 'saved'}
async function saveBvr(){if(!window.JSZip)return toast('The zip library did not load. Check your connection and reload.');gcAssets();var z=new JSZip();z.file('project.json',JSON.stringify(P));P.assets.forEach(a=>{if(BIN[a.id])z.file('assets/'+a.id+'.'+a.ext,BIN[a.id])});
var blob=await z.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}}),nm=(P.name||'project').replace(/[^\w\- ]+/g,'').trim()||'project',r=await saveFile(nm+'.bvr',blob,true);if(r==='saved'||r==='zipped')toast('Saved '+nm+' ('+fmtBytes(blob.size)+', a zip file; .bvr and .zip both open)');else if(r==='declined')toast('Save cancelled');else toast('The save did not go through')}
async function openFile(buf){var u=new Uint8Array(buf,0,4);if(u[0]===0x50&&u[1]===0x4B){var z=await JSZip.loadAsync(buf),pj=z.file('project.json');if(!pj)throw new Error('no project.json');var p=JSON.parse(await pj.async('string')),bin={};for(var a of(p.assets||[])){var e=z.file('assets/'+a.id+'.'+a.ext);if(e)bin[a.id]=await e.async('arraybuffer')}load(p,bin)}else load(JSON.parse(new TextDecoder().decode(buf)))}
/* ---- play, save, export ---- */

var game,box;function stop(){$('#sw').classList.remove('playing');if(game)game.stop();if(box)box.remove();game=box=null;playing=0}
$('#fl').onclick=()=>{stop();playing=1;$('#sw').classList.add('playing');box=h('div',{style:'position:absolute;inset:0;z-index:3;background:#000'});$('#stage').append(box);game=Game(cl(P),box,BIN)};$('#st').onclick=stop;
$('#fs').onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():$('#stage').requestFullscreen()}catch(e){toast('Full screen is blocked here')}};
function modal(title,text,btns){var m=h('div',{className:'ov'}),ta=h('textarea',{value:text,spellcheck:false});
var cp=h('button',{textContent:'Copy',onclick:()=>{ta.select();try{document.execCommand('copy');toast('Copied')}catch(e){}if(navigator.clipboard)navigator.clipboard.writeText(ta.value).catch(()=>{})}});
m.append(h('div',{className:'card'},h('b',{textContent:title}),ta,h('div',{},btns(ta),cp,h('button',{textContent:'Close',onclick:()=>m.remove()}))));document.body.append(m)}
var RT=()=>'var D=Math.PI/180,MODELS={};'+[geoOf,place,impGeo,makeObj,setupScene,b64buf,mnorm,objParse,glbParse,parseModel,Game].map(String).join('\n');
function exportHTML(){gcAssets();var AM={};P.assets.forEach(a=>{if(BIN[a.id])AM[a.id]=toB64(BIN[a.id])});var S='<\/script>';return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(P.name)+'</title><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}#g{position:fixed;inset:0}</style></head><body><div id="g"></div><script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js">'+S+'<script>'+RT()+S+'<script>Game('+JSON.stringify(P).replace(/</g,'\\u003c')+',document.getElementById("g"),'+JSON.stringify(AM)+')'+S+'</body></html>'}
function load(p,bin){if(!p)throw 0;if(p.objects&&!p.scenes){p.objects.forEach(o=>{if(o.scripts&&!o.stacks)o.stacks=o.scripts.map((s,i)=>({x:30,y:30+i*170,b:[{t:s.h,a:s.a}].concat(s.b)}));delete o.scripts;o.stacks=o.stacks||[]});migrate(p);migrate4(p)}
migrate5(p);
if(!p.scenes||!p.scenes.length||!p.engine||!p.scenes.every(s=>s.objects.every(o=>(o.m||o.imp)&&o.r&&o.s)))throw 0;
stop();P=installP(p);P.assets=P.assets||[];BIN=bin||{};SEC={};selSnd=null;MODELS={};P.assets.forEach(a=>{if(a.kind==='model'&&BIN[a.id]){try{MODELS[a.id]=parseModel(a.ext,BIN[a.id])}catch(e){}}});sel=P.objects[0]&&P.objects[0].id;btab='scene';msel=[];hsel=null;$('#nm').value=P.name;spUI();showTab();ssync();var miss=P.assets.filter(a=>!BIN[a.id]).length;if(miss)toast(miss+' sound/model file(s) are missing from this project')}
$('#nm').oninput=e=>P.name=e.target.value;
$('#bN').onclick=()=>confirmUI('This clears every object, script, variable and HUD element. Unsaved work will be lost.',()=>{load(blank());toast('New empty project')});
$('#bS').onclick=()=>saveBvr();
$('#bO').onclick=()=>pickFile('.bvr,.zip,.json',(f,b)=>openFile(b).then(()=>toast('Opened '+f.name)).catch(()=>toast('Could not open that file. Is it a BlockVR project?')));
$('#bJ').onclick=()=>modal('Project JSON (settings only, no sounds or models; use Save for the full project)',JSON.stringify(P),ta=>h('button',{textContent:'Load from text',onclick:()=>{try{load(JSON.parse(ta.value));toast('Loaded')}catch(e){toast('That is not a valid project')}}}));
$('#bE').onclick=()=>{var html=exportHTML(),big=html.length>600000;modal('Playable game: download it, then open it in any browser, including a Quest browser',big?'The game file is '+fmtBytes(html.length)+' (it includes your sounds and models), too big to show here. Use Download .html.':html,ta=>h('button',{className:'on',textContent:'Download .html',onclick:()=>saveFile((P.name||'game').replace(/[^\w\- ]+/g,'')+'.html',new Blob([html],{type:'text/html'})).then(r=>{if(r==='saved')toast('Game file ready')})}))};
$('#nm').value=P.name;spUI();showTab();ssync();
