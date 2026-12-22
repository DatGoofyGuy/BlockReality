/* ---- Tutorial button: starter projects to build from ---- */
var tB=(t,...a)=>({t:t,a:a}),tC=(t,a,k,k2)=>{var b={t:t,a:a,k:k};if(k2)b.k2=k2;return b},tR=(r,...a)=>({r:r,a:a}),tV=n=>({r:'var',a:[n]}),tS=(x,y,...b)=>({x:x,y:y,b:b}),
hudBox=()=>({id:uid(),k:'rect',x:14,y:10,w:190,h:44,c:'#000000',o:.45}),hudTxt=(t,x,y,z)=>({id:uid(),k:'text',x:x,y:y,w:0,h:0,z:z||28,c:'#ffffff',t:t});
function tproj(o){var e=engDefault(1);(o.bg||[]).forEach(s=>e.bg.stacks.push(s));(o.lhand||[]).forEach(s=>e.lhand.stacks.push(s));(o.rhand||[]).forEach(s=>e.rhand.stacks.push(s));
var sc=o.scenes.map(s=>({id:s.id||uid(),name:s.name,objects:s.objects}));return{ver:5,assets:[],name:o.name,sky:o.sky||'#8ec5ff',vars:o.vars||[],hud:o.hud||[],engine:e,scenes:sc,start:sc[0].id,cur:sc[0].id}}
var TUT=[
{name:'Coin Collector',blurb:'Walk up to the coins to collect them and raise your score. Click the spinning cube for a bonus point.',learn:'Variables, "when player is near", forever loops, the HUD',make:()=>dp()},
{name:'Pop the Balls',blurb:'Click a ball (or point a controller at it and pull the trigger) to pop it. It jumps somewhere new. Score 10 to win.',learn:'Boolean "when" hats, AND, pick random, Background scripts, say',make:()=>{
var ball=(x,z)=>mkO('Ball',[x,.5,z],[tS(30,30,tB('whenb',tR('and',tR('pointing'),tR('mouse'))),tB('change','score',1),tB('sfx','coin'),tB('setpos',tR('rand',-4,4),.5,tR('rand',-6,-2)))]);
return tproj({name:'Pop the Balls',vars:['score'],hud:[hudBox(),hudTxt('Score: {score}',26,18)],
bg:[tS(30,30,tB('boot'),tB('set','score',0)),tS(30,200,tB('whenb',tR('gt',tV('score'),9)),tB('say','You win!',3),tB('sfx','jump'))],
scenes:[{name:'Scene 1',objects:[mkO('Ground'),ball(-3,-4),ball(0,-5),ball(3,-3)]}]})}},
{name:'Two Rooms',blurb:'Walk up to the tall block to jump between two scenes. Each scene has its own objects.',learn:'Scenes, the "switch to scene" block, "say"',make:()=>{
var A=uid(),B=uid(),door=(nm,p,to,msg)=>{var o=mkO('Cube',p,[tS(30,30,tB('start'),tB('say',msg,3)),tS(30,220,tB('whenb',tR('near',1.5)),tB('sfx','hit'),tB('scene',to))]);o.name=nm;o.s=[1,2,.3];return o};
return tproj({name:'Two Rooms',hud:[hudBox(),hudTxt('Walk to the tall block',22,18,22)],
scenes:[{id:A,name:'Lobby',objects:[mkO('Ground'),mkO('Tree'),door('Door to Room',[0,1,-3],B,'Welcome to the lobby!')]},
{id:B,name:'Room',objects:[mkO('Ground'),mkO('Ball',[-3,.5,-4]),mkO('Ball',[3,.5,-5]),door('Door to Lobby',[6,1,-6],A,'You are in the other room.')]}]})}},
{name:'Friendly Follower',blurb:'A ball turns toward you and follows whenever you walk away. Get close and it says hi.',learn:'Sensing reporters, "if" inside "forever", moving toward the player',make:()=>tproj({name:'Friendly Follower',
scenes:[{name:'Scene 1',objects:[mkO('Ground'),mkO('Tree'),mkO('Ball',[3,.5,-4],[
tS(30,30,tB('start'),tC('forever',[],[tB('face'),tC('if',[tR('gt',tR('dist'),2)],[tB('fwd',.04)])])),tS(330,30,tB('whenb',tR('near',1.5)),tB('say','Hi there!',2))])]}]})},
{name:'Hands & Triggers',blurb:'Each hand plays its own sound when you pull its trigger. The cube spins faster while any trigger is held. On desktop, the mouse button is the right trigger.',learn:'Hand objects (Engine tab), controller booleans, if / else',make:()=>tproj({name:'Hands & Triggers',
lhand:[tS(30,30,tB('whenb',tR('trig','left','trigger')),tB('sfx','jump'))],rhand:[tS(30,30,tB('whenb',tR('trig','right','trigger')),tB('sfx','laser'))],
scenes:[{name:'Scene 1',objects:[mkO('Ground'),mkO('Cube',[0,1.2,-3],[tS(30,30,tB('start'),tC('forever',[],[tC('ifelse',[tR('trig','any','trigger')],[tB('turn',12)],[tB('turn',1)])]))])]}]})},
{name:'Empty World',blurb:'Just a ground and walking around (WASD or thumbstick, coded on the Head). Add your own objects and scripts.',learn:'Starting from scratch',make:()=>tproj({name:'Empty World',scenes:[{name:'Scene 1',objects:[mkO('Ground')]}]})}];
function tutorialUI(){var m=h('div',{className:'ov'}),close=()=>m.remove();
m.append(h('div',{className:'card'},h('b',{textContent:'Tutorial: pick a starter project'}),
h('div',{className:'mu',textContent:'Starting from one replaces your current project, so use Save first if you want to keep it.'}),
h('ol',{className:'mu'},h('li',{textContent:'Code tab: drag blocks from the palette. Yellow hat blocks start a script.'}),h('li',{textContent:'Model tab: select points, then move, rotate or scale them. HUD tab: draw your on-screen display.'}),
h('li',{textContent:'Engine, Project and Scene tabs (bottom right): the player and background, your scenes, and the objects in a scene.'}),h('li',{textContent:'Sounds tab: upload sounds and songs, trim and fade them, change volume, pitch and speed, use the equalizer, and export .wav or .mp3.'}),h('li',{textContent:'Press Play to try it. Export game makes a file you can open in a browser or a VR headset.'})),
h('div',{className:'tgrid'},TUT.map(t=>h('div',{className:'tcard'},h('h4',{textContent:t.name}),h('p',{textContent:t.blurb}),h('p',{className:'mu',textContent:'You will see: '+t.learn}),
h('button',{className:'on',textContent:'Use this project',onclick:()=>{close();try{load(t.make());toast('Loaded: '+t.name)}catch(e){toast('Could not load that project')}}})))),
h('div',{},h('button',{textContent:'Close',onclick:close}))));document.body.append(m)}
$('#bTu').onclick=tutorialUI;
