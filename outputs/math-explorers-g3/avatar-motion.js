/* Questorya motion director: whole-avatar fallback plus SVG bone-state control. */
(()=>{'use strict';
 const IDS=['homeAvatar','companionAvatar','companionPanelAvatar'];
 const states=['idle','talk','wave','dance','happy','think','celebrate','sad','explain','sleep'];
 let timer=0,current='idle';
 let css=`
 #homeAvatar,#companionAvatar,#companionPanelAvatar{transform-box:fill-box;transform-origin:50% 88%;will-change:transform,filter;transition:filter .2s ease}
 #homeAvatar.avatar-motion-idle,#companionAvatar.avatar-motion-idle,#companionPanelAvatar.avatar-motion-idle{animation:qIdle 2.8s ease-in-out infinite}
 #homeAvatar.avatar-motion-talk,#companionAvatar.avatar-motion-talk,#companionPanelAvatar.avatar-motion-talk{animation:qTalk .34s ease-in-out infinite}
 #homeAvatar.avatar-motion-wave,#companionAvatar.avatar-motion-wave,#companionPanelAvatar.avatar-motion-wave{animation:qWave .52s ease-in-out 4}
 #homeAvatar.avatar-motion-dance,#companionAvatar.avatar-motion-dance,#companionPanelAvatar.avatar-motion-dance{animation:qDance .55s ease-in-out infinite}
 #homeAvatar.avatar-motion-happy,#companionAvatar.avatar-motion-happy,#companionPanelAvatar.avatar-motion-happy{animation:qHappy .62s cubic-bezier(.3,.8,.3,1) 3}
 #homeAvatar.avatar-motion-celebrate,#companionAvatar.avatar-motion-celebrate,#companionPanelAvatar.avatar-motion-celebrate{animation:qCelebrate .42s ease-in-out 5}
 #homeAvatar.avatar-motion-think,#companionAvatar.avatar-motion-think,#companionPanelAvatar.avatar-motion-think{animation:qThink 1.15s ease-in-out infinite}
 #homeAvatar.avatar-motion-sad,#companionAvatar.avatar-motion-sad,#companionPanelAvatar.avatar-motion-sad{animation:qSad 1.8s ease-in-out infinite}
 #homeAvatar.avatar-motion-explain,#companionAvatar.avatar-motion-explain,#companionPanelAvatar.avatar-motion-explain{animation:qExplain .72s ease-in-out infinite}
 #homeAvatar.avatar-motion-sleep,#companionAvatar.avatar-motion-sleep,#companionPanelAvatar.avatar-motion-sleep{animation:qSleep 2.8s ease-in-out infinite}
 @keyframes qIdle{0%,100%{transform:translate3d(0,0,0) rotate(0) scale(1,1);filter:brightness(1)}25%{transform:translate3d(0,-2px,0) rotate(-.35deg) scale(1.006,.998)}50%{transform:translate3d(0,-6px,0) rotate(0) scale(1.012,1.008);filter:brightness(1.025)}75%{transform:translate3d(0,-2px,0) rotate(.35deg) scale(1.006,.998)}}
 @keyframes qTalk{0%,100%{transform:translate3d(0,0,0) scale(1,1)}18%{transform:translate3d(0,-2px,0) scale(1.012,.994)}38%{transform:translate3d(0,-4px,0) scale(1.018,.982)}58%{transform:translate3d(0,-1px,0) scale(.998,1.012)}78%{transform:translate3d(0,-3px,0) scale(1.012,.99)}}
 @keyframes qWave{0%,100%{transform:translate3d(0,0,0) rotate(0) scale(1)}12%{transform:translate3d(0,-5px,0) rotate(-4deg) scale(1.025,1.015)}24%{transform:translate3d(0,-4px,0) rotate(3deg) scale(1.01,1)}36%{transform:translate3d(0,-6px,0) rotate(-3deg) scale(1.02,1.01)}48%{transform:translate3d(0,-3px,0) rotate(2deg) scale(1.005,1)}60%{transform:translate3d(0,-5px,0) rotate(-2deg) scale(1.015,1.008)}76%{transform:translate3d(0,-2px,0) rotate(1deg) scale(1,1)}}
 @keyframes qDance{0%,100%{transform:translate3d(0,0,0) rotate(-5deg) scale(1,1)}12%{transform:translate3d(-4px,-8px,0) rotate(7deg) scale(1.035,.975)}25%{transform:translate3d(2px,-2px,0) rotate(-8deg) scale(.975,1.035)}38%{transform:translate3d(5px,-9px,0) rotate(8deg) scale(1.04,.97)}50%{transform:translate3d(0,0,0) rotate(-5deg) scale(.98,1.025)}63%{transform:translate3d(-5px,-8px,0) rotate(7deg) scale(1.035,.975)}76%{transform:translate3d(3px,-3px,0) rotate(-7deg) scale(.98,1.03)}88%{transform:translate3d(2px,-7px,0) rotate(5deg) scale(1.025,.985)}}
 @keyframes qHappy{0%,100%{transform:translate3d(0,0,0) rotate(0) scale(1,1)}18%{transform:translate3d(0,-7px,0) rotate(-3deg) scale(1.035,.98)}38%{transform:translate3d(0,-15px,0) rotate(2deg) scale(1.07,.94)}58%{transform:translate3d(0,-5px,0) rotate(4deg) scale(.99,1.035)}78%{transform:translate3d(0,-9px,0) rotate(-2deg) scale(1.04,.975)}}
 @keyframes qCelebrate{0%,100%{transform:translate3d(0,0,0) rotate(0) scale(1,1);filter:brightness(1)}16%{transform:translate3d(0,-10px,0) rotate(-5deg) scale(1.055,.96);filter:brightness(1.08)}32%{transform:translate3d(0,-20px,0) rotate(4deg) scale(1.09,.93);filter:brightness(1.12)}50%{transform:translate3d(0,-4px,0) rotate(0) scale(.98,1.04)}68%{transform:translate3d(0,-15px,0) rotate(-4deg) scale(1.075,.95);filter:brightness(1.1)}84%{transform:translate3d(0,-2px,0) rotate(3deg) scale(1.01,1.02)}}
 @keyframes qThink{0%,100%{transform:translate3d(0,0,0) rotate(0)}22%{transform:translate3d(2px,-1px,0) rotate(2deg)}48%{transform:translate3d(5px,-3px,0) rotate(5deg)}72%{transform:translate3d(3px,-1px,0) rotate(3deg)}}
 @keyframes qSad{0%,100%{transform:translateY(1px) rotate(0);filter:saturate(.9)}50%{transform:translateY(7px) rotate(-3deg);filter:saturate(.65) brightness(.96)}}
 @keyframes qExplain{0%,100%{transform:translate3d(0,0,0) rotate(-1deg) scale(1)}20%{transform:translate3d(0,-3px,0) rotate(2deg) scale(1.01)}42%{transform:translate3d(0,-5px,0) rotate(-2deg) scale(1.015)}64%{transform:translate3d(0,-2px,0) rotate(2deg) scale(1.005)}82%{transform:translate3d(0,-4px,0) rotate(-1deg) scale(1.01)}}
 @keyframes qSleep{0%,100%{transform:translate3d(0,3px,0) rotate(0) scale(1,1);filter:brightness(.94)}35%{transform:translate3d(0,5px,0) rotate(1deg) scale(1.005,.99);filter:brightness(.9)}65%{transform:translate3d(0,7px,0) rotate(2deg) scale(.985,1.005);filter:brightness(.88)}}
 @media(prefers-reduced-motion:reduce){#homeAvatar[class*="avatar-motion-"],#companionAvatar[class*="avatar-motion-"],#companionPanelAvatar[class*="avatar-motion-"]{animation:none!important;transition:none!important}}
 `;
 // Keep the whole character visibly animated as well as its SVG joints.
 // The static portrait is the SVG's source artwork; disabling the outer motion
 // made it appear as though the original picture was covering the animation.
 const style=document.createElement('style');style.id='questorya-avatar-motion-styles';style.textContent=css;document.head.append(style);
 function apply(el,s){
  if(!el)return;
  let src=el.getAttribute('src')||'';
  // Promote the selected original portrait PNG to its matching articulated SVG rig.
  // This keeps the same embedded artwork while allowing the individual limb groups to move.
  const portrait=src.match(/(avatar-(omar|laila|nour|youssef))\.png((?:\?[^#]*)?)(?:#.*)?$/i);
  if(portrait){
   const base=src.split('#')[0].replace(/avatar-(omar|laila|nour|youssef)\.png/i,'avatar-$2-rig.svg');
   src=base;
  }
  const isRig=/avatar-(?:omar|laila|youssef|nour)-rig\.svg(?:[?#]|$)/.test(src)||/avatar-(?:omar|laila|youssef|nour)-rig\.svg(?:[?#]|$)/.test(el.dataset.aiMotionBase||'');
  el.classList.remove(...Array.from(el.classList).filter(c=>c.startsWith('avatar-motion-')));
  if(!isRig){void el.offsetWidth;el.classList.add('avatar-motion-'+s);}
  el.dataset.motion=s;
  if(el.dataset.aiMotionBase){
   const blob=el.dataset.aiMotionBlob,base=el.dataset.aiMotionBase;
   delete el.dataset.aiMotionBase;delete el.dataset.aiMotionBlob;
   if(blob)URL.revokeObjectURL(blob);
   src=base;el.setAttribute('src',base+'#motion-'+s);
  }else if(/avatar-(?:omar|laila|youssef|nour)-rig\.svg(?:[?#]|$)/.test(src)){
   let clean=src.split('#')[0];
   if(!/[?&]rig=joint-ai-20261218b/.test(clean))clean+=(clean.includes('?')?'&':'?')+'rig=joint-ai-20261218b';
   const target=clean+'#motion-'+s;
   if(src!==target)el.setAttribute('src',target);
  }
 }
 function set(s){if(!states.includes(s))s='idle';clearTimeout(aiTimer);aiRequest++;current=s;
  IDS.forEach(id=>apply(document.getElementById(id),s));
  document.querySelectorAll('[data-questy-motion]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.questyMotion===s)));
 }
 function play(s,d=2600){clearTimeout(timer);clearTimeout(aiTimer);set(s);if(d>0)timer=setTimeout(()=>set('idle'),d)}

 // Natural-language motion commands. This runs locally, so simple movement orders
 // are free, instant, and do not send extra requests to the learning AI.
 const commandRules=[
  {state:'idle',re:/\b(stop|rest|stand still|be still|calm down|idle)\b|توقف|قف|اهدأ|استرح/i},
  {state:'wave',re:/\b(wave|say hi|hello|greet| привет)\b|لوح|سلم|رحب|حي[يّ]/i},
  {state:'dance',re:/\b(dance|dancing|boogie|groove|moonwalk)\b|ارقص|رقص|استعراض/i},
  {state:'celebrate',re:/\b(celebrate|cheer|victory|hooray|congratulate|jump for joy)\b|احتفل|انتصار|شجع|هيص/i},
  {state:'happy',re:/\b(happy|smile|excited|joyful|jump|hop)\b|افرح|سعيد|اقفز|ابتسم/i},
  {state:'think',re:/\b(think|wonder|confused|ponder|consider)\b|فكر|يفكر|محتار/i},
  {state:'explain',re:/\b(explain|teach|present|point|show me|demonstrate)\b|اشرح|وضح|علّم|أشر/i},
  {state:'sleep',re:/\b(sleep|sleepy|take a nap|yawn)\b|نم|ينام|نعسان/i},
  {state:'sad',re:/\b(sad|cry|disappointed|feel down)\b|حزين|ابك|زعلان/i},
  {state:'talk',re:/\b(talk|speak|say something|chat)\b|تكلم|تحدث|اتكلم/i}
 ];
 function command(text){
  const q=String(text||'').trim();if(!q)return null;
  const explicit=/^(?:questy\b|hey questy\b|please\b|make (?:questy|the avatar)\b|(?:stop|rest|stand still|idle|wave|say hi|hello|dance|boogie|groove|moonwalk|celebrate|cheer|victory|happy|smile|excited|jump|hop|think|wonder|confused|explain|teach|present|point|sleep|sleepy|sad|talk|speak)\b|(?:خلي كويستي|يا كويستي|كويستي|توقف|قف|اهدأ|استرح|لوح|سلم|رحب|ارقص|رقص|احتفل|افرح|اقفز|فكر|اشرح|وضح|نم|حزين|تكلم|تحدث))/i.test(q);
  if(!explicit)return null;
  const hit=commandRules.find(x=>x.re.test(q));if(!hit)return null;
  const seconds=(q.match(/\b(\d{1,2})\s*(?:seconds?|secs?)\b/i)||[])[1];
  const duration=seconds?Math.max(700,Math.min(12000,Number(seconds)*1000)):hit.state==='idle'?0:3000;
  play(hit.state,duration);
  return {state:hit.state,duration,matched:true};
 }


 const AI_JOINTS={
  root:'root',leftShoulder:'joint-left-shoulder',leftElbow:'joint-left-elbow',
  rightShoulder:'joint-right-shoulder',rightElbow:'joint-right-elbow',
  leftHip:'joint-left-hip',leftKnee:'joint-left-knee',
  rightHip:'joint-right-hip',rightKnee:'joint-right-knee',
  leftWrist:'joint-left-wrist',rightWrist:'joint-right-wrist',leftAnkle:'joint-left-ankle',rightAnkle:'joint-right-ankle'
 };
 let aiTimer=0,aiRequest=0,activeBlobs=[];
 function isDirectedOrder(text){
  const q=String(text||'').trim();
  const pref=/^(?:hey\s+)?questy[,!:\s]+|^(?:يا\s+)?كويستي[،,:!\s]+|^(?:make|move|animate)\s+(?:questy|the avatar|your body)\b|^(?:please\s+|can you\s+|could you\s+)?(?:move|turn|look|point|raise|lower|lift|wave|walk|run|jump|sit|stand|dance|clap|spin|nod|shake|stretch|bow|kneel|reach|cross|fold|open|close|lean|step|kick|punch|salute|shrug|squat|pose|gesture|face|bend)\b|^(?:من فضلك\s*)?(?:حرّك|حرك|لف|بص|انظر|أشر|ارفع|اخفض|لوّح|لوح|امش|اجري|اقفز|اجلس|قف|ارقص|صفق|انحني|مد|افتح|اقفل|ميل|اتجه|استدر)/i.test(q);
  const action=/\b(move|turn|look|point|raise|lower|lift|wave|walk|run|jump|sit|stand|dance|clap|spin|nod|shake|stretch|bow|kneel|reach|cross|fold|open|close|lean|step|kick|punch|salute|shrug|squat|pose|gesture|face|bend)\b|حرّك|حرك|لف|بص|انظر|أشر|اشاور|ارفع|اخفض|لوّح|لوح|امش|اجري|اقفز|اجلس|قف|ارقص|صفق|انحني|انحنى|مد|اطوي|افتح|اقفل|ميل|خطوة|ركلة|قفز|اتجه|استدر/i.test(q);
  return pref&&action;
 }
 function aiKeyframesCss(plan){
  const duration=Math.max(900,Math.min(3500,Number(plan.duration)||1800));
  const frames=(plan.keyframes||[]).slice(0,5);
  const names={root:'qAiRoot',leftShoulder:'qAiLeftShoulder',leftElbow:'qAiLeftElbow',rightShoulder:'qAiRightShoulder',rightElbow:'qAiRightElbow',leftHip:'qAiLeftHip',leftKnee:'qAiLeftKnee',rightHip:'qAiRightHip',rightKnee:'qAiRightKnee',leftWrist:'qAiLeftWrist',rightWrist:'qAiRightWrist',leftAnkle:'qAiLeftAnkle',rightAnkle:'qAiRightAnkle'};
  const css=[];
  const pct=f=>Math.max(0,Math.min(100,Number(f.at)/duration*100));
  const val=(j,k)=>Number(j?.[k])||0;
  const rootFrames=frames.map(f=>{const j=f.joints||{};return `${pct(f)}%{transform:translate(${val(j,'rootX')}px,${val(j,'rootY')}px) rotate(${val(j,'rootRotate')}deg)}`}).join('');
  css.push(`@keyframes qAiRoot{${rootFrames}}`);
  for(const [key,name] of Object.entries(names).filter(([k])=>k!=='root')){
   const prop=key;
   const body=frames.map(f=>`${pct(f)}%{transform:rotate(${val(f.joints,prop)}deg)}`).join('');
   css.push(`@keyframes ${name}{${body}}`);
  }
  const rules=['#skeleton{transform-box:view-box;transform-origin:200px 310px;animation:qAiRoot '+duration+'ms cubic-bezier(.22,.7,.25,1) 1 both}'];
  for(const [key,name] of Object.entries(names).filter(([k])=>k!=='root')){
   const id=AI_JOINTS[key];
   rules.push('#'+id+'{transform-box:view-box;animation:'+name+' '+duration+'ms cubic-bezier(.22,.7,.25,1) 1 both}');
  }
  return css.join('')+rules.join('');
 }
 async function buildAnimatedRig(el,plan){
  const existing=el.dataset.aiMotionBase;
  const src=existing||el.getAttribute('src')||'';
  let base=src.split('#')[0];
  if(!/[?&]rig=joint-ai-20261218b/.test(base))base+=(base.includes('?')?'&':'?')+'rig=joint-ai-20261218b';
  if(!/avatar-(?:omar|laila|youssef|nour)-rig\.svg(?:$|[?#])/.test(base))return false;
  const response=await fetch(base,{cache:'force-cache',credentials:'same-origin'});
  if(!response.ok)throw new Error('Could not load the character rig.');
  let svg=await response.text();
  svg=svg.replace(/(xlink:href|href)="([^"#]+\.(?:png|webp|jpg))"/gi,(all,attr,ref)=>attr+'="'+new URL(ref,new URL(base,location.href)).href+'"');
  svg=svg.replace('</svg>','<style id="questy-ai-joint-motion">'+aiKeyframesCss(plan)+'</style></svg>');
  const blob=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  if(el.dataset.aiMotionBlob)URL.revokeObjectURL(el.dataset.aiMotionBlob);
  el.dataset.aiMotionBase=base;
  el.dataset.aiMotionBlob=blob;
  el.src=blob;
  return true;
 }
 async function requestAI(instruction){
  clearTimeout(timer);clearTimeout(aiTimer);const requestId=++aiRequest;
  const token=typeof window.getQuestoryaAccessToken==='function'?await window.getQuestoryaAccessToken(true):'';
  if(!token)throw new Error('Please sign in again before giving Questy movement orders.');
  const response=await fetch('/api/avatar/motion',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},credentials:'same-origin',cache:'no-store',body:JSON.stringify({instruction:String(instruction||'').slice(0,360)})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.code==='CLOUDFLARE_AI_NOT_CONFIGURED'?'The AI motion director is not configured on the server.':data.code==='TRY_AGAIN_SOON'?'Please wait a moment before giving another movement order.':data.code==='STUDENT_RECORD_REQUIRED'?'Your student profile is not ready yet.':data.code==='STUDENT_ACCOUNT_REQUIRED'?'Please sign in with your student account.':'Questy could not create that movement. Please try a different instruction.');
  if(requestId!==aiRequest)return {cancelled:true};
  const images=IDS.map(id=>document.getElementById(id)).filter(Boolean);
  let applied=0;
  for(const el of images){if(requestId!==aiRequest)return {cancelled:true};if(await buildAnimatedRig(el,data))applied++;}
  if(!applied)throw new Error('Choose one of the four built-in Questorya characters to use articulated movement.');
  current='ai';images.forEach(el=>el.dataset.motion='ai');
  aiTimer=setTimeout(()=>{if(requestId!==aiRequest)return;images.forEach(el=>{
   if(el.dataset.aiMotionBase){const base=el.dataset.aiMotionBase,blob=el.dataset.aiMotionBlob;el.removeAttribute('data-ai-motion-base');el.removeAttribute('data-ai-motion-blob');if(blob)URL.revokeObjectURL(blob);el.src=base+'#motion-idle';}
   el.classList.remove(...Array.from(el.classList).filter(x=>x.startsWith('avatar-motion-')));
  });current='idle';},Math.max(900,Number(data.duration)||1800)+120);
  return data;
 }

 window.QuestoryaAvatarMotion={set,play,command,isDirectedOrder,requestAI,get state(){return current},stop(){clearTimeout(timer);clearTimeout(aiTimer);aiRequest++;set('idle')}};
 window.addEventListener('questorya:avatar-motion',e=>{const x=e.detail||{};play(x.state||'idle',x.duration??2600)});
 window.addEventListener('questy:response-start',()=>set('talk'));
 window.addEventListener('questy:response-end',()=>play('happy',900));
 window.addEventListener('questy:greeting',()=>play('wave',1800));
 window.addEventListener('questorya:correct-answer',()=>play('celebrate',1800));
 window.addEventListener('questorya:incorrect-answer',()=>play('think',1300));
 const init=()=>set('idle');if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
