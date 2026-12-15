/* Grade 3 upgrade layer: loaded after the game, replaces selected functions. */
(()=>{
const L=(e,a)=>state.lang==="ar"?a:e, D=n=>digits(n);
const eq=s=>`<bdi dir="ltr">${D(s)}</bdi>`;
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=rand(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const near=(v,list=[])=>{const s=new Set([v]);for(const x of list)if(x>0&&s.size<4)s.add(x);while(s.size<4){const x=v+rand(-6,6);if(x>0)s.add(x)}return mix([...s])};

const KINDS=["mul","div","add","money","frac","perim","area","time","measure","round"];
const WORLD=[["mul"],["add","money"],["time","measure"],["div"],["perim","area"],["frac","round"],KINDS];
let last="";
function gen(){
 const set=WORLD[state.world]||KINDS;
 let k=Math.random()<.3?KINDS[rand(0,9)]:set[rand(0,set.length-1)];
 if(k===last)k=KINDS[(KINDS.indexOf(k)+rand(1,9))%10];last=k;
 let a=rand(2,10),b=rand(2,9),ans,p,h,v="🔢",o;
 if(k==="mul"){ans=a*b;p=eq(`${a} × ${b} = ?`);v="🍊";h=L(`Make ${a} groups of ${b} and add them.`,`كوّن ${D(a)} مجموعات في كل منها ${D(b)} ثم اجمعها.`);o=[ans+a,ans-b,a+b]}
 else if(k==="div"){ans=a;p=eq(`${a*b} ÷ ${b} = ?`);v="🧆";h=L(`Think: ${b} × ? = ${a*b}`,`فكّر: ${D(b)} × ؟ = ${D(a*b)}`);o=[a+1,a-1,a+2]}
 else if(k==="add"){a=rand(120,599);b=rand(110,390);const m=Math.random()<.5&&a>b;ans=m?a-b:a+b;p=eq(`${a} ${m?"−":"+"} ${b} = ?`);h=L("Work with ones, then tens, then hundreds.","ابدأ بالآحاد ثم العشرات ثم المئات.");o=[ans+10,ans-10,ans+100]}
 else if(k==="money"){a=rand(3,9);b=rand(2,5);const pay=50;ans=pay-a*b;v="🥙";p=L(`You buy ${b} koshari cups for ${a} LE each and pay ${pay} LE. What is your change?`,`اشتريت ${D(b)} أكواب كشري، سعر الكوب ${D(a)} جنيهات، ودفعت ${D(pay)} جنيهًا. كم الباقي؟`);h=L(`First find ${b} × ${a}, then take it from ${pay}.`,`احسب ${D(b)} × ${D(a)} أولًا ثم اطرحه من ${D(pay)}.`);o=[a*b,ans+a,pay-a-b]}
 else if(k==="frac"){b=rand(3,8);a=rand(1,b-1);ans=`${a}/${b}`;v="🟧".repeat(a)+"⬜".repeat(b-a);p=L("What fraction of the squares is orange?","ما الكسر الذي يمثل المربعات البرتقالية؟");h=L("Orange squares on top, all squares below.","عدد البرتقالي في البسط، وعدد كل المربعات في المقام.");o=mix([ans,`${b-a===a?a+1:b-a}/${b}`,`${a}/${b+1}`,`${a}/${b+2}`]);return {ans,p,h,v,o}}
 else if(k==="perim"){ans=2*(a+b);v="🟩";p=L(`A garden is ${a} m long and ${b} m wide. What is its perimeter in metres?`,`حديقة طولها ${D(a)} م وعرضها ${D(b)} م. ما محيطها بالمتر؟`);h=L("Add all four sides.","اجمع أطوال الأضلاع الأربعة.");o=[a*b,a+b,ans+2]}
 else if(k==="area"){ans=a*b;v="🟦";p=L(`A floor has ${a} rows of ${b} square tiles. What is its area in tiles?`,`أرضية بها ${D(a)} صفوف، في كل صف ${D(b)} بلاطات. ما مساحتها بالبلاط؟`);h=L("Area = rows × tiles in one row.","المساحة = عدد الصفوف × عدد البلاط في الصف.");o=[2*(a+b),a+b,ans+b]}
 else if(k==="time"){a=rand(1,7);b=rand(2,5);ans=a+b;v="⛵";p=L(`A felucca trip starts at ${a}:00 and lasts ${b} hours. At what hour does it end?`,`رحلة فلوكة تبدأ الساعة ${D(a)} وتستمر ${D(b)} ساعات. في أي ساعة تنتهي؟`);h=L(`Count ${b} hours forward from ${a}.`,`عُدّ ${D(b)} ساعات بعد ${D(a)}.`);o=[ans+1,ans-1,ans+2]}
 else if(k==="measure"){ans=a*100;v="📏";p=L(`${a} metres = how many centimetres?`,`${D(a)} متر = كم سنتيمترًا؟`);h=L("1 metre = 100 centimetres.",`المتر = ${D(100)} سنتيمتر.`);o=[a*10,a*1000,a+100]}
 else{a=rand(101,989);if(a%10===0)a++;ans=Math.round(a/10)*10;v="🎯";p=L(`Round ${a} to the nearest ten.`,`قرّب ${D(a)} لأقرب عشرة.`);h=L("Ones 5 or more: round up. Less than 5: round down.",`إذا كان الآحاد ${D(5)} أو أكثر نقرّب لأعلى.`);o=[ans+10,ans-10,a]}
 return {ans,p,h,v,o:near(ans,o)};
}

makeQuestion=()=>{const q=gen();return {ans:q.ans,options:q.o,prompt:q.p,visual:q.v}};
makeMissingQuestion=()=>{const a=rand(2,9),b=rand(2,9),k=rand(0,2);
 const [text,ans]=k===0?[`${a} × ? = ${a*b}`,b]:k===1?[`? ÷ ${a} = ${b}`,a*b]:[`${a*7} + ? = ${a*7+b*3}`,b*3];
 return {ans,options:near(ans),prompt:`\u2066${D(text)}\u2069 · ${L("Find the missing number","أوجد العدد المفقود")}`}};

/* Sound and read-aloud */
let ac,muted=state.soundEnabled===false;
window.MathExplorersSound={setEnabled(value){muted=!value},isEnabled(){return !muted}};
function tone(ok){if(muted)return;try{ac=ac||new AudioContext();(ok?[523,659,784]:[330,262]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+i*.11;o.frequency.value=f;g.gain.setValueAtTime(.12,s);g.gain.exponentialRampToValueAtTime(.001,s+.2);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+.2)})}catch(e){}}
function say(text){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=L("en-US","ar-EG");u.rate=.85;speechSynthesis.speak(u)}

/* Quiz with hints, explanations and no rushing */
renderQuiz=()=>{const q=gen(),area=$("gamePlayArea"),n=state.qIndex;let tries=0;
 $("gameQuestion").textContent=L("🧠 Brain Power!","🧠 تحدي الأذكياء");$("gameMessage").textContent=L("Take your time. You can ask for a hint.","خذ وقتك، ويمكنك طلب تلميح.");
 area.innerHTML=`<div class="quiz-card"><div class="quiz-visual">${q.v}</div><div class="quiz-prompt" id="qp">${q.p}</div><div class="answers">${q.o.map((x,i)=>`<button class="answer-btn" data-i="${i}">${eq(x)}</button>`).join("")}</div><div class="g3row"><button id="g3say">🔊 ${L("Read to me","اقرأ لي")}</button><button id="g3hint">💡 ${L("Hint","تلميح")}</button></div><p id="g3help" aria-live="polite"></p></div>`;
 const help=$("g3help"),btns=[...area.querySelectorAll(".answer-btn")];
 $("g3say").onclick=()=>say($("qp").textContent);$("g3hint").onclick=()=>help.textContent=q.h;
 const next=()=>{if(state.finished||state.qIndex!==n)return;if(state.hearts<=0)finishMission(false);else if(n>=10)finishMission(true);else nextChallenge()};
 btns.forEach(btn=>btn.onclick=()=>{const ok=q.o[btn.dataset.i]===q.ans;
  if(!ok&&!tries++){btn.disabled=true;btn.classList.add("bad");tone(false);help.textContent=L("Good try! ","محاولة جيدة! ")+q.h;return}
  btns.forEach(x=>{x.disabled=true;if(q.o[x.dataset.i]===q.ans)x.classList.add("good")});if(!ok)btn.classList.add("bad");
  tone(ok);registerAnswer(ok);
  if(ok)setTimeout(next,900);else{help.innerHTML=`${L("The answer is","الإجابة هي")} <b>${eq(q.ans)}</b>. ${q.h} <button id="g3next">${L("Next question","السؤال التالي")}</button>`;$("g3next").onclick=next}})};

/* Cooking: new numbers every round */
renderCookingGame=()=>{stopModeGames();stopShooter();const area=$("gamePlayArea");let done=0;
 const rows=[["🌾",L("Flour: cups","الدقيق: أكواب")],["🍬",L("Sugar: spoons","السكر: ملاعق")],["🥚",L("Eggs","البيض")]].map(([icon,name])=>{const a=rand(2,5),b=rand(2,5);return {icon,name,a,b,o:near(a*b,[a+b,a*b+a])}});
 $("gameQuestion").textContent="👩‍🍳 "+L("Pharaoh Cake","كعكة الفراعنة");$("gameMessage").textContent=L("Each cake needs some of each. How much for all the cakes?","كل كعكة تحتاج كمية من كل مكوّن. كم نحتاج لكل الكعكات؟");
 area.innerHTML=`<div class="cook-recipe">${rows.map((r,i)=>`<section class="cook-row"><b>${r.icon} ${r.name}</b><p>${L(`${r.a} cakes, ${r.b} for each`,`${D(r.a)} كعكات، لكل كعكة ${D(r.b)}`)}</p><div class="cook-options">${r.o.map(n=>`<button class="cook-choice" data-row="${i}" data-v="${n}">${D(n)}</button>`).join("")}</div></section>`).join("")}</div>`;
 area.querySelectorAll(".cook-choice").forEach(btn=>btn.onclick=()=>{const i=+btn.dataset.row,r=rows[i];if(state.finished||r.done)return;
  if(+btn.dataset.v===r.a*r.b){r.done=true;btn.classList.add("chosen");done++;state.qIndex=done;tone(true);registerAnswer(true);if(done===3)setTimeout(()=>finishMission(true),900)}
  else{btn.disabled=true;tone(false);registerAnswer(false);$("gameMessage").textContent=L(`Add ${r.b}, ${r.a} times.`,`اجمع ${D(r.b)} عدد ${D(r.a)} مرات.`)}})};

/* No countdown for thinking games; correct minutes:seconds elsewhere */
const clock=()=>D(Math.floor(state.time/60)+":"+String(state.time%60).padStart(2,"0"));
startTimer=()=>{stopTimer();if(["normalPuzzle","cookingGame","numberTrader"].includes(state.mission)){$("gameTimer").textContent="🌿";return}
 $("gameTimer").textContent=clock();state.timer=setInterval(()=>{state.time--;$("gameTimer").textContent=clock();if(state.time<=0){stopTimer();finishMission(false)}},1000)};

/* Daily quest, streak, ranks and reward shop */
let seen=0;const start0=startMission;startMission=m=>{seen=0;start0(m)};
const today=()=>new Date().toLocaleDateString("en-CA");
function daily(){const d=state.daily||(state.daily={day:"",n:0,streak:0,won:""});if(d.day!==today()){const y=new Date();y.setDate(y.getDate()-1);if(d.won!==y.toLocaleDateString("en-CA"))d.streak=0;d.day=today();d.n=0}return d}
const persist0=persist;persist=()=>{const d=daily();if(state.correct>seen){d.n+=state.correct-seen;if(d.n>=10&&d.won!==today()){d.won=today();d.streak++;state.coins+=30;notify(L("Daily quest done! +30 coins","أنجزت مهمة اليوم! +٣٠ عملة"))}}seen=state.correct;persist0()};
const PETS=[["🐪",50],["🐈",100],["🦅",175],["🐊",250],["👑",400]];
const box=document.createElement("div");box.className="panel g3box";$("inventoryScreen").prepend(box);
function paint(){const d=daily(),own=state.pets||(state.pets=[]);
 const rank=[L("Scribe","الكاتب"),L("Builder","البنّاء"),L("Explorer","المستكشف"),L("Pharaoh","الفرعون")][Math.min(3,Math.floor(state.xp/300))];
 box.innerHTML=`<div class="g3row"><b>🏺 ${L("Rank","رتبتك")}: ${rank}</b><b>🔥 ${L("Day streak","أيام متتالية")}: ${D(d.streak)}</b><button id="g3mute">${muted?"🔇":"🔊"}</button></div><p>${L("Today’s quest: 10 correct answers","مهمة اليوم: ١٠ إجابات صحيحة")} (${D(Math.min(10,d.n))}/${D(10)})</p><progress max="10" value="${d.n}"></progress><p>${L("Spend your coins on a companion","اشترِ رفيقًا بعملاتك")}</p><div class="g3row">${PETS.map(([p,c])=>`<button data-pet="${p}" ${own.includes(p)||state.coins>=c?"":"disabled"}>${p} ${own.includes(p)?(state.pet===p?"✅":""):D(c)+" 🪙"}</button>`).join("")}</div>`;
 $("g3mute").onclick=()=>{state.soundEnabled=state.soundEnabled===false;muted=!state.soundEnabled;window.MathExplorersSound?.setEnabled(state.soundEnabled);persist();paint()};
 box.querySelectorAll("[data-pet]").forEach(b=>b.onclick=()=>{const [p,c]=PETS.find(x=>x[0]===b.dataset.pet);if(!own.includes(p)){state.coins-=c;own.push(p)}state.pet=p;persist()})}
const hud0=hud;hud=()=>{hud0();paint()};
hud();
})();
