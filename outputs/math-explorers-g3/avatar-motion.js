/* Questorya motion director: whole-avatar fallback plus SVG bone-state control. */
(()=>{'use strict';
 const IDS=['homeAvatar','companionAvatar','companionPanelAvatar'];
 const states=['idle','talk','wave','dance','happy','think','celebrate','sad','explain','sleep'];
 let timer=0,current='idle';
 const css=`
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
 @keyframes qIdle{0%,100%{transform:translateY(0) rotate(0) scale(1)}50%{transform:translateY(-7px) rotate(-1deg) scale(1.015)}}
 @keyframes qTalk{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-3px) scale(1.025,.965)}}
 @keyframes qWave{0%,100%{transform:rotate(0) translateY(0)}18%{transform:rotate(-9deg) translateY(-5px)}38%{transform:rotate(8deg) translateY(-7px)}58%{transform:rotate(-8deg) translateY(-4px)}78%{transform:rotate(7deg) translateY(-6px)}}
 @keyframes qDance{0%,100%{transform:translate(0,0) rotate(-8deg) scale(1)}20%{transform:translate(-5px,-11px) rotate(9deg) scale(1.04)}45%{transform:translate(5px,-2px) rotate(-10deg) scale(.98)}70%{transform:translate(-4px,-10px) rotate(8deg) scale(1.04)}}
 @keyframes qHappy{0%,100%{transform:translateY(0) rotate(0) scale(1)}30%{transform:translateY(-15px) rotate(-5deg) scale(1.07)}60%{transform:translateY(-4px) rotate(5deg) scale(1.025)}}
 @keyframes qCelebrate{0%,100%{transform:translateY(0) rotate(0) scale(1);filter:brightness(1)}25%{transform:translateY(-18px) rotate(-8deg) scale(1.1);filter:brightness(1.2) saturate(1.25)}50%{transform:translateY(-3px) rotate(8deg) scale(1.04)}75%{transform:translateY(-13px) rotate(-5deg) scale(1.08);filter:brightness(1.15)}}
 @keyframes qThink{0%,100%{transform:translate(0,0) rotate(0)}35%{transform:translate(5px,-2px) rotate(5deg)}65%{transform:translate(2px,1px) rotate(2deg)}}
 @keyframes qSad{0%,100%{transform:translateY(1px) rotate(0);filter:saturate(.9)}50%{transform:translateY(7px) rotate(-3deg);filter:saturate(.65) brightness(.96)}}
 @keyframes qExplain{0%,100%{transform:translateY(0) rotate(-2deg)}25%{transform:translateY(-4px) rotate(4deg)}50%{transform:translateY(-1px) rotate(-3deg)}75%{transform:translateY(-5px) rotate(3deg)}}
 @keyframes qSleep{0%,100%{transform:translateY(2px) rotate(0) scale(1);filter:brightness(.88)}50%{transform:translateY(7px) rotate(2deg) scale(.97);filter:brightness(.78)}}
 @media(prefers-reduced-motion:reduce){#homeAvatar[class*="avatar-motion-"],#companionAvatar[class*="avatar-motion-"],#companionPanelAvatar[class*="avatar-motion-"]{animation:none!important;transition:none!important}}
 `;
 css += `\n #homeAvatar[src*='-rig.svg'].avatar-motion-idle,#companionAvatar[src*='-rig.svg'].avatar-motion-idle,#companionPanelAvatar[src*='-rig.svg'].avatar-motion-idle,#homeAvatar[src*='-rig.svg'][class*='avatar-motion-'],#companionAvatar[src*='-rig.svg'][class*='avatar-motion-'],#companionPanelAvatar[src*='-rig.svg'][class*='avatar-motion-']{animation:none!important;filter:none!important}`;\n const style=document.createElement('style');style.id='questorya-avatar-motion-styles';style.textContent=css;document.head.append(style);
 function apply(el,s){
  if(!el)return;
  el.classList.remove(...Array.from(el.classList).filter(c=>c.startsWith('avatar-motion-')));
  void el.offsetWidth;el.classList.add('avatar-motion-'+s);el.dataset.motion=s;
  const src=el.getAttribute('src')||'';
  if(/avatar-(?:omar|laila|youssef|nour)-rig\\.svg(?:#|$)/.test(src)){
   const clean=src.split('#')[0];const target=clean+'#motion-'+s;
   if(src!==target)el.setAttribute('src',target);
  }
 }
 function set(s){if(!states.includes(s))s='idle';current=s;
  IDS.forEach(id=>apply(document.getElementById(id),s));
  document.querySelectorAll('[data-questy-motion]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.questyMotion===s)));
 }
 function play(s,d=2600){clearTimeout(timer);set(s);if(d>0)timer=setTimeout(()=>set('idle'),d)}
 window.QuestoryaAvatarMotion={set,play,get state(){return current},stop(){clearTimeout(timer);set('idle')}};
 window.addEventListener('questorya:avatar-motion',e=>{const x=e.detail||{};play(x.state||'idle',x.duration??2600)});
 window.addEventListener('questy:response-start',()=>set('talk'));
 window.addEventListener('questy:response-end',()=>play('happy',900));
 window.addEventListener('questy:greeting',()=>play('wave',1800));
 window.addEventListener('questorya:correct-answer',()=>play('celebrate',1800));
 window.addEventListener('questorya:incorrect-answer',()=>play('think',1300));
 const init=()=>set('idle');if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
