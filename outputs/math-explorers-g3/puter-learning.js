(()=>{'use strict';
const lang=()=>state.lang==='ar', text=(en,ar)=>lang()?ar:en, esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const status=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value};
const say=(en,ar)=>text(en,ar);
function puterReady(){return !!window.puter?.ai?.chat&&!!window.puter?.ai?.txt2img}
function studentData(){return {grade:Math.max(1,Math.min(3,Number(state.grade)||3)),lang:state.lang}}
function safeImageData(src,max=820,quality=.78){return new Promise((resolve,reject)=>{const img=new Image();img.crossOrigin='anonymous';img.onload=()=>{const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*scale);c.height=Math.round(img.naturalHeight*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);resolve(c.toDataURL('image/jpeg',quality))};img.onerror=reject;img.src=src})}
function avatarBase(){const byEmoji={'🧒🏻':'omar','👧🏻':'laila','👦🏽':'youssef','👩🏽‍🚀':'nour'};const portrait=['omar','laila','youssef','nour'].includes(state.avatarPortrait)?state.avatarPortrait:(byEmoji[state.avatar]||'omar');return `assets/avatar-${portrait}-rig.svg`}
let questyGifTimer=0;
function playQuestyMotionGif(motion){
 const allowed=['idle','talk','wave','dance','happy','think','celebrate','explain','sleep'];
 if(!allowed.includes(motion))return;
 clearTimeout(questyGifTimer);
 const isOmar=avatarBase().includes('avatar-omar-rig.svg');
 if(!isOmar){window.QuestoryaAvatarMotion?.play(motion,motion==='idle'?0:2600);return}
 window.QuestoryaAvatarMotion?.stop();
 const ids=['homeAvatar','companionAvatar','companionPanelAvatar'];
 ids.forEach(id=>{const img=document.getElementById(id);if(img){img.src='assets/questy-motion-'+motion+'.gif';img.dataset.questyGifMotion=motion}});
 questyGifTimer=setTimeout(()=>{
  ids.forEach(id=>{const img=document.getElementById(id);if(img){img.removeAttribute('data-questy-gif-motion');img.src=avatarBase()}});
  window.QuestoryaAvatarMotion?.set('idle');
 },motion==='idle'?4500:2800);
}
function makeAvatar(){clearTimeout(questyGifTimer);state.avatarImage='';updateCompanionImages();}
// Questy chat reads the latest shared session for every send and refreshes it itself.
let questyAuthConfig=null,questyRefreshPromise=null;
function questyReadSession(){try{const shared=JSON.parse(localStorage.getItem('g4lSessionShared')||'null'),local=JSON.parse(sessionStorage.getItem('g4lSession')||'null');return shared?.refresh_token&&(!local?.user?.id||shared.user?.id===local.user.id)?shared:local}catch{return null}}
function questyJwtExpiry(token){try{const p=String(token||'').split('.')[1];if(!p)return 0;const b=p.replace(/-/g,'+').replace(/_/g,'/');return Number(JSON.parse(atob(b+'='.repeat((4-b.length%4)%4))).exp)||0}catch{return 0}}
function questySaveSession(s){if(!s?.access_token)return '';s.expires_at=questyJwtExpiry(s.access_token)||Number(s.expires_at)||Date.now()/1000+Number(s.expires_in||3600);const v=JSON.stringify(s);try{sessionStorage.setItem('g4lSession',v);localStorage.setItem('g4lSessionShared',v)}catch{}return s.access_token}
async function questyGetFreshAccessToken(force=false){
 // Use the single canonical session manager from cloud-profiles.js.
 // It owns the active in-memory session and serializes refresh-token rotation
 // across tabs. A second independent refresh implementation can race it and
 // send a previously expired access token to the server.
 if(typeof window.getQuestoryaAccessToken==='function'){
  return await window.getQuestoryaAccessToken(force);
 }
 // Defensive fallback for pages where the account manager has not loaded.
 const current=questyReadSession();
 if(!current?.access_token)return '';
 if(!force&&questyJwtExpiry(current.access_token)>Date.now()/1000+90)return current.access_token;
 return '';
}
async function artSessionToken(force=false){return questyGetFreshAccessToken(force)}
async function artApi(path,image,prompt){
 let token=await artSessionToken();if(!token)throw new Error(lang()?'سجّل الدخول أولاً.':'Please sign in first.');
 const send=()=>fetch(path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},credentials:'same-origin',cache:'no-store',body:JSON.stringify({image,prompt})});
 let response=await send();
 if(response.status===401&&typeof window.getQuestoryaAccessToken==='function'){token=await artSessionToken(true);if(token)response=await send()}
 const data=await response.json().catch(()=>({}));
 if(!response.ok){const detail=data.providerStatus?' (HTTP '+data.providerStatus+')':'';throw new Error(data.code==='CLOUDFLARE_AI_NOT_CONFIGURED'?'Cloudflare AI is not configured on the server.':data.code==='TRY_AGAIN_SOON'?'Please wait a moment before trying again.':data.code==='SIGN_IN_REQUIRED'?'Your session expired. Please sign out and sign in again.':data.code==='PROFILE_REQUIRED'?'Your account profile is not ready for AI tools.':data.code==='AI_EMPTY_DESCRIPTION'?'The image model returned no description. Please try again with a clearer, well-lit picture.':data.code==='AI_PROVIDER_ERROR'?'The image AI provider failed'+detail+'. Please try again shortly.':'The AI service could not complete this request'+detail+'.');}
 return data;
}

function artLabel(s){const report=s||{};return `<article class="art-report-card"><header><b>🎨 ${esc(report.title||say('Your artwork','عملك الفني'))}</b><small>${esc(new Date(report.createdAt||Date.now()).toLocaleDateString())}</small></header><h4>${say('What I noticed in your artwork','ماذا لاحظت في عملك الفني؟')}</h4><p>${esc(report.student||say('Your artwork has been analyzed. Try analyzing it again to see a detailed description.','تم تحليل عملك الفني. أعد التحليل لعرض وصف تفصيلي.'))}</p></article>`}
function renderArtStudio(section,box){const ar=lang();const reports=Array.isArray(state.artReports)?state.artReports:[];box.innerHTML=`<section class="art-studio"><button type="button" class="btn ghost" id="artBackToGames">← All art games</button><header class="art-hero"><span>🎨</span><div><small>${ar?'لعبة الفن · ارسم واكتشف':'ART GAME · CREATE & DISCOVER'}</small><h2>${ar?'اصنع عملك الفني بمساعدة الذكاء الاصطناعي':'Create art with your AI art coach'}</h2><p>${ar?'ارسم بنفسك أو ارفع صورة رسمك، ثم اطلب من الذكاء الاصطناعي تحليلها وتحسينها.':'Draw on the canvas or upload your own artwork. Ask AI to analyze it, then enhance it with one click.'}</p></div></header><div class="art-tools"><label class="btn blue art-upload">🖼️ ${ar?'اختر صورة':'Choose a picture'}<input type="file" id="artFile" accept="image/png,image/jpeg,image/webp" hidden></label><label>${ar?'لون الرسم':'Brush color'} <input id="artColor" type="color" value="#ed7358"></label><label>${ar?'حجم الفرشاة':'Brush size'} <input id="artSize" type="range" min="3" max="30" value="9"></label><button class="btn ghost" id="artClear">${ar?'مسح اللوحة':'Clear canvas'}</button><button class="btn ghost" id="artDownload">⬇️ ${ar?'احفظ رسمي':'Save my drawing'}</button></div><div class="art-challenge" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:14px 0"><label for="artChallenge"><b>${ar?'🎯 تحدي الرسم:':'🎯 Art challenge:'}</b></label><select id="artChallenge" class="form-control" style="max-width:320px"><option value="free">${ar?'ارسم أي شيء تحبه':'Draw anything you like'}</option><option value="Egyptian landmark">${ar?'معلم من مصر':'An Egyptian landmark'}</option><option value="animal">${ar?'حيوانك المفضل':'Your favorite animal'}</option><option value="nature">${ar?'مشهد من الطبيعة':'A nature scene'}</option><option value="boat">${ar?'قارب على النيل':'A boat on the Nile'}</option><option value="flower">${ar?'زهرة جميلة':'A beautiful flower'}</option></select></div><canvas id="artCanvas" width="900" height="560" aria-label="${ar?'لوحة رسم':'Drawing canvas'}" style="display:block;width:100%;max-width:900px;aspect-ratio:900/560;height:auto;background:#fffdf8;border:2px solid #eadfce;border-radius:18px;touch-action:none;cursor:crosshair;box-shadow:0 8px 24px #26344a14"></canvas><p class="art-hint">${ar?'ارسم بإصبعك أو بالماوس، أو ارفع صورة رسمك من جهازك.':'Draw with your finger or mouse, or upload a photo of your drawing.'}</p><div class="art-actions"><button class="btn green" id="artAnalyze">🔎 ${ar?'تعرّف إلى رسمي وحلّله':'Recognize and analyze my drawing'}</button><button class="btn purple" id="artEnhance">✨ ${ar?'حسّن الصورة بالذكاء الاصطناعي':'Enhance picture with AI'}</button></div><p class="art-privacy">${ar?'عند الضغط على أحد الزرين، تتم معالجة عملك الفني بأمان عبر خدمة الذكاء الاصطناعي في Questorya. لا ترسل صورة شخص أو بيانات شخصية.':'AI gives supportive feedback, not a school grade. Do not upload faces or personal information.'}</p><div id="artResult" aria-live="polite"></div><div id="artEnhanced" class="art-enhanced" hidden></div><section class="art-portfolio"><h3>${ar?'معرض أعمالك الفنية':'Your artwork gallery'}</h3>${reports.length?reports.slice(0,8).map(artLabel).join(''):`<p>${ar?'ستظهر ملاحظات عملك هنا بعد التحليل.':'Your artwork feedback will appear here after analysis.'}</p>`}</section></section>`;
box.querySelector('#artBackToGames').textContent=ar?'← كل ألعاب الفن':'← All art games';box.querySelector('#artBackToGames').onclick=()=>window.renderArtGames?.(box);
const canvas=box.querySelector('#artCanvas'),ctx=canvas.getContext('2d');ctx.fillStyle='#fffdf8';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.lineCap='round';ctx.lineJoin='round';let drawing=false;function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}canvas.onpointerdown=e=>{e.preventDefault();drawing=true;canvas.setPointerCapture(e.pointerId);const p=point(e);ctx.beginPath();ctx.moveTo(p.x,p.y)};canvas.onpointermove=e=>{if(!drawing)return;e.preventDefault();const p=point(e);ctx.strokeStyle=box.querySelector('#artColor').value;ctx.lineWidth=Number(box.querySelector('#artSize').value);ctx.lineTo(p.x,p.y);ctx.stroke()};canvas.onpointerup=canvas.onpointercancel=()=>drawing=false;box.querySelector('#artClear').onclick=()=>{ctx.fillStyle='#fffdf8';ctx.fillRect(0,0,canvas.width,canvas.height)};box.querySelector('#artDownload').onclick=()=>{const a=document.createElement('a');a.download='my-questorya-drawing.png';a.href=canvas.toDataURL('image/png');a.click()};box.querySelector('#artFile').onchange=e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>8*1024*1024){alert(ar?'اختر صورة أصغر من 8 ميجابايت.':'Choose an image smaller than 8 MB.');e.target.value='';return}if(!/^image\/(png|jpeg|webp)$/i.test(f.type)){alert(ar?'اختر صورة PNG أو JPG أو WebP.':'Choose a PNG, JPG or WebP image.');e.target.value='';return}const reader=new FileReader();reader.onload=()=>{const im=new Image();im.onload=()=>{ctx.fillStyle='#fffdf8';ctx.fillRect(0,0,canvas.width,canvas.height);const scale=Math.min(canvas.width/im.width,canvas.height/im.height);ctx.drawImage(im,(canvas.width-im.width*scale)/2,(canvas.height-im.height*scale)/2,im.width*scale,im.height*scale)};im.src=reader.result};reader.readAsDataURL(f)};function currentImage(){return canvas.toDataURL('image/jpeg',.84)}

box.querySelector('#artAnalyze').onclick=async()=>{const b=box.querySelector('#artAnalyze'),out=box.querySelector('#artResult');b.disabled=true;out.textContent=ar?'جارٍ التعرّف على الرسم…':'Recognizing your artwork…';try{const image=await safeImageData(currentImage(),500),g=studentData().grade,challenge=box.querySelector('#artChallenge')?.value||'free',challengeName=box.querySelector('#artChallenge')?.selectedOptions?.[0]?.textContent||'free drawing',prompt='You are a friendly art teacher helping a Grade '+g+' student. Carefully inspect the image itself. The drawing challenge is '+JSON.stringify(challengeName)+' ('+challenge+'). Describe only things you can actually see. Identify the main subject or objects; if unclear, say what shapes are visible without guessing. Describe specific colors, lines, shapes, details, placement and background. Say whether it seems to match the challenge and explain gently. Mention two specific things the student did well and one simple idea they could try next. Be warm, encouraging and age-appropriate. Do not score, grade, compare children, or infer identity, feelings, personality, ability or intention. Do not return JSON, braces or an empty response. Write four clearly labeled sections exactly as follows: TITLE: a short creative title; STUDENT: a detailed description in 3-5 sentences including visible details, two strengths and one next idea; FAMILY: two useful sentences describing what is visible and one question to ask the child; TEACHER: two useful sentences about visible art elements and one practical teaching prompt. Respond in '+(ar?'Arabic':'English')+'; keep the labels TITLE, STUDENT, FAMILY and TEACHER in English.';const result=await artApi('/api/art/analyze',image,prompt);let raw=String(result.description||'').trim();if(!raw||raw==='{}'||raw==='null')throw new Error(ar?'لم يصل وصف واضح للرسم. حاول مرة أخرى.':'The AI returned an empty description. Please try again.');const section=(name)=>{const re=new RegExp('(?:^|\\n)\\s*'+name+'\\s*:\\s*([\\s\\S]*?)(?=\\n\\s*(?:TITLE|STUDENT|FAMILY|TEACHER)\\s*:|$)','i');return raw.match(re)?.[1]?.trim()||''};const title=section('TITLE'),student=section('STUDENT'),family=section('FAMILY'),teacher=section('TEACHER');const report={title:String(title||say('Your artwork','عملك الفني')).slice(0,100),student:String(student||raw).slice(0,900),parent:String(family||say('Ask the child to describe the details they added and what they might add next.','اسأل الطفل عن التفاصيل التي أضافها وما الذي يمكن أن يضيفه بعد ذلك.')).slice(0,700),teacher:String(teacher||say('Discuss the visible colors, shapes, lines and composition. Invite the student to explain one detail and try one new technique.','ناقش الألوان والأشكال والخطوط والتكوين الظاهر. اطلب من الطالب شرح أحد التفاصيل وتجربة أسلوب جديد.')).slice(0,700),createdAt:new Date().toISOString()};state.artReports=[report,...(state.artReports||[])].slice(0,6);persist();out.innerHTML=artLabel(report);out.scrollIntoView({behavior:'smooth',block:'nearest'})}catch(e){out.textContent=e.message|| (ar?'تعذر تحليل الصورة.':'Image analysis failed.')}finally{b.disabled=false}};

box.querySelector('#artEnhance').onclick=async()=>{const b=box.querySelector('#artEnhance'),out=box.querySelector('#artEnhanced');b.disabled=true;out.hidden=false;out.textContent=ar?'جارٍ تحسين الصورة مع الحفاظ على فكرتك…':'Enhancing your picture while preserving your idea…';try{const image=await safeImageData(currentImage(),500),latest=(state.artReports||[])[0],visualDescription=latest?[latest.title,latest.student].filter(Boolean).join('. '):'',enhancePrompt=(visualDescription?'AI ANALYSIS OF THE CHILD\'S DRAWING: '+visualDescription+'. ':'')+'Create a much more polished, vibrant storybook-quality illustration from this exact drawing. Preserve the same subject, key shapes, layout and child\'s original idea. Refine the lines, enrich the colors, add beautiful gentle shading, highlights, depth and tasteful texture. Keep the handmade character and do not invent unrelated objects or add any text.';const result=await artApi('/api/art/enhance',image,enhancePrompt);if(!result.image)throw Error('No enhanced image was returned.');out.innerHTML=`<h3>${ar?'الصورة المحسّنة':'Your enhanced picture'}</h3><img src="${result.image}" alt="${ar?'صورة فنية محسّنة':'AI-enhanced artwork'}"><a class="btn blue" download="questorya-art-enhanced.png" href="${result.image}">${ar?'احفظ الصورة':'Download picture'}</a>`}catch(e){out.textContent=e.message|| (ar?'تعذر تحسين الصورة.':'Image enhancement failed.')}finally{b.disabled=false}};}


let mounted=false,lastLanguage='',assistantHistory=[];
function assistantSubject(){return state.subject||'math'}
function renderAssistantMessages(log){
 log.innerHTML='';
 if(!assistantHistory.length){
  const p=document.createElement('p');p.className='companion-bubble';p.textContent=say('Hi '+(state.name||'Explorer')+'! I’m Questy, your learning buddy. What shall we explore?','أهلاً '+(state.name||'يا بطل')+'! أنا كويستي، رفيقك في التعلّم. ماذا نكتشف اليوم؟');log.append(p);return;
 }
 assistantHistory.forEach(m=>{const p=document.createElement('p');p.className='companion-bubble'+(m.role==='user'?' mine':'');p.textContent=m.content;log.append(p)});
 log.scrollTop=log.scrollHeight;
}
function updateAssistantName(){
 const name=String(state.name||say('Explorer','مستكشف')).slice(0,24);
 const plate=document.getElementById('companionNameplate'),title=document.getElementById('companionStudentName');
 if(plate)plate.textContent=name;
 if(title)title.textContent=say(name+'’s learning buddy','رفيق تعلّم '+name);
}
function mountMapAssistant(){
 const map=document.getElementById('mapArt');if(!map)return;
 const section=map.closest('.subject-map-section'),shell=map.closest('.map-shell');
 if(mounted&&lastLanguage===state.lang&&document.getElementById('companionChatbox')){updateCompanionImages();updateAssistantName();return}
 document.getElementById('mapCompanion')?.remove();
 document.getElementById('companionPanel')?.remove();
 document.getElementById('companionChatbox')?.remove();
 mounted=true;lastLanguage=state.lang;
 const dock=document.createElement('div');dock.className='map-assistant-dock';
 dock.innerHTML=`<div class="map-assistant-speech" id="companionSpeech" role="status">${say('Hi! I’m Questy. Ask me anything about your lesson!','أهلاً! أنا كويستي. اسألني عن درسك!')}</div><button type="button" class="map-companion" id="mapCompanion" aria-label="${say('Focus the learning chat','افتح محادثة المساعد')}"><img id="companionAvatar" src="${esc(avatarBase())}" alt=""><span>✨</span></button><span class="map-companion-name" id="companionNameplate"></span>`;
 map.append(dock);
 const chat=document.createElement('section');chat.className='companion-chatbox';chat.id='companionChatbox';
 chat.innerHTML=`<header class="companion-chat-head"><img id="companionPanelAvatar" src="${esc(avatarBase())}" alt=""><div><b>🤖 Questy · AI buddy</b><small id="companionStudentName"></small></div><span class="companion-online">${say('READY TO HELP','جاهز للمساعدة')}</span></header><div class="companion-messages" id="companionMessages" aria-live="polite" aria-label="${say('Chat messages','رسائل المحادثة')}"></div><form id="companionForm"><input id="companionInput" maxlength="300" autocomplete="off" placeholder="${say('Ask a question or tell Questy how to move…','اسأل سؤالاً أو قل لكويستي يتحرك إزاي…')}" aria-label="${say('Your question','سؤالك')}" required><button class="btn green" type="submit">${say('Send ➤','إرسال ➤')}</button></form><div class="questy-animation-controls" role="group" aria-label="${say('Questy animations','حركات كويستي')}">
  <div class="questy-animation-title">${say('Make Questy move','خلّي كويستي يتحرك')}</div>
  <div class="questy-animation-buttons">
   <button type="button" data-questy-motion="idle" aria-pressed="false">🌿 ${say('Idle','هادئ')}</button>
   <button type="button" data-questy-motion="talk" aria-pressed="false">💬 ${say('Talk','يتكلم')}</button>
   <button type="button" data-questy-motion="wave" aria-pressed="false">👋 ${say('Wave','يلوّح')}</button>
   <button type="button" data-questy-motion="dance" aria-pressed="false">🕺 ${say('Dance','يرقص')}</button>
   <button type="button" data-questy-motion="happy" aria-pressed="false">😄 ${say('Happy','سعيد')}</button>
   <button type="button" data-questy-motion="think" aria-pressed="false">🤔 ${say('Think','يفكر')}</button>
   <button type="button" data-questy-motion="celebrate" aria-pressed="false">🎉 ${say('Celebrate','يحتفل')}</button>
   <button type="button" data-questy-motion="explain" aria-pressed="false">🧑‍🏫 ${say('Explain','يشرح')}</button>
   <button type="button" data-questy-motion="sleep" aria-pressed="false">😴 ${say('Sleep','ينام')}</button>
  </div>
 </div><small class="companion-safety">${say('Learning helper · Please don’t share personal information.','مساعد للتعلم · من فضلك لا تشارك بياناتك الشخصية.')}</small>`;
 (shell?.parentElement||section||map.parentElement).append(chat);
 document.getElementById('mapCompanion').onclick=()=>{document.getElementById('companionInput')?.focus();document.getElementById('companionChatbox')?.scrollIntoView({behavior:'smooth',block:'nearest'})};
 updateCompanionImages();updateAssistantName();
 const motionStyle=document.getElementById('questy-animation-control-style');
 if(!motionStyle){const st=document.createElement('style');st.id='questy-animation-control-style';st.textContent=`
 .questy-animation-controls{padding:11px 13px 9px;background:linear-gradient(135deg,#f1f8ff,#fff7e6);border-top:1px solid #dbe7e9}
 .questy-animation-title{font-size:13px;font-weight:1000;color:#31546a;margin:0 0 8px}
 .questy-animation-buttons{display:flex;flex-wrap:wrap;gap:7px}
 .questy-animation-buttons button{border:2px solid #d8e5e8;border-radius:22px;padding:6px 11px;background:#fff;color:#294b63;font-size:12px;font-weight:900;box-shadow:0 2px 0 #c6d5d9;transition:transform .15s,border-color .15s,background .15s}
 .questy-animation-buttons button:hover{transform:translateY(-2px);border-color:#e7b64f}
 .questy-animation-buttons button[aria-pressed=true]{background:#ffedb9;border-color:#e5a832;box-shadow:0 2px 0 #bd8529}
 .questy-animation-buttons button:focus-visible{outline:3px solid #268db4;outline-offset:2px}
 @media(max-width:560px){.questy-animation-buttons button{flex:1 1 calc(33.333% - 7px);padding:8px 5px}}
 `;document.head.append(st)}
 chat.querySelectorAll('[data-questy-motion]').forEach(btn=>btn.addEventListener('click',()=>{
  const motion=btn.dataset.questyMotion;
  chat.querySelectorAll('[data-questy-motion]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  playQuestyMotionGif(motion);
  if(motion!=='idle')setTimeout(()=>btn.setAttribute('aria-pressed','false'),2900);
 }));
 const log=chat.querySelector('#companionMessages');renderAssistantMessages(log);
 chat.querySelector('#companionForm').onsubmit=async e=>{
  e.preventDefault();
  const input=chat.querySelector('#companionInput'),send=chat.querySelector('button[type="submit"]'),question=input.value.trim();
  if(!question)return;
  // Full free-form movement instructions are planned by AI and applied to the character joints.
  if(window.QuestoryaAvatarMotion?.isDirectedOrder?.(question)){
   assistantHistory.push({role:'user',content:question});assistantHistory=assistantHistory.slice(-8);
   renderAssistantMessages(log);input.value='';send.disabled=true;
   const motionStatus=document.createElement('p');motionStatus.className='companion-bubble';motionStatus.textContent=say('Questy is planning the movement…','كويستي بيخطط للحركة…');log.append(motionStatus);log.scrollTop=log.scrollHeight;
   try{
    await window.QuestoryaAvatarMotion.requestAI(question);
    const motionReply=say('Done! I followed your movement instruction. Give me another one! ✨','تمام! نفذت الحركة اللي طلبتها. اديني أمر جديد! ✨');
    assistantHistory.push({role:'assistant',content:motionReply});assistantHistory=assistantHistory.slice(-8);
    renderAssistantMessages(log);const motionSpeech=document.getElementById('companionSpeech');if(motionSpeech)motionSpeech.textContent=motionReply;
   }catch(err){
    motionStatus.textContent=err.message||say('I could not create that movement.','لم أستطع تنفيذ الحركة.');
    const motionSpeech=document.getElementById('companionSpeech');if(motionSpeech)motionSpeech.textContent=motionStatus.textContent;
   }finally{send.disabled=false;input.focus();log.scrollTop=log.scrollHeight}
   return;
  }
  // Existing quick actions remain available as a local fallback.
  const motionOrder=window.QuestoryaAvatarMotion?.command?.(question);
  if(motionOrder){
   const localReply=state.lang==='ar'
    ? ({idle:'حاضر! سأقف بهدوء. 🌿',wave:'أهلاً بك! 👋',dance:'يلا نرقص! 🕺',celebrate:'ياااه! وقت الاحتفال! 🎉',happy:'أنا سعيد جداً! 😄',think:'دعني أفكر قليلاً… 🤔',explain:'سأشرح لك الآن. 🧑‍🏫',sleep:'تصبح على خير… 😴',sad:'أشعر بالحزن قليلاً… 💙',talk:'مرحباً! أنا أستمع إليك. 💬'}[motionOrder.state]||'تم تنفيذ الحركة!')
    : ({idle:'Got it — returning to a calm idle pose. 🌿',wave:'Hello there! 👋',dance:'Let’s dance! 🕺',celebrate:'Woohoo! Time to celebrate! 🎉',happy:'I’m feeling happy! 😄',think:'Hmm… let me think. 🤔',explain:'I’ll explain it now. 🧑‍🏫',sleep:'Good night… 😴',sad:'I’m feeling a little sad. 💙',talk:'Hello! I’m listening. 💬'}[motionOrder.state]||'Movement complete!');
   assistantHistory.push({role:'user',content:question},{role:'assistant',content:localReply});
   assistantHistory=assistantHistory.slice(-8);renderAssistantMessages(log);
   if(speech)speech.textContent=localReply;
   input.value='';send.disabled=false;input.focus();return;
  }
  assistantHistory.push({role:'user',content:question});assistantHistory=assistantHistory.slice(-8);
  renderAssistantMessages(log);input.value='';send.disabled=true;
  const thinking=document.createElement('p');thinking.className='companion-bubble';thinking.textContent=say('Questy is thinking…','كويستي بيفكر…');log.append(thinking);log.scrollTop=log.scrollHeight;
  const speech=document.getElementById('companionSpeech');if(speech)speech.textContent=say('Let me think of a helpful hint…','خليني أفكر في تلميح مفيد…');
  try{
   window.QuestoryaAvatarMotion?.set('talk');
   // Get the latest token immediately before sending; refresh and retry once on auth rejection.
   let token=await questyGetFreshAccessToken(true);
   if(!token)throw Error(say('Your student sign-in has expired. Please sign in again.','انتهت جلسة الطالب. من فضلك سجّل الدخول مرة أخرى.'));
   const sendRequest=()=>fetch('/api/assistant/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},credentials:'same-origin',cache:'no-store',body:JSON.stringify({grade:Math.max(1,Math.min(6,Number(state.grade)||3)),subject:assistantSubject(),lang:state.lang,messages:assistantHistory})});
   let response=await sendRequest();
   if(response.status===401||response.status===403){token=await questyGetFreshAccessToken(true);if(token)response=await sendRequest()}
   const data=await response.json().catch(()=>({}));
   if(!response.ok)throw Error(data.code==='CLOUDFLARE_AI_NOT_CONFIGURED'?say('The AI helper is not configured yet.','مساعد الذكاء الاصطناعي لم يتم إعداده بعد.'):data.code==='TRY_AGAIN_SOON'?say('Wait a moment, then send again.','انتظر لحظة ثم أرسل مرة أخرى.'):data.code==='STUDENT_ACCOUNT_REQUIRED'?say('Please sign in with your student account.','من فضلك سجّل الدخول بحساب الطالب.'):data.code==='SIGN_IN_REQUIRED'?say('Your session expired. Please sign in again.','انتهت جلستك. من فضلك سجّل الدخول مرة أخرى.'):data.code==='PROFILE_REQUIRED'?say('Your student profile is not ready for Questy.','ملف الطالب غير جاهز لكويستي.'):data.code==='AI_PROVIDER_ERROR'?say('The AI provider is temporarily unavailable. Please try again.','خدمة الذكاء الاصطناعي غير متاحة مؤقتاً. حاول مرة أخرى.'):say('I could not connect. Please try again in a moment.','تعذر الاتصال. حاول مرة أخرى بعد قليل.'));
   const answer=String(data.answer||'').trim();if(!answer)throw Error(say('I did not get an answer. Try again.','لم يصلني رد. حاول مرة أخرى.'));
   window.QuestoryaAvatarMotion?.play('happy',900);
   assistantHistory.push({role:'assistant',content:answer});assistantHistory=assistantHistory.slice(-8);
   renderAssistantMessages(log);if(speech)speech.textContent=answer;
  }catch(err){
   window.QuestoryaAvatarMotion?.play('think',900);
   thinking.textContent=err.message||say('I could not connect right now.','تعذر الاتصال الآن.');
   if(speech)speech.textContent=thinking.textContent;
  }finally{send.disabled=false;input.focus();log.scrollTop=log.scrollHeight}
 };
}
function updateCompanionImages(){if(!mounted)return;const src=avatarBase();if(!document.getElementById('questorya-3d-avatar-style')){const style=document.createElement('style');style.id='questorya-3d-avatar-style';style.textContent='.questorya-selected-3d-avatar{object-fit:contain!important;background:transparent!important;filter:drop-shadow(0 9px 13px rgba(12,28,48,.38)) saturate(1.08);transform:perspective(700px) rotateY(-5deg);transform-origin:50% 75%}.map-companion{background:transparent!important;border-color:transparent!important;box-shadow:none!important;padding:0!important}.map-companion>span{display:none!important}.companion-chat-head img{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important}.map-companion .questorya-selected-3d-avatar{animation:questyFloat3d 3.2s ease-in-out infinite}@keyframes questyFloat3d{0%,100%{translate:0 0}50%{translate:0 -5px}}';document.head.append(style)}['companionAvatar','companionPanelAvatar'].forEach(id=>{const n=document.getElementById(id);if(n){n.src=src;n.classList.add('questorya-selected-3d-avatar');n.alt=(state.name||'Explorer')+' avatar'}});window.QuestoryaAvatarMotion?.set(window.QuestoryaAvatarMotion.state||'idle');updateAssistantName()}
window.PuterLearning={makeAvatar,renderArtStudio,mountMapAssistant,updateCompanionImages};if(document.getElementById('mapArt'))mountMapAssistant();
})();
