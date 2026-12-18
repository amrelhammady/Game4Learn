/* Questorya 3D character studio — procedural, articulated Three.js avatars. */
(()=>{'use strict';
const CDN='https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';
const ids=['homeAvatar','companionAvatar','companionPanelAvatar'];
const palette={
 omar:{skin:0xc98555,hair:0x30231f,shirt:0x2c8d9a,trim:0xf2c15b,pants:0x29425e,shoe:0xf2eee3,kind:'boy',hairStyle:0},
 laila:{skin:0xd99b70,hair:0x30201c,shirt:0xf08a83,trim:0xffd56c,pants:0x654c82,shoe:0xf7e9df,kind:'girl',hairStyle:1},
 youssef:{skin:0xb9784e,hair:0x201c1a,shirt:0x5c9d54,trim:0xffd56c,pants:0x334d73,shoe:0xf4eee0,kind:'boy',hairStyle:2},
 nour:{skin:0xc98763,hair:0x2b2025,shirt:0x805dc0,trim:0x5ed1c0,pants:0x263e61,shoe:0xf7e9df,kind:'girl',hairStyle:3}
};
const live=new Map();let THREE=null,raf=0,ready=false;
function mat(color,rough=.78,metal=0){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal})}
function mesh(g,m,parent,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function sphere(parent,m,x,y,z,sx,sy,sz){const o=mesh(new THREE.SphereGeometry(1,24,18),m,parent,x,y,z);o.scale.set(sx,sy,sz);return o}
function capsule(parent,m,a,b,r1,r2){const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));const o=mesh(new THREE.CylinderGeometry(r2,r1,v.length(),16,1),m,parent,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o}
function makeCharacter(id){
 const p=palette[id]||palette.omar,root=new THREE.Group(),rig={root,arms:[],legs:[],head:null,body:null,eyes:[]};
 const skin=mat(p.skin),hair=mat(p.hair),shirt=mat(p.shirt),trim=mat(p.trim),pants=mat(p.pants),shoe=mat(p.shoe),white=mat(0xfffaf1),iris=mat(0x3b2722),dark=mat(0x2a2525);
 const torso=new THREE.Group();torso.position.y=1.25;root.add(torso);rig.body=torso;
 const body=mesh(new THREE.CapsuleGeometry(.34,.56,8,16),shirt,torso,0,0,0);body.scale.set(1,1.03,.72);
 sphere(torso,trim,0,.25,.01,.32,.075,.25);
 const neck=mesh(new THREE.CylinderGeometry(.12,.14,.22,16),skin,torso,0,.56,0);
 const head=new THREE.Group();head.position.set(0,.91,0);torso.add(head);rig.head=head;
 sphere(head,skin,0,.08,0,.39,.47,.34);
 // ears and cheeks
 sphere(head,skin,-.39,.04,0,.09,.14,.09);sphere(head,skin,.39,.04,0,.09,.14,.09);
 const hairCap=sphere(head,hair,0,.34,-.015,.405,.25,.355);
 if(p.hairStyle===1||p.hairStyle===3){sphere(head,hair,-.30,.04,-.02,.13,.42,.15);sphere(head,hair,.30,.04,-.02,.13,.42,.15)}
 if(p.hairStyle===2){for(let i=0;i<5;i++)sphere(head,hair,-.25+i*.125,.48+(i%2)*.035,0,.11,.13,.12)}
 if(p.hairStyle===0)sphere(head,hair,0,.48,.02,.29,.12,.28);
 // eyes looking forward
 for(const x of [-.145,.145]){
  sphere(head,white,x,.13,.298,.09,.115,.045);
  sphere(head,iris,x+.012,.125,.338,.045,.065,.025);
  sphere(head,dark,x+.015,.125,.357,.021,.035,.012);
  sphere(head,white,x-.01,.155,.37,.014,.018,.009);
  rig.eyes.push({x,white});
 }
 // eyebrows, nose, smile
 capsule(head,dark,[-.23,.29,.30],[-.09,.31,.32],.025,.02);capsule(head,dark,[.09,.31,.32],[.23,.29,.30],.02,.025);
 sphere(head,skin,0,.035,.365,.055,.065,.05);
 const smile=mesh(new THREE.TorusGeometry(.105,.018,8,20,Math.PI),dark,head,0,-.095,.32);smile.rotation.z=Math.PI;
 // collar / pocket / scarf details
 sphere(torso,trim,0,.38,.255,.12,.12,.035);
 if(p.hairStyle===3||p.hairStyle===1){const sash=mesh(new THREE.TorusGeometry(.34,.075,10,32,Math.PI),trim,torso,0,.28,.02);sash.rotation.x=Math.PI/2;sash.rotation.z=Math.PI}
 // arms: shoulder pivots with upper arm, elbow, forearm, palm
 for(const side of [-1,1]){
  const shoulder=new THREE.Group();shoulder.position.set(side*.39,.42,0);torso.add(shoulder);
  sphere(shoulder,shirt,0,-.08,0,.16,.18,.16);
  capsule(shoulder,shirt,[0,-.08,0],[side*.04,-.36,.015],.12,.095);
  const elbow=new THREE.Group();elbow.position.set(side*.04,-.36,.015);shoulder.add(elbow);
  sphere(elbow,skin,0,0,0,.095,.095,.095);
  capsule(elbow,shirt,[0,0,0],[side*.025,-.31,.015],.09,.065);
  sphere(elbow,skin,side*.025,-.36,.025,.09,.11,.085);
  rig.arms.push({side,shoulder,elbow});
 }
 // hips and legs with independent knees and feet
 for(const side of [-1,1]){
  const hip=new THREE.Group();hip.position.set(side*.18,-.38,0);torso.add(hip);
  capsule(hip,pants,[0,0,0],[0,-.43,0],.145,.11);
  const knee=new THREE.Group();knee.position.set(0,-.43,0);hip.add(knee);
  sphere(knee,pants,0,0,0,.115,.13,.12);
  capsule(knee,pants,[0,0,0],[0,-.40,.015],.105,.075);
  const foot=new THREE.Group();foot.position.set(0,-.42,.08);knee.add(foot);
  sphere(foot,shoe,0,-.015,.06,.12,.09,.23);
  rig.legs.push({side,hip,knee,foot});
 }
 // hands, decorative cuffs, rounded oversized trainers
 const cape=mesh(new THREE.ConeGeometry(.31,.52,24),trim,root,0,.82,-.18);cape.rotation.x=Math.PI;
 sphere(root,trim,0,.2,0,.28,.08,.22);
 rig.root.position.y=.04;
 return {root,rig};
}
function createView(img,id){
 const wrap=document.createElement('div');wrap.className=(img.className?img.className+' ':'')+'questy-3d-avatar';if(img.getAttribute('style'))wrap.setAttribute('style',img.getAttribute('style'));wrap.setAttribute('role','img');wrap.setAttribute('aria-label',id+' 3D animated character');
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.setSize(Math.max(90,img.clientWidth||130),Math.max(110,img.clientHeight||160),false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 wrap.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=null;
 const camera=new THREE.PerspectiveCamera(31,1,.1,30);camera.position.set(0,1.7,6.8);camera.lookAt(0,1.15,0);
 scene.add(new THREE.HemisphereLight(0xfff1d8,0x64758d,2.1));
 const key=new THREE.DirectionalLight(0xfff2d8,3.1);key.position.set(-3,5,5);key.castShadow=true;key.shadow.mapSize.set(512,512);scene.add(key);
 const fill=new THREE.DirectionalLight(0x9ddcff,1.2);fill.position.set(4,2,3);scene.add(fill);
 const floor=new THREE.Mesh(new THREE.CircleGeometry(1.15,48),new THREE.MeshBasicMaterial({color:0x29425b,transparent:true,opacity:.12}));floor.rotation.x=-Math.PI/2;floor.position.y=-.02;scene.add(floor);
 const model=makeCharacter(id);scene.add(model.root);
 const state={img,wrap,renderer,scene,camera,model,action:'idle',started:performance.now(),duration:0,plan:null,resize:null};live.set(wrap,state);
 const resize=()=>{const w=Math.max(80,img.clientWidth||wrap.clientWidth||130),h=Math.max(100,img.clientHeight||wrap.clientHeight||170);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};state.resize=resize;
 if('ResizeObserver'in window){state.observer=new ResizeObserver(resize);state.observer.observe(wrap)}else window.addEventListener('resize',resize);
 requestAnimationFrame(resize);return state;
}
function applyMotion(s,action,duration=0,plan=null){s.action=action;s.started=performance.now();s.duration=duration;s.plan=plan;s.model.root.userData.base=0}
function smooth(t){return t*t*(3-2*t)}
function animateState(s,now){
 const t=(now-s.started)/1000,a=s.action,r=s.model.rig,root=s.model.root;
 const wave=Math.sin(t*5),bounce=Math.abs(Math.sin(t*4));
 r.root.position.y=.04+Math.sin(t*2.3)*.035;r.root.rotation.y=Math.sin(t*.65)*.10;
 r.body.rotation.z=0;r.body.rotation.x=0;
 r.head.rotation.set(Math.sin(t*1.6)*.025,Math.sin(t*1.1)*.08,Math.sin(t*1.7)*.025);
 r.arms.forEach(({side,shoulder,elbow})=>{shoulder.rotation.set(0,0,side===-1?-.08:.08);elbow.rotation.z=side===-1?-.12:.12});
 r.legs.forEach(({hip,knee,foot})=>{hip.rotation.x=0;knee.rotation.x=.05;foot.rotation.x=0});
 if(a==='talk'){r.head.rotation.x=Math.sin(t*9)*.035;r.body.position.y=Math.sin(t*8)*.018;r.arms[1].shoulder.rotation.z=-.25+Math.sin(t*7)*.1}
 if(a==='wave'){const arm=r.arms[1];arm.shoulder.rotation.z=-2.1+Math.sin(t*8)*.24;arm.elbow.rotation.z=-.75+Math.sin(t*9)*.2;r.head.rotation.z=.08}
 if(a==='dance'){r.body.rotation.z=Math.sin(t*5)*.22;r.body.rotation.x=Math.sin(t*4)*.09;r.root.position.y=.04+bounce*.22;r.arms.forEach((v,i)=>{v.shoulder.rotation.z=(i?1:-1)*(1.25+Math.sin(t*7+i*2)*.55);v.elbow.rotation.z=-.6+Math.sin(t*8+i)*.4});r.legs.forEach((v,i)=>{v.hip.rotation.x=Math.sin(t*7+i*Math.PI)*.55;v.knee.rotation.x=.3+Math.max(0,Math.sin(t*7+i*Math.PI))*.65})}
 if(a==='happy'||a==='celebrate'){r.root.position.y=.04+bounce*.25;r.arms.forEach(v=>v.shoulder.rotation.z=(v.side===-1?1:-1)*1.8);r.legs.forEach(v=>v.hip.rotation.x=Math.sin(t*7)*.22)}
 if(a==='think'){r.head.rotation.z=.15;r.arms[1].shoulder.rotation.z=-1.55;r.arms[1].elbow.rotation.z=-1.1}
 if(a==='explain'){r.arms[1].shoulder.rotation.z=-1.05+Math.sin(t*3)*.3;r.arms[1].elbow.rotation.z=-.35;r.arms[0].shoulder.rotation.z=.3+Math.sin(t*3+1)*.2}
 if(a==='sad'){r.head.rotation.z=-.12;r.body.rotation.z=-.05;r.arms.forEach(v=>v.shoulder.rotation.z=v.side===-1?-.4:.4)}
 if(a==='sleep'){r.head.rotation.z=.2;r.body.rotation.x=.08}
 if(a==='ai'&&s.plan?.keyframes?.length){const frames=s.plan.keyframes,d=Math.max(1,s.plan.duration||1800),ms=(now-s.started)%d;let i=0;while(i<frames.length-2&&ms>frames[i+1].at)i++;const f=frames[i],g=frames[Math.min(i+1,frames.length-1)],u=smooth(Math.max(0,Math.min(1,(ms-f.at)/Math.max(1,g.at-f.at)))),v=k=>(Number(f.joints?.[k])||0)*(1-u)+(Number(g.joints?.[k])||0)*u,j=r.arms[0],k=r.arms[1],l=r.legs[0],m=r.legs[1];r.root.position.x=v('rootX')*.012;r.root.position.y=.04-v('rootY')*.012;r.root.rotation.y=v('rootRotate')*.025;r.arms[0].shoulder.rotation.z=v('leftShoulder')*.017;r.arms[0].elbow.rotation.z=v('leftElbow')*.017;r.arms[1].shoulder.rotation.z=-v('rightShoulder')*.017;r.arms[1].elbow.rotation.z=-v('rightElbow')*.017;r.legs[0].hip.rotation.x=v('leftHip')*.012;r.legs[0].knee.rotation.x=v('leftKnee')*.012;r.legs[1].hip.rotation.x=-v('rightHip')*.012;r.legs[1].knee.rotation.x=v('rightKnee')*.012;r.arms[0].elbow.rotation.x=v('leftWrist')*.01;r.arms[1].elbow.rotation.x=v('rightWrist')*.01}
 if(s.duration&&now-s.started>s.duration){s.action='idle';s.plan=null}
}
function frame(now){raf=requestAnimationFrame(frame);for(const s of live.values()){animateState(s,now);s.renderer.render(s.scene,s.camera)}}
async function boot(){
 try{THREE=await import(CDN);ready=true;
  const scan=()=>document.querySelectorAll('img[id],img[src*="avatar-"][src*="-rig.svg"]').forEach(img=>{
   if(img.dataset.questy3d==='1')return;
   const src=img.getAttribute('src')||'',match=src.match(/avatar-(omar|laila|youssef|nour)-rig\.svg/);
   const id=match?.[1]||img.id==='homeAvatar'?'omar':(match?.[1]||'omar');
   if(!match&&!ids.includes(img.id))return;
   const avatar=match?.[1]||({homeAvatar:'omar',companionAvatar:'omar',companionPanelAvatar:'omar'}[img.id]||'omar');
   img.dataset.questy3d='1';const view=createView(img,avatar);img.replaceWith(view.wrap);
   if(ids.includes(img.id))view.wrap.id=img.id;
   view.wrap.dataset.avatar3d=avatar;
  });
  scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
  raf=requestAnimationFrame(frame);
  window.QuestoryaAvatar3D={
   play(action,duration=2600){for(const s of live.values())applyMotion(s,action,duration)},
   async command(instruction){const token=await window.getQuestoryaAccessToken?.(true);if(!token)throw new Error('Please sign in again before giving movement orders.');const response=await fetch('/api/avatar/motion',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},credentials:'same-origin',body:JSON.stringify({instruction:String(instruction).slice(0,360)})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.code||'Motion request failed');for(const s of live.values())applyMotion(s,'ai',0,data);return data},
   get count(){return live.size}
  };
  // Keep the existing chat and animation-button API, but direct all motion to the 3D rigs.
  const old=window.QuestoryaAvatarMotion||{};
  window.QuestoryaAvatarMotion={...old,play(action,duration){window.QuestoryaAvatar3D.play(action,duration)},set(action){window.QuestoryaAvatar3D.play(action,0)},stop(){window.QuestoryaAvatar3D.play('idle',0)},async requestAI(text){return window.QuestoryaAvatar3D.command(text)},async command(text){const q=String(text||'');if(old.command?.(q)){const state=old.state||'idle';window.QuestoryaAvatar3D.play(state,3000);return {state,matched:true}}return null}};
 }catch(e){console.error('Questorya 3D avatar engine failed to load',e);document.documentElement.classList.add('questy-3d-unavailable')}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();