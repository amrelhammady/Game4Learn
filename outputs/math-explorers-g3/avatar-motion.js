/* Questorya avatar motion controller.
 * First-stage motion for the existing high-detail transparent character art.
 * Keeps the original PNG untouched; the API can be upgraded to a true layered
 * skeletal rig when reconstructed body-part artwork is ready.
 */
(function(){
  "use strict";
  const images=()=>["homeAvatar","companionAvatar","companionPanelAvatar"].map(id=>document.getElementById(id)).filter(Boolean);
  const states=new Set(["idle","talk","wave","dance","happy","think","celebrate","sad","explain","sleep"]);
  let timer=null, current="idle";
  const style=document.createElement("style");
  style.id="questorya-avatar-motion-styles";
  style.textContent=`
    #homeAvatar,#companionAvatar,#companionPanelAvatar{transform-origin:50% 88%;will-change:transform;transition:filter .18s ease}
    #homeAvatar,#companionAvatar,#companionPanelAvatar.avatar-motion-idle{animation:qAvatarIdle 2.8s ease-in-out infinite}
    #homeAvatar,#companionAvatar,#companionPanelAvatar.avatar-motion-talk{animation:qAvatarTalk .42s ease-in-out infinite}
    #homeAvatar,#companionAvatar,#companionPanelAvatar.avatar-motion-wave{animation:qAvatarWave .72s ease-in-out 2}
    #homeAvatar,#companionAvatar,#companionPanelAvatar.avatar-motion-dance{animation:qAvatarDance .62s ease-in-out infinite}
    #homeAvatar,#companionAvatar,#companionPanelAvatar.avatar-motion-happy,#homeAvatar,#companionAvatar,#companionPanelAvatar.avatar-motion-celebrate{animation:qAvatarCelebrate .48s ease-in-out 3}
    #homeAvatar,#companionAvatar,#companionPanelAvatar.avatar-motion-think{animation:qAvatarThink 1.1s ease-in-out infinite}
    #homeAvatar,#companionAvatar,#companionPanelAvatar.avatar-motion-sad{animation:qAvatarSad 1.4s ease-in-out infinite}
    #homeAvatar,#companionAvatar,#companionPanelAvatar.avatar-motion-explain{animation:qAvatarExplain .9s ease-in-out infinite}
    #homeAvatar,#companionAvatar,#companionPanelAvatar.avatar-motion-sleep{animation:qAvatarSleep 3s ease-in-out infinite}
    @keyframes qAvatarIdle{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-5px) rotate(-.6deg)}}
    @keyframes qAvatarTalk{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-2px) scale(1.018,.985)}}
    @keyframes qAvatarWave{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-5deg) translateY(-3px)}55%{transform:rotate(4deg) translateY(-4px)}80%{transform:rotate(-3deg)}}
    @keyframes qAvatarDance{0%,100%{transform:translateY(0) rotate(-4deg)}25%{transform:translateY(-9px) rotate(5deg)}50%{transform:translateY(-2px) rotate(-5deg)}75%{transform:translateY(-8px) rotate(4deg)}}
    @keyframes qAvatarCelebrate{0%,100%{transform:translateY(0) scale(1)}35%{transform:translateY(-13px) scale(1.035)}65%{transform:translateY(-4px) scale(.99)}}
    @keyframes qAvatarThink{0%,100%{transform:rotate(0) translateY(0)}40%{transform:rotate(2deg) translateY(-2px)}70%{transform:rotate(-1deg)}}
    @keyframes qAvatarSad{0%,100%{transform:translateY(1px) rotate(0)}50%{transform:translateY(4px) rotate(-1deg)}}
    @keyframes qAvatarExplain{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-4px) rotate(2deg)}}
    @keyframes qAvatarSleep{0%,100%{transform:translateY(0) rotate(0);filter:brightness(1)}50%{transform:translateY(3px) rotate(1deg);filter:brightness(.96)}}
    @media(prefers-reduced-motion:reduce){#homeAvatar,#companionAvatar,#companionPanelAvatar[class*="avatar-motion-"]{animation:none!important;transition:none!important}}
  `;
  document.head.appendChild(style);
  function set(state){
    const els=images(); if(!els.length)return;
    if(!states.has(state))state="idle";
    current=state;
    els.forEach(el=>{el.classList.remove(...Array.from(el.classList).filter(c=>c.startsWith("avatar-motion-")));void el.offsetWidth;el.classList.add("avatar-motion-"+state);el.dataset.motion=state;});
  }
  function play(state,duration){
    clearTimeout(timer);set(state);
    if(Number.isFinite(duration)&&duration>0)timer=setTimeout(()=>set("idle"),duration);
  }
  window.QuestoryaAvatarMotion={
    set,play,get state(){return current},
    stop(){clearTimeout(timer);set("idle")}
  };
  window.addEventListener("questorya:avatar-motion",e=>{
    const d=e.detail||{};play(d.state||"idle",d.duration);
  });
  window.addEventListener("questy:response-start",()=>set("talk"));
  window.addEventListener("questy:response-end",()=>set("happy",700));
  window.addEventListener("questy:greeting",()=>play("wave",1500));
  window.addEventListener("questorya:correct-answer",()=>play("celebrate",1100));
  window.addEventListener("questorya:incorrect-answer",()=>play("think",850));
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>set("idle"),{once:true});
  else set("idle");
})();
