/* ---- Sounds tab: waveform editor (volume, pitch, speed, equalizer, WAV/MP3 export) ---- */
var EQB=[{f:60,t:'lowshelf',n:'60 Hz'},{f:230,t:'peaking',n:'230'},{f:910,t:'peaking',n:'910'},{f:3600,t:'peaking',n:'3.6k'},{f:12000,t:'highshelf',n:'12k'}],
EQP={'Flat':[0,0,0,0,0],'Bass boost':[8,4,0,0,0],'Treble boost':[0,0,0,5,8],'Voice':[-4,0,3,4,-2],'Warm':[4,2,0,-2,-4],'Telephone':[-12,-6,6,4,-12]},
edCtx=null,PL=null,edAC=()=>edCtx||(edCtx=new (window.AudioContext||window.webkitAudioContext)()),fxNew=()=>({vol:100,pitch:0,speed:100,tape:false,eq:[0,0,0,0,0]});
function wavEnc(ch,sr){var n=ch[0].length,c=ch.length,buf=new ArrayBuffer(44+n*c*2),dv=new DataView(buf),w=(o,s)=>{for(var i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
w(0,'RIFF');dv.setUint32(4,36+n*c*2,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,c,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*c*2,true);dv.setUint16(32,c*2,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,n*c*2,true);
var o=44;for(var i=0;i<n;i++)for(var k=0;k<c;k++){var v=Math.max(-1,Math.min(1,ch[k][i]));dv.setInt16(o,v<0?v*32768:v*32767,true);o+=2}return buf}
function resample(c,rate){var n=Math.max(1,Math.floor(c.length/rate)),o=new Float32Array(n);for(var i=0;i<n;i++){var x=i*rate,j=Math.floor(x),f=x-j,a=c[j]||0,b=j+1<c.length?c[j+1]:a;o[i]=a+(b-a)*f}return o}
function wsola(ch,ratio){var N=ch[0].length,W=2048,H=1024,S=384,DEC=4,outLen=Math.max(1,Math.round(N*ratio)),out=ch.map(()=>new Float32Array(outLen+W)),norm=new Float32Array(outLen+W),win=new Float32Array(W),m=ch[0],prev=0,k=0,i;
for(i=0;i<W;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/W);
for(var o=0;o<outLen;o+=H,k++){var ideal=Math.round(o/ratio),p=ideal;
if(k>0){var tpl=prev+H;if(tpl+H<N){var best=-1e30,bd=0;for(var d=-S;d<=S;d+=2){var q=ideal+d;if(q<0||q+H>=N)continue;var c=0;for(i=0;i<H;i+=DEC)c+=m[q+i]*m[tpl+i];if(c>best){best=c;bd=d}}p=ideal+bd}}
p=Math.max(0,Math.min(p,Math.max(0,N-1)));
for(var ci=0;ci<ch.length;ci++){var src=ch[ci],dst=out[ci];for(i=0;i<W;i++){var idx=p+i;if(idx>=N)break;dst[o+i]+=src[idx]*win[i]}}
for(i=0;i<W;i++)norm[o+i]+=win[i];prev=p}
return out.map(d=>{var r=new Float32Array(outLen);for(var j=0;j<outLen;j++)r[j]=d[j]/(norm[j]>1e-3?norm[j]:1);return r})}
async function fxChain(seg,sr,fx){var ch=seg,pf=Math.pow(2,fx.pitch/12),sp=fx.speed/100;
if(fx.tape){var r=sp*pf;if(Math.abs(r-1)>1e-4)ch=ch.map(c=>resample(c,r))}
else{if(Math.abs(pf-1)>1e-4)ch=ch.map(c=>resample(c,pf));var ratio=pf/sp;if(Math.abs(ratio-1)>1e-4)ch=wsola(ch,ratio)}
if(fx.eq.some(g=>g)||Math.abs(fx.vol-100)>.01){var len=ch[0].length,oc=new OfflineAudioContext(ch.length,len,sr),ab=oc.createBuffer(ch.length,len,sr);ch.forEach((c,i)=>ab.copyToChannel(c,i));var src=oc.createBufferSource();src.buffer=ab;var node=src;
EQB.forEach((b,i)=>{if(fx.eq[i]){var f=oc.createBiquadFilter();f.type=b.t;f.frequency.value=b.f;f.Q.value=1;f.gain.value=fx.eq[i];node.connect(f);node=f}});var g=oc.createGain();g.gain.value=fx.vol/100;node.connect(g);g.connect(oc.destination);src.start();var rr=await oc.startRendering();ch=ch.map((_,i)=>Float32Array.from(rr.getChannelData(i)))}
return ch}
function loadLame(){return window.lamejs?Promise.resolve():new Promise((res,rej)=>{var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js';s.onload=res;s.onerror=()=>rej(new Error('lame'));document.head.append(s)})}
async function mp3Enc(ch,sr){await loadLame();var ok=[8000,11025,12000,16000,22050,24000,32000,44100,48000],rate=ok.includes(sr)?sr:44100;if(rate!==sr)ch=ch.map(c=>resample(c,sr/rate));
var i16=c=>{var o=new Int16Array(c.length);for(var i=0;i<c.length;i++){var v=Math.max(-1,Math.min(1,c[i]));o[i]=v<0?v*32768:v*32767}return o},L=i16(ch[0]),R=ch[1]?i16(ch[1]):null,enc=new lamejs.Mp3Encoder(R?2:1,rate,128),out=[];
for(var i=0;i<L.length;i+=1152){var b=R?enc.encodeBuffer(L.subarray(i,i+1152),R.subarray(i,i+1152)):enc.encodeBuffer(L.subarray(i,i+1152));if(b.length)out.push(new Uint8Array(b))}var f=enc.flush();if(f.length)out.push(new Uint8Array(f));return new Blob(out,{type:'audio/mpeg'})}
function eqCurve(fx){var oc=new OfflineAudioContext(1,1,44100),n=160,fr=new Float32Array(n),mag=new Float32Array(n),ph=new Float32Array(n),tot=new Float32Array(n),i;for(i=0;i<n;i++){fr[i]=20*Math.pow(1000,i/(n-1));tot[i]=1}
EQB.forEach((b,k)=>{if(!fx.eq[k])return;var f=oc.createBiquadFilter();f.type=b.t;f.frequency.value=b.f;f.Q.value=1;f.gain.value=fx.eq[k];f.getFrequencyResponse(fr,mag,ph);for(i=0;i<n;i++)tot[i]*=mag[i]});return{fr:fr,db:Array.from(tot,v=>20*Math.log10(v))}}
function stopPlay(){if(!PL)return;var S=PL.S;try{PL.src.onended=null;PL.src.stop()}catch(e){}cancelAnimationFrame(PL.raf);PL=null;if(S){S.playPos=null;S.spec=null;if(S.redraw)S.redraw()}}
function toAB(ctx,ch,sr){var ab=ctx.createBuffer(ch.length,ch[0].length,sr);ch.forEach((c,i)=>ab.copyToChannel(c,i));return ab}
function playBuf(S,ab,from,to,loop,track){stopPlay();var ctx=edAC();ctx.resume();var src=ctx.createBufferSource();src.buffer=ab;var an=ctx.createAnalyser();an.fftSize=256;src.connect(an);an.connect(ctx.destination);
if(track){src.loop=loop;if(loop){src.loopStart=from/S.sr;src.loopEnd=to/S.sr;src.start(0,from/S.sr)}else src.start(0,from/S.sr,(to-from)/S.sr)}else src.start();
var t0=ctx.currentTime;PL={src:src,S:S};src.onended=()=>{if(PL&&PL.src===src)stopPlay()};var fr=new Uint8Array(an.frequencyBinCount);
(function tick(){if(!PL||PL.src!==src)return;if(track){var el=(ctx.currentTime-t0)*S.sr,span=to-from;S.playPos=from+(loop?el%span:Math.min(el,span))}an.getByteFrequencyData(fr);S.spec=fr;S.redraw();PL.raf=requestAnimationFrame(tick)})()}
var rngOf=S=>S.sel[1]>S.sel[0]?[S.sel[0],S.sel[1]]:[0,S.ch[0].length];
function saveSE(S){var a=P.assets.find(x=>x.id===S.id);if(a){BIN[S.id]=wavEnc(S.ch,S.sr);a.ext='wav'}}
function commit(S,nc,sel){S.hist.push({ch:S.ch,sel:S.sel.slice()});if(S.hist.length>20)S.hist.shift();S.redo=[];S.ch=nc;S.sel=sel||[0,0];S.cur=Math.min(S.cur,nc[0].length);S.view=[0,nc[0].length];saveSE(S);S.ui()}
function undoSE(S){if(!S.hist.length)return toast('Nothing to undo');S.redo.push({ch:S.ch,sel:S.sel.slice()});var h=S.hist.pop();S.ch=h.ch;S.sel=h.sel;S.view=[0,S.ch[0].length];saveSE(S);S.ui()}
function redoSE(S){if(!S.redo.length)return toast('Nothing to redo');S.hist.push({ch:S.ch,sel:S.sel.slice()});var h=S.redo.pop();S.ch=h.ch;S.sel=h.sel;S.view=[0,S.ch[0].length];saveSE(S);S.ui()}
function sndTools(S){var T={},map=(f)=>{var r=rngOf(S);return S.ch.map(c=>{var o=Float32Array.from(c);f(o,r[0],r[1]);return o})};
T.cut=()=>{if(S.sel[1]<=S.sel[0])return toast('Drag across the waveform to select a part first');var a=S.sel[0],b=S.sel[1];if(b-a>=S.ch[0].length)return toast('That would delete the whole sound');commit(S,S.ch.map(c=>{var o=new Float32Array(c.length-(b-a));o.set(c.subarray(0,a));o.set(c.subarray(b),a);return o}),[0,0]);S.cur=a};
T.trim=()=>{if(S.sel[1]<=S.sel[0])return toast('Select the part you want to keep first');commit(S,S.ch.map(c=>c.slice(S.sel[0],S.sel[1])),[0,0])};
T.silence=()=>commit(S,map((o,a,b)=>o.fill(0,a,b)),S.sel.slice());
T.fadein=()=>commit(S,map((o,a,b)=>{for(var i=a;i<b;i++)o[i]*=(i-a)/(b-a)}),S.sel.slice());
T.fadeout=()=>commit(S,map((o,a,b)=>{for(var i=a;i<b;i++)o[i]*=1-(i-a)/(b-a)}),S.sel.slice());
T.reverse=()=>commit(S,map((o,a,b)=>o.subarray(a,b).reverse()),S.sel.slice());
T.norm=()=>{var r=rngOf(S),pk=0;S.ch.forEach(c=>{for(var i=r[0];i<r[1];i++)pk=Math.max(pk,Math.abs(c[i]))});if(!pk)return toast('That part is silent');var g=.98/pk;commit(S,map((o,a,b)=>{for(var i=a;i<b;i++)o[i]*=g}),S.sel.slice())};
return T}
function soundKey(e){var S=SEC[selSnd];if(!S||!S.tools)return;if(e.code==='Space'){e.preventDefault();S.togglePlay()}else if(e.ctrlKey||e.metaKey){if(e.code==='KeyZ'){e.preventDefault();e.shiftKey?redoSE(S):undoSE(S)}else if(e.code==='KeyY'){e.preventDefault();redoSE(S)}else if(e.code==='KeyA'){e.preventDefault();S.sel=[0,S.ch[0].length];S.ui()}}}
function sndCut(){var S=SEC[selSnd];if(S&&S.tools)S.tools.cut()}
async function loadSE(id){if(SEC[id])return SEC[id];var ab=await edAC().decodeAudioData(BIN[id].slice(0)),ch=[];for(var i=0;i<Math.min(2,ab.numberOfChannels);i++)ch.push(Float32Array.from(ab.getChannelData(i)));
var S={id:id,ch:ch,sr:ab.sampleRate,hist:[],redo:[],sel:[0,0],cur:0,view:[0,ch[0].length],fx:fxNew(),loop:false,playPos:null,spec:null};SEC[id]=S;return S}
function soundsUI(p){stopPlay();var list=sounds();if(selSnd&&!list.some(s=>s.id===selSnd))selSnd=null;if(!selSnd&&list.length)selSnd=list[0].id;
var side=h('div',{className:'snl'},h('button',{className:'on',textContent:'＋ Upload sound',onclick:()=>uploadSound()}),h('div',{className:'mu',textContent:'.wav .mp3 .ogg .m4a'}),
list.map(s=>dragIt(h('div',{className:'tile snt'+(s.id===selSnd?' on':''),title:s.name,onclick:()=>{selSnd=s.id;showTab()},oncontextmenu:e=>sndMenu(e,s.id)},'🔊 '+s.name,s.d3&&s.d3.on?h('span',{className:'s3t',textContent:'3D'}):''),'snd',s,()=>P.assets)));
var main=h('div',{className:'snm'});p.append(h('div',{className:'sndwrap'},side,main));
if(!selSnd){main.append(h('div',{className:'mu',style:'padding:14px;max-width:460px'},h('b',{textContent:'No sounds yet'}),h('p',{textContent:'Upload a sound or song to edit it here: cut and trim, fade, change the volume, pitch and speed, shape it with the equalizer, and export it as .wav or .mp3. Edited sounds work in the "play sound" blocks.'})));return}
main.append(h('div',{className:'mu',textContent:'Loading sound…'}));var id=selSnd;
loadSE(id).then(S=>{if(selSnd!==id||!main.isConnected)return;main.innerHTML='';renderSE(main,S)}).catch(()=>{main.innerHTML='';main.append(h('div',{className:'mu',textContent:'This sound could not be opened for editing.'}))})}
/* 3D sound: the sound comes from an object in the world. Stored on the asset as d3 {on, o: object id or '_self', far: metres}; the settings stay when it is switched off */
function snd3UI(a){var box=h('div',{className:'s3d'}),draw=()=>{var d=a.d3||{},put=(k,v)=>{a.d3=Object.assign({on:1,o:'_self',far:20},a.d3);a.d3[k]=v};box.innerHTML='';
box.append(h('label',{className:'cfr cfon'},h('span',{},'3D sound',h('small',{textContent:d.on?'It comes from an object: louder up close, and from the side the object is on.':'Off: it sounds the same everywhere.'})),cfgTg(d.on,v=>{put('on',v?1:0);draw();sndTag(a);box.querySelector('input').focus()})));if(!d.on)return;
var cur=d.o||'_self',here=scn(),op=(id,n)=>h('option',{value:id,textContent:n}),grp=(l,L)=>L.length?h('optgroup',{label:l},L):'',inS=s=>s.objects.map(o=>op(o.id,o.name)).concat((s.ui||[]).filter(u=>u.mode==='panel').map(u=>op(u.id,u.name+' (panel)'))),
s=h('select',{onchange:()=>{put('o',s.value);draw()}},op('_self','The object that plays it'),grp(here.name,inS(here)),P.scenes.filter(x=>x!==here).map(x=>grp(x.name,inS(x))),grp('Player',[op('lhand','Left hand'),op('rhand','Right hand')]));
if(![...s.options].some(o=>o.value===cur))s.append(op(cur,'(deleted object)'));s.value=cur;
box.append(h('label',{className:'cfr'},'Plays from',s),h('div',{className:'cfr'},'Heard up to',cfgAmt(()=>+d.far||20,v=>put('far',v),2,100,1,' m')),
h('div',{className:'mu',textContent:(cur==='_self'?'It comes from whichever object runs the "play sound" block.':'It comes from this object no matter which object plays it. In a scene without this object it plays as a normal sound.')+' It follows the object as it moves. Press Play to hear it in 3D; the editor here plays it flat.'}))};draw();return box}
function sndTag(a){var t=document.querySelector('.snl .snt.on');if(!t)return;var b=t.querySelector('.s3t');if(b)b.remove();if(a.d3&&a.d3.on)t.append(h('span',{className:'s3t',textContent:'3D'}))}
function renderSE(main,S){var cv=h('canvas',{className:'wf'}),info=h('div',{className:'mu'}),pan=h('input',{type:'range',min:0,max:0,value:0,style:'width:100%'}),eqc=h('canvas',{className:'eqc'}),tools=S.tools=sndTools(S),asset=P.assets.find(a=>a.id===S.id),len=()=>S.ch[0].length,sec=n=>(n/S.sr).toFixed(2);
S.togglePlay=()=>{if(PL&&PL.S===S)return stopPlay();var r=rngOf(S),from=S.sel[1]>S.sel[0]?r[0]:Math.min(S.cur,len()-1),to=S.sel[1]>S.sel[0]?r[1]:len();playBuf(S,toAB(edAC(),S.ch,S.sr),from,to,S.loop,true)};
function drawWf(){var dpr=window.devicePixelRatio||1,w=cv.clientWidth,H=cv.clientHeight;if(!w)return;cv.width=w*dpr;cv.height=H*dpr;var g=cv.getContext('2d');g.scale(dpr,dpr);var sm=typeof PREF==='undefined'||PREF.swave,cs=getComputedStyle(cv),tv=n=>cs.getPropertyValue(n).trim(),C=sm?{bg:tv('--bg'),ax:tv('--bd'),tx:tv('--tx'),sel:'rgba(22,163,74,.18)',cur:tv('--tx')}:{bg:'#10231a',ax:'#2f6b48',tx:'#9bd9b3',sel:'rgba(255,255,255,.17)',cur:'#fff'};g.fillStyle=C.bg;g.fillRect(0,0,w,H);
var v0=S.view[0],v1=S.view[1],spp=(v1-v0)/w,top=16,lane=(H-top)/S.ch.length;
if(S.sel[1]>S.sel[0]){var x0=(S.sel[0]-v0)/spp,x1=(S.sel[1]-v0)/spp;g.fillStyle=C.sel;g.fillRect(x0,0,x1-x0,H)}
g.fillStyle=C.tx;g.font='10px sans-serif';var steps=[.001,.005,.01,.05,.1,.25,.5,1,2,5,10,30,60,300],st=steps.find(s=>s*S.sr/spp>=70)||600;for(var t=Math.ceil(v0/S.sr/st)*st;t*S.sr<v1;t+=st){var x=(t*S.sr-v0)/spp;g.fillRect(x,10,1,6);g.fillText(t>=60?Math.floor(t/60)+':'+('0'+(t%60).toFixed(0)).slice(-2):+t.toFixed(3)+'s',x+3,10)}
S.ch.forEach((c,k)=>{var mid=top+lane*k+lane/2,step=Math.max(1,Math.floor(spp/200));g.fillStyle=C.ax;g.fillRect(0,mid,w,1);g.fillStyle='#4ade80';
if(sm){smoothWave(g,c,v0,spp,w,mid,lane);return}
for(var x=0;x<w;x++){var a=Math.floor(v0+x*spp),b=Math.min(c.length,Math.floor(v0+(x+1)*spp)+1);if(a>=c.length)break;var mn=1,mx=-1;for(var i=a;i<b;i+=step){var v=c[i];if(v<mn)mn=v;if(v>mx)mx=v}if(mn>mx)mn=mx=c[a]||0;g.fillRect(x,mid-mx*lane/2,1,Math.max(1,(mx-mn)*lane/2))}});
var xc=(S.cur-v0)/spp;if(S.sel[1]<=S.sel[0]&&xc>=0&&xc<=w){g.fillStyle=C.cur;g.fillRect(xc,top,1,H)}
if(S.playPos!=null){var xp=(S.playPos-v0)/spp;g.fillStyle='#facc15';g.fillRect(xp,top,2,H)}}
/* smooth waveform: the min/max outline of each pixel column, eased with a moving average and drawn as one curved, filled shape; zoomed in, the samples as a curve */
function smoothWave(g,c,v0,spp,w,mid,lane){var hl=lane/2-2,gr=g.createLinearGradient(0,mid-hl,0,mid+hl);gr.addColorStop(0,'rgba(34,197,94,.85)');gr.addColorStop(.5,'rgba(22,163,74,.55)');gr.addColorStop(1,'rgba(34,197,94,.85)');
var curve=(pts,move)=>{pts.forEach((p,i)=>{if(!i){move?g.moveTo(p[0],p[1]):g.lineTo(p[0],p[1]);return}var q=pts[i-1];g.quadraticCurveTo(q[0],q[1],(q[0]+p[0])/2,(q[1]+p[1])/2)});var l=pts[pts.length-1];if(l)g.lineTo(l[0],l[1])};
if(spp<2){var pts=[];for(var i=Math.max(0,Math.floor(v0));i<c.length&&(i-v0)/spp<=w+1;i++)pts.push([(i-v0)/spp,mid-c[i]*hl]);if(!pts.length)return;g.beginPath();curve(pts,1);g.strokeStyle='#16a34a';g.lineWidth=2;g.lineJoin='round';g.stroke();if(spp<.15){g.fillStyle='#16a34a';pts.forEach(p=>{g.beginPath();g.arc(p[0],p[1],2.5,0,7);g.fill()})}return}
var step=Math.max(1,Math.floor(spp/200)),hi=[],lo=[],W=2;for(var x=0;x<w;x++){var a=Math.floor(v0+x*spp),b=Math.min(c.length,Math.floor(v0+(x+1)*spp)+1);if(a>=c.length)break;var mn=1,mx=-1;for(var i=a;i<b;i+=step){var v=c[i];if(v<mn)mn=v;if(v>mx)mx=v}if(mn>mx)mn=mx=c[a]||0;hi.push(mx);lo.push(mn)}
if(!hi.length)return;var ease=A=>A.map((_,i)=>{var t=0,n=0;for(var j=Math.max(0,i-W);j<=Math.min(A.length-1,i+W);j++){t+=A[j];n++}return t/n}),H2=ease(hi),L2=ease(lo),T=[],B=[];
for(var x=0;x<H2.length;x+=2){T.push([x,mid-Math.max(H2[x],0)*hl-.5]);B.push([x,mid-Math.min(L2[x],0)*hl+.5])}T.push([H2.length-1,mid-Math.max(H2[H2.length-1],0)*hl-.5]);B.push([L2.length-1,mid-Math.min(L2[L2.length-1],0)*hl+.5]);
g.beginPath();curve(T,1);curve(B.reverse(),0);g.closePath();g.fillStyle=gr;g.fill();g.strokeStyle='#16a34a';g.lineWidth=1.25;g.lineJoin='round';g.stroke()}
function drawEq(){var dpr=window.devicePixelRatio||1,w=eqc.clientWidth,H=eqc.clientHeight;if(!w)return;eqc.width=w*dpr;eqc.height=H*dpr;var g=eqc.getContext('2d');g.scale(dpr,dpr);g.fillStyle='#10231a';g.fillRect(0,0,w,H);
var X=f=>Math.log(f/20)/Math.log(1000)*w,Y=db=>H/2-db/15*(H/2-6);g.strokeStyle='#2f6b48';g.fillStyle='#6fbf8f';g.font='10px sans-serif';[-12,-6,0,6,12].forEach(d=>{g.beginPath();g.moveTo(0,Y(d));g.lineTo(w,Y(d));g.stroke();g.fillText(d+' dB',3,Y(d)-2)});[100,1000,10000].forEach(f=>{g.fillText(f>=1000?f/1000+'k':f,X(f)+2,H-3)});
if(S.spec){g.fillStyle='rgba(74,222,128,.35)';var nb=S.spec.length;for(var i=1;i<nb;i++){var f=i*S.sr/2/nb,x=X(Math.max(20,f)),v=S.spec[i]/255;g.fillRect(x,H-v*(H-8),Math.max(2,w/nb*.6),v*(H-8))}}
var cu=eqCurve(S.fx);g.strokeStyle='#facc15';g.lineWidth=2;g.beginPath();cu.fr.forEach((f,i)=>{var x=X(f),y=Y(Math.max(-15,Math.min(15,cu.db[i])));i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();
EQB.forEach((b,i)=>{g.fillStyle='#facc15';g.beginPath();g.arc(X(b.f),Y(S.fx.eq[i]),4,0,7);g.fill()})}
S.redraw=()=>{drawWf();drawEq()};
S.ui=()=>{var n=len();pan.max=Math.max(0,n-(S.view[1]-S.view[0]));pan.value=S.view[0];pan.style.display=S.view[1]-S.view[0]>=n?'none':'block';
info.textContent=sec(n)+' s, '+S.ch.length+' channel'+(S.ch.length>1?'s':'')+', '+S.sr+' Hz, '+fmtBytes(n*S.ch.length*2)+' as WAV. '+(S.sel[1]>S.sel[0]?'Selected '+sec(S.sel[0])+' to '+sec(S.sel[1])+' s ('+sec(S.sel[1]-S.sel[0])+' s): tools and effects apply to the selection.':'Nothing selected: effects apply to the whole sound. Drag across the waveform to select.')+(asset&&asset.ext==='wav'&&S.hist.length?' Edited sounds are stored as WAV.':'');
applyBtn.textContent='Apply to '+(S.sel[1]>S.sel[0]?'selection':'whole sound');undoB.disabled=!S.hist.length;redoB.disabled=!S.redo.length;S.redraw()};
function fxFill(){fx.innerHTML='';var sl=(lab,min,max,step,key,fmt,wide)=>{var v=h('span',{className:'val'}),i=h('input',{type:'range',min:min,max:max,step:step,value:S.fx[key],oninput:e=>{S.fx[key]=+e.target.value;v.textContent=fmt(S.fx[key])},onchange:e=>e.target.blur()});v.textContent=fmt(S.fx[key]);return h('label',{},lab,i,v)};
var tape=h('label',{},h('input',{type:'checkbox',checked:S.fx.tape,onchange:e=>S.fx.tape=e.target.checked}),'Speed also changes pitch (tape style)');
var eqs=h('div',{className:'eqs'},EQB.map((b,i)=>{var v=h('span',{className:'val',textContent:S.fx.eq[i]+' dB'});return h('div',{},v,h('input',{type:'range',min:-12,max:12,step:1,value:S.fx.eq[i],oninput:e=>{S.fx.eq[i]=+e.target.value;v.textContent=S.fx.eq[i]+' dB';drawEq()},onchange:e=>e.target.blur()}),h('div',{textContent:b.n}))})),
pre=h('select',{onchange:e=>{if(EQP[e.target.value]){S.fx.eq=EQP[e.target.value].slice();fxFill();drawEq()}}},h('option',{value:'',textContent:'EQ presets…'}),Object.keys(EQP).map(k=>h('option',{textContent:k})));
fx.append(h('div',{className:'fxg'},h('div',{className:'fxp'},h('b',{textContent:'Volume, pitch and speed'}),sl('Volume',0,300,1,'vol',v=>v+'%'),sl('Pitch',-12,12,.5,'pitch',v=>(v>0?'+':'')+v+' st'),sl('Speed',50,200,1,'speed',v=>v+'%'),tape),h('div',{className:'fxp'},h('b',{textContent:'Equalizer'}),eqs,pre)))}
var fx=h('div'),applyBtn=h('button',{className:'on'}),undoB=h('button',{textContent:'↶ Undo',title:'Ctrl+Z',onclick:()=>undoSE(S)}),redoB=h('button',{textContent:'↷ Redo',title:'Ctrl+Y',onclick:()=>redoSE(S)}),T=tools,
b=(l,fn,t)=>h('button',{textContent:l,title:t||'',onclick:fn}),
zoom=(f,focus)=>{var n=len(),a=S.view[0],c=S.view[1]-a,nl=Math.max(64,Math.min(n,c*f)),ratio=focus==null?.5:(focus-a)/c,na=Math.max(0,Math.min(n-nl,focus==null?a+c/2-nl/2:focus-ratio*nl));S.view=[na,na+nl];S.ui()};
applyBtn.onclick=async()=>{var r=rngOf(S);applyBtn.disabled=true;toast('Processing…');await new Promise(r=>setTimeout(r,30));try{var seg=S.ch.map(c=>c.subarray(r[0],r[1])),out=await fxChain(seg,S.sr,S.fx),nc=S.ch.map((c,i)=>{var o=new Float32Array(r[0]+out[i].length+(c.length-r[1]));o.set(c.subarray(0,r[0]));o.set(out[i],r[0]);o.set(c.subarray(r[1]),r[0]+out[i].length);return o});commit(S,nc,[r[0],r[0]+out[0].length]);S.fx=fxNew();fxFill();drawEq();toast('Applied')}catch(e){toast('Could not apply the effects')}applyBtn.disabled=false};
var prevB=b('▶ Preview effects',async()=>{var r=rngOf(S);toast('Rendering preview…');await new Promise(r=>setTimeout(r,30));try{var out=await fxChain(S.ch.map(c=>c.subarray(r[0],r[1])),S.sr,S.fx);playBuf(S,toAB(edAC(),out,S.sr),0,0,false,false)}catch(e){toast('Could not preview')}},'Hear the effects without changing the sound'),
exp=async(kind)=>{var nm=(asset?asset.name:'sound').replace(/[^\w\- ]+/g,'')||'sound',blob;try{if(kind==='wav')blob=new Blob([wavEnc(S.ch,S.sr)],{type:'audio/wav'});else{toast('Encoding MP3…');await new Promise(r=>setTimeout(r,30));blob=await mp3Enc(S.ch,S.sr)}}catch(e){return toast(kind==='mp3'?'The MP3 encoder could not load. Check your connection, or export WAV instead.':'Export failed')}
var r=await saveFile(nm+'.'+kind,blob);if(r==='saved')toast('Exported '+nm+'.'+kind+' ('+fmtBytes(blob.size)+')');else if(r==='zipped')toast('This page cannot download .'+kind+' directly, so it was zipped as '+nm+'.zip');else if(r==='declined')toast('Export cancelled');else toast('The export did not go through')};
var bar=h('div',{className:'bar'},b('▶ Play / stop',S.togglePlay,'Space'),h('label',{className:'f row'},h('input',{type:'checkbox',onchange:e=>{S.loop=e.target.checked;if(PL&&PL.S===S)S.togglePlay()}}),'Loop'),undoB,redoB,b('Select all',()=>{S.sel=[0,len()];S.ui()},'Ctrl+A'),b('✂ Delete selection',T.cut,'Backspace'),b('Trim to selection',T.trim),b('Silence',T.silence),b('Fade in',T.fadein),b('Fade out',T.fadeout),b('Reverse',T.reverse),b('Normalize',T.norm),b('Zoom +',()=>zoom(.5,S.cur)),b('Zoom −',()=>zoom(2,S.cur)),b('Fit',()=>{S.view=[0,len()];S.ui()}));
var xport=h('div',{className:'bar'},h('b',{textContent:'Export this sound:'}),b('⇩ WAV',()=>exp('wav')),b('⇩ MP3',()=>exp('mp3')),h('span',{className:'mu',textContent:'Exports the whole edited sound.'}));
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);var r=cv.getBoundingClientRect(),spp=(S.view[1]-S.view[0])/r.width,at=x=>Math.max(0,Math.min(len(),Math.round(S.view[0]+(x-r.left)*spp))),a=at(e.clientX),moved=false;
cv.onpointermove=ev=>{var c=at(ev.clientX);if(Math.abs(c-a)/spp>3||moved){moved=true;S.sel=[Math.min(a,c),Math.max(a,c)];S.ui()}};cv.onpointerup=()=>{cv.onpointermove=cv.onpointerup=null;if(!moved){S.sel=[0,0];S.cur=a;S.ui()}}};
cv.onwheel=e=>{e.preventDefault();var r=cv.getBoundingClientRect(),f=S.view[0]+(e.clientX-r.left)/r.width*(S.view[1]-S.view[0]);zoom(e.deltaY>0?1.25:.8,f)};
pan.oninput=()=>{var c=S.view[1]-S.view[0],a=+pan.value;S.view=[a,a+c];S.redraw()};
main.append(bar,cv,pan,info,asset?snd3UI(asset):'',xport,h('div',{className:'bar'},applyBtn,prevB,b('Reset effects',()=>{S.fx=fxNew();fxFill();drawEq()})),fx,h('div',{className:'mu',textContent:'Equalizer curve (yellow) and live spectrum (green, while playing).'}),eqc);
fxFill();S.ui();setTimeout(S.redraw,0)}
