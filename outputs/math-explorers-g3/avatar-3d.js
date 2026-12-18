/* Questorya faithful 2.5D avatar stage.
   Uses the original, high-resolution illustrated character as a real GPU texture.
   This deliberately avoids replacing the characters with generic primitive models. */
(()=>{'use strict';
const CDN='https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';
const ids=['homeAvatar','companionAvatar','companionPanelAvatar'];
const live=new Map();let THREE=null,raf=0;
const names=['omar','laila','youssef','nour'];
function makeScene(img,id){
 const wrap=document.createElement('div');wrap.className=(img.className?img.className+' ':'')+'questy-3d-avatar questy-textured-avatar';
 if(img.getAttribute('style'))wrap.setAttribute('style',img.getAttribute('style'));
 wrap.setAttribute('role','img');wrap.setAttribute('aria-label',id+' original illustrated 3D character');
 const w=Math.max(90,img.clientWidth||130),h=Math.max(110,img.clientHeight||170);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(w,h,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;wrap.append(renderer.domElement);
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(29,w/h,.1,30);camera.position.set(0,0,7.2);camera.lookAt(0,0,0);
 scene.add(new THREE.HemisphereLight(0xfff4df,0x53677e,2.2));
 const key=new THREE.DirectionalLight(0xffedcf,2.8);key.position.set(-3,4,5);scene.add(key);
 const rim=new THREE.DirectionalLight(0x91dfff,1.5);rim.position.set(3,1,-3);scene.add(rim);
 // A softly rounded, dimensional backing gives the illustrated character a tangible edge.
 const backMat=new THREE.MeshStandardMaterial({color:0xffe8bd,roughness:.34,metalness:.04});
 const backing=new THREE.Mesh(new THREE.BoxGeometry(2.18,3.22,.16,1,1,1),backMat);
 backing.position.z=-.12;scene.add(backing);
 const texture=new THREE.TextureLoader().load('assets/avatar-'+id+'.png',()=>{texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();});
 texture.colorSpace=THREE.SRGBColorSpace;
 const frontMat=new THREE.MeshStandardMaterial({map:texture,transparent:true,alphaTest:.025,roughness:.66,metalness:0});
 const card=new THREE.Mesh(new THREE.PlaneGeometry(2.12,3.18),frontMat);card.position.z=.005;scene.add(card);
 // Fine translucent side layers create a subtle parallax/extruded-art effect.
 const edgeMat=new THREE.MeshBasicMaterial({color:0x9a7045,transparent:true,opacity:.12});
 for(let i=1;i<=3;i++){const edge=new THREE.Mesh(new THREE.PlaneGeometry(2.12,3.18),edgeMat);edge.position.set(0,0,-.025*i);scene.add(edge)}
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(1.05,48),new THREE.MeshBasicMaterial({color:0x18304b,transparent:true,opacity:.16}));
 shadow.rotation.x=-Math.PI/2;shadow.position.set(0,-1.66,.15);scene.add(shadow);
 const model=new THREE.Group();scene.add(model); // character card and backing are grouped below
 scene.remove(card);scene.remove(backing);model.add(backing);model.add(card);
 const edges=scene.children.filter(o=>o.isMesh&&o.material===edgeMat);edges.forEach(o=>{scene.remove(o);model.add(o)});
 const state={img,wrap,renderer,scene,camera,model,shadow,action:'idle',started:performance.now(),duration:0,plan:null};
 live.set(wrap,state);
 const resize=()=>{const nw=Math.max(80,img.clientWidth||wrap.clientWidth||130),nh=Math.max(100,img.clientHeight||wrap.clientHeight||170);renderer.setSize(nw,nh,false);camera.aspect=nw/nh;camera.updateProjectionMatrix()};
 if('ResizeObserver'in window){state.observer=new ResizeObserver(resize);state.observer.observe(wrap)}else window.addEventListener('resize',resize);
 requestAnimationFrame(resize);return state;
}
function applyMotion(s,action,duration=0,plan=null){s.action=action;s.started=performance.now();s.duration=duration;s.plan=plan}
const smooth=t=>t*t*(3-2*t);
function animate(s,now){
 const t=(now-s.started)/1000,a=s.action,g=s.model;
 g.position.set(0,Math.sin(t*2.2)*.025,0);g.rotation.set(Math.sin(t*1.1)*.018,Math.sin(t*.75)*.12,Math.sin(t*1.6)*.018);g.scale.setScalar(1);
 s.shadow.scale.setScalar(1+Math.sin(t*2)*.025);
 if(a==='talk'){g.rotation.y=Math.sin(t*3.4)*.055;g.position.y+=Math.sin(t*8)*.025}
 if(a==='wave'||a==='explain'){g.rotation.z=Math.sin(t*3.4)*.035;g.rotation.y=.22+Math.sin(t*5)*.08}
 if(a==='dance'){g.rotation.z=Math.sin(t*5)*.13;g.rotation.y=Math.sin(t*4)*.28;g.position.y=Math.abs(Math.sin(t*5))* .16;g.scale.set(1+Math.sin(t*5)*.018,1-Math.sin(t*5)*.018,1)}
 if(a==='happy'||a==='celebrate'){g.rotation.z=Math.sin(t*6)*.08;g.position.y=Math.abs(Math.sin(t*5))* .14;g.rotation.y=Math.sin(t*3)*.12}
 if(a==='think'){g.rotation.z=.055;g.rotation.y=-.14}
 if(a==='sad'){g.rotation.z=-.045;g.position.y=-.035}
 if(a==='sleep'){g.rotation.z=.07;g.position.y=-.045}
 if(a==='ai'&&s.plan?.keyframes?.length){const frames=s.plan.keyframes,d=Math.max(1,s.plan.duration||1800),ms=(now-s.started)%d;let i=0;while(i<frames.length-2&&ms>frames[i+1].at)i++;const f=frames[i],n=frames[Math.min(i+1,frames.length-1)],u=smooth(Math.max(0,Math.min(1,(ms-f.at)/Math.max(1,n.at-f.at)))),v=k=>(Number(f.joints?.[k])||0)*(1-u)+(Number(n.joints?.[k])||0)*u;g.rotation.y=v('rootRotate')*.025;g.rotation.z=v('leftShoulder')*.0018;g.position.x=v('rootX')*.012;g.position.y=.025-v('rootY')*.012+Math.abs(Math.sin(ms/220))*.025}
 if(s.duration&&now-s.started>s.duration){s.action='idle';s.plan=null}
}
function frame(now){raf=requestAnimationFrame(frame);for(const s of live.values()){animate(s,now);s.renderer.render(s.scene,s.camera)}}
async function boot(){
 try{THREE=await import(CDN);
  const scan=()=>document.querySelectorAll('img[id],img[src*="avatar-"][src*="-rig.svg"]').forEach(img=>{
   if(img.dataset.questy3d==='1')return;
   const src=img.getAttribute('src')||'',match=src.match(/avatar-(omar|laila|youssef|nour)-rig\.svg/);
   if(!match&&!ids.includes(img.id))return;
   const avatar=match?.[1]||'omar';img.dataset.questy3d='1';const view=makeScene(img,avatar);img.replaceWith(view.wrap);
   if(ids.includes(img.id))view.wrap.id=img.id;view.wrap.dataset.avatar3d=avatar;
  });
  scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});raf=requestAnimationFrame(frame);
  window.QuestoryaAvatar3D={
   play(action,duration=2600){for(const s of live.values())applyMotion(s,action,duration)},
   async command(instruction){const token=await window.getQuestoryaAccessToken?.(true);if(!token)throw new Error('Please sign in again before giving movement orders.');const response=await fetch('/api/avatar/motion',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},credentials:'same-origin',body:JSON.stringify({instruction:String(instruction).slice(0,360)})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.code||'Motion request failed');for(const s of live.values())applyMotion(s,'ai',0,data);return data},
   get count(){return live.size}
  };
  const old=window.QuestoryaAvatarMotion||{};
  window.QuestoryaAvatarMotion={...old,play(action,duration){window.QuestoryaAvatar3D.play(action,duration)},set(action){window.QuestoryaAvatar3D.play(action,0)},stop(){window.QuestoryaAvatar3D.play('idle',0)},async requestAI(text){return window.QuestoryaAvatar3D.command(text)},async command(text){const q=String(text||'');if(old.command?.(q)){const state=old.state||'idle';window.QuestoryaAvatar3D.play(state,3000);return {state,matched:true}}return null}};
 }catch(e){console.error('Questorya textured avatar stage failed',e);document.documentElement.classList.add('questy-3d-unavailable')}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();