(() => {
 'use strict';
 const BANK={
  arabic:{
   words:[
    {w:'مدرسة',emoji:'🏫',hintAr:'مكان نتعلم فيه',hintEn:'A place where students learn.'},
    {w:'نخلة',emoji:'🌴',hintAr:'شجرة تعطينا البلح',hintEn:'A tree that grows dates.'},
    {w:'مكتبة',emoji:'📚',hintAr:'مكان مليء بالكتب',hintEn:'A place full of books.'},
    {w:'فراشة',emoji:'🦋',hintAr:'حشرة جميلة ملوّنة',hintEn:'A colourful insect with wings.'},
    {w:'قمر',emoji:'🌙',hintAr:'نراه مضيئاً في الليل',hintEn:'It shines in the night sky.'}
   ],
   pairs:[
    {w:'شجاع',ar:'قويّ القلب',en:'Brave and not afraid',emoji:'🦁'},
    {w:'سريع',ar:'خاطف الحركة',en:'Able to move fast',emoji:'🐎'},
    {w:'بهجة',ar:'فرح وسرور',en:'A feeling of happiness',emoji:'🌞'},
    {w:'رفيق',ar:'صاحب وصديق',en:'A friend who stays with you',emoji:'🤝'},
    {w:'لامع',ar:'مضيء وبراق',en:'Shining with light',emoji:'✨'}
   ],
   sentences:[['الولد','يقرأ','القصة'],['تشرق','الشمس','صباحاً'],['تحب','ليلى','اللغةَ','العربية'],['تسبح','الأسماك','في','النيل'],['تزرع','مريم','زهرة','جميلة']],
   alphabet:'ابتثجحخدذرزسشصضطظعغفقكلمنهويءئةى'
  },
  english:{
   words:[
    {w:'school',emoji:'🏫',hintEn:'A place where students learn.',hintAr:'مكان يتعلم فيه الطلاب.'},
    {w:'palm',emoji:'🌴',hintEn:'A tall tree that grows dates.',hintAr:'شجرة طويلة تنمو عليها التمور.'},
    {w:'library',emoji:'📚',hintEn:'A quiet place full of books.',hintAr:'مكان هادئ مليء بالكتب.'},
    {w:'butterfly',emoji:'🦋',hintEn:'A colourful insect with wings.',hintAr:'حشرة ملوّنة لها أجنحة.'},
    {w:'moon',emoji:'🌙',hintEn:'It shines in the night sky.',hintAr:'يضيء في السماء ليلاً.'}
   ],
   pairs:[
    {w:'brave',ar:'شجاع',en:'Ready to face something scary',emoji:'🦁'},
    {w:'swift',ar:'سريع',en:'Moving very quickly',emoji:'🐎'},
    {w:'joyful',ar:'مبتهج',en:'Feeling great happiness',emoji:'🌞'},
    {w:'buddy',ar:'صديق',en:'A good friend',emoji:'🤝'},
    {w:'bright',ar:'لامع',en:'Full of light',emoji:'✨'}
   ],
   sentences:[['The','boy','reads','a','story.'],['The','sun','shines','in','the','morning.'],['Laila','loves','her','new','book.'],['Fish','swim','in','the','Nile.'],['Mariam','plants','a','pretty','flower.']],
   alphabet:'abcdefghijklmnopqrstuvwxyz'
  }
 };
 const COPY={
  en:{badge:'🇪🇬 LANGUAGE ADVENTURE',arTitle:'Arabic Language Adventure',enTitle:'English Language Adventure',arName:'Word Kingdom',enName:'Word Explorer Island',tagline:'Play, discover new words, and collect stars!',arTagline:'Build Arabic words, solve clues, and collect stars!',choose:'Choose a game and begin your adventure ✨',foot:'💡 Every try helps you learn. New words are treasures!',back:'↩ Games',challenge:'CHALLENGE',of:'of',games:[['hangman','🪢','Sand Word Rescue','Guess letters before the word is buried.'],['scrabble','🔠','Word Builder','Put the letters in the right order.'],['pairs','🧩','Meaning Match','Find the meaning that belongs to each word.'],['sentence','📜','Sentence Shuffle','Put the words in order to build a sentence.'],['voice','🎙️','Reading Adventure','Read aloud and meet your word coach.'],['highlight','🔴','Red Word Reader','Listen as each word turns red while it is read.']],hint:'CLUE',timer:'SAVE THE WORD',seconds:'seconds',lives:'tries left',won:'You saved the word! ✨',lost:'The sand covered the word:',timeUp:'Time ran out! The word was:',next:'Next word →',letterPrompt:'Choose a letter to uncover the word.',scrabbleTitle:'Word Builder',scrabbleHelp:'Tap the letters in order to build the word for this clue:',correctWord:'Brilliant! You built the word! ⭐',tryReorder:'Not quite. Tap a letter below to remove it, then try again.',chooseLetters:'Choose the letters in order.',clear:'Start over',pairsTitle:'Meaning Match',pairsHelp:'Choose the meaning that matches this word.',matchCorrect:'Great match! You found the meaning! ✨',matchReveal:'The matching meaning is:',sentenceTitle:'Sentence Shuffle',sentenceHelp:'Tap the words in order to build a sentence.',sentenceTray:'Your sentence will appear here',sentenceCorrect:'Wonderful sentence! 👏',sentenceRetry:'Try another word order.',rearrange:'Reset words',finishTitle:'Word Champion!',finishText:'You explored a whole set of language games and earned a star.',again:'Play again ✨',sandTitle:'Time to save the word',clockLabel:'Sand left',
   arWords:[['مدرسة','A place where students learn.'],['نخلة','A tree that grows dates.'],['مكتبة','A place full of books.'],['فراشة','A colourful insect with wings.'],['قمر','It shines in the night sky.']],
   arPairs:[['شجاع','Brave and not afraid'],['سريع','Able to move fast'],['بهجة','A feeling of happiness'],['رفيق','A friend who stays with you'],['لامع','Shining with light']],
   arSentences:[['يقرأ','الولد','القصة'],['صباحاً','تشرق','الشمس'],['اللغةَ','ليلى','تحب','العربية'],['في','النيل','تسبح','الأسماك'],['زهرة','جميلة','مريم','تزرع']]
  },
  ar:{badge:'🇪🇬 مغامرة اللغة',arTitle:'مغامرة اللغة العربية',enTitle:'مغامرة اللغة الإنجليزية',arName:'مملكة الكلمات',enName:'جزيرة الكلمات الإنجليزية',tagline:'العب واكتشف كلمات جديدة واجمع النجوم!',arTagline:'خمّن الحروف وأنقذ كلمات اللغة العربية!',choose:'اختر لعبة وابدأ مغامرتك ✨',foot:'💡 كل محاولة تعلّمك شيئاً جديداً. الكلمات كنوز!',back:'↩ الألعاب',challenge:'التحدي',of:'من',games:[['hangman','🪢','منقذ الكلمات','أنقذ الكلمة قبل أن تغطيها الرمال.'],['scrabble','🔠','بنّاء الكلمات','رتّب الحروف لتبني الكلمة.'],['pairs','🧩','كنز المعاني','طابق كل كلمة مع معناها.'],['sentence','📜','جملة مبعثرة','رتّب الكلمات لتبني جملة.'],['voice','🎙️','مغامرة القارئ','اقرأ بصوتك والتقِ بمرشد الكلمات.'],['highlight','🔴','القارئ الأحمر','استمع إلى النص وتابع كل كلمة وهي تتحول إلى اللون الأحمر.']],hint:'التلميح',timer:'أنقذ الكلمة',seconds:'ثانية',lives:'محاولات متبقية',won:'أحسنت! أنقذت الكلمة! ✨',lost:'غطّت الرمال الكلمة:',timeUp:'انتهى الوقت! كانت الكلمة:',next:'الكلمة التالية ←',letterPrompt:'اختر حرفاً لكشف الكلمة.',scrabbleTitle:'بنّاء الكلمات',scrabbleHelp:'اضغط الحروف بالترتيب لتبني كلمة هذا التلميح:',correctWord:'رائع! بنيت الكلمة! ⭐',tryReorder:'ليس تماماً. اضغط حرفاً لإزالته ثم حاول مجدداً.',chooseLetters:'اختر الحروف بالترتيب.',clear:'ابدأ من جديد',pairsTitle:'كنز المعاني',pairsHelp:'اختر المعنى الذي يناسب هذه الكلمة.',matchCorrect:'أحسنت! وجدت المعنى! ✨',matchReveal:'المعنى المطابق هو:',sentenceTitle:'جملة مبعثرة',sentenceHelp:'اضغط الكلمات بالترتيب لتبني جملة.',sentenceTray:'ستظهر جملتك هنا',sentenceCorrect:'جملة رائعة! 👏',sentenceRetry:'جرّب ترتيباً آخر للكلمات.',rearrange:'أعد ترتيب الكلمات',finishTitle:'بطل الكلمات!',finishText:'أكملت مجموعة ألعاب اللغة وحصلت على نجمة.',again:'العب مرة أخرى ✨',sandTitle:'حان وقت إنقاذ الكلمة',clockLabel:'الرمل المتبقي',
   arWords:[['مدرسة','مكان نتعلم فيه'],['نخلة','شجرة تعطينا البلح'],['مكتبة','مكان مليء بالكتب'],['فراشة','حشرة جميلة ملوّنة'],['قمر','نراه مضيئاً في الليل']],
   arPairs:[['شجاع','قويّ القلب'],['سريع','خاطف الحركة'],['بهجة','فرح وسرور'],['رفيق','صاحب وصديق'],['لامع','مضيء وبراق']],
   arSentences:[['الولد','يقرأ','القصة'],['تشرق','الشمس','صباحاً'],['تحب','ليلى','اللغةَ','العربية'],['تسبح','الأسماك','في','النيل'],['تزرع','مريم','زهرة','جميلة']]
  }
 };
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const shuffle=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
 window.renderLanguageArcade=(box,language,services)=>{
  const arTarget=language==='arabic',state=services.state,ui=state.lang==='ar'?'ar':'en',c=COPY[ui],grade=Math.max(1,Math.min(3,Number(state.grade)||3)),base=BANK[language],bank=grade===3?base:grade===1?{...base,words:language==='arabic'?[{w:'أسرتي',emoji:'👨‍👩‍👧',hintAr:'أمي وأبي وإخوتي',hintEn:'My mother, father and siblings.'},{w:'قطة',emoji:'🐈',hintAr:'حيوان أليف يقول مواء',hintEn:'A pet animal that says meow.'},{w:'مدرستي',emoji:'🏫',hintAr:'مكان أتعلم وألعب فيه',hintEn:'The place where I learn and play.'},{w:'عيني',emoji:'👁️',hintAr:'أرى بها الأشياء',hintEn:'I see things with it.'},{w:'بقرة',emoji:'🐄',hintAr:'حيوان يعيش في المزرعة',hintEn:'An animal that lives on a farm.'}]:[{w:'bag',emoji:'🎒',hintEn:'I carry my books in it.',hintAr:'أحمل كتبي فيه.'},{w:'sun',emoji:'☀️',hintEn:'It shines in the sky.',hintAr:'يضيء في السماء.'},{w:'cat',emoji:'🐈',hintEn:'An animal that says meow.',hintAr:'حيوان يقول مواء.'},{w:'eye',emoji:'👁️',hintEn:'I see with it.',hintAr:'أرى بها الأشياء.'},{w:'cow',emoji:'🐄',hintEn:'A farm animal that gives milk.',hintAr:'حيوان مزرعة يعطينا اللبن.'}],pairs:language==='arabic'?[{w:'أم',ar:'والدة',en:'Mother',emoji:'👩'},{w:'قطة',ar:'حيوان أليف',en:'A pet animal',emoji:'🐈'},{w:'باب',ar:'مدخل الغرفة',en:'A room entrance',emoji:'🚪'},{w:'يد',ar:'نكتب بها',en:'We write with it',emoji:'✋'},{w:'مدرسة',ar:'مكان التعلم',en:'A place to learn',emoji:'🏫'}]:[{w:'bag',ar:'حقيبة',en:'A school bag',emoji:'🎒'},{w:'red',ar:'أحمر',en:'The colour of a tomato',emoji:'🍅'},{w:'cat',ar:'قطة',en:'A pet animal',emoji:'🐈'},{w:'sun',ar:'شمس',en:'It shines in the sky',emoji:'☀️'},{w:'book',ar:'كتاب',en:'We read it',emoji:'📘'}],sentences:language==='arabic'?[['أحب','أسرتي'],['هذه','قطة'],['أنا','أقرأ'],['هذا','باب'],['ألعب','في','مدرستي']]:[['I','see','a','cat.'],['My','bag','is','red.'],['The','sun','is','hot.'],['I','love','my','family.'],['This','is','my','school.']]}:grade===2?{...base,words:language==='arabic'?[{w:'تعاون',emoji:'🤝',hintAr:'نعمل معاً ونساعد بعضنا',hintEn:'We work together and help one another.'},{w:'نظافة',emoji:'🧼',hintAr:'غسل اليدين يحافظ عليها',hintEn:'Washing hands is part of it.'},{w:'رياضة',emoji:'⚽',hintAr:'نشاط بدني ممتع',hintEn:'An enjoyable physical activity.'},{w:'صديقي',emoji:'🧒',hintAr:'زميل أحبه وألعب معه',hintEn:'A classmate I like and play with.'},{w:'صحة',emoji:'💚',hintAr:'نهتم بها بالطعام والحركة',hintEn:'We care for it with food and activity.'}]:[{w:'home',emoji:'🏠',hintEn:'A place where a family lives.',hintAr:'مكان تعيش فيه الأسرة.'},{w:'chair',emoji:'🪑',hintEn:'We sit on it.',hintAr:'نجلس عليها.'},{w:'family',emoji:'👨‍👩‍👧',hintEn:'Parents and children together.',hintAr:'الوالدان والأبناء معاً.'},{w:'green',emoji:'🟢',hintEn:'The colour of grass.',hintAr:'لون العشب.'},{w:'read',emoji:'📖',hintEn:'We do this with a book.',hintAr:'نفعل ذلك بالكتاب.'}],pairs:language==='arabic'?[{w:'تعاون',ar:'مساعدة بعضنا',en:'Helping one another',emoji:'🤝'},{w:'نظافة',ar:'حماية الجسم من الأوساخ',en:'Keeping the body clean',emoji:'🧼'},{w:'رياضة',ar:'حركة تقوي الجسم',en:'Movement that helps the body',emoji:'⚽'},{w:'صحة',ar:'عافية الجسم',en:'A healthy body',emoji:'💚'},{w:'صديقي',ar:'رفيقي في اللعب والتعلم',en:'My friend at school',emoji:'🧒'}]:[{w:'home',ar:'منزل',en:'A place where a family lives',emoji:'🏠'},{w:'chair',ar:'كرسي',en:'We sit on it',emoji:'🪑'},{w:'family',ar:'أسرة',en:'Parents and children',emoji:'👨‍👩‍👧'},{w:'green',ar:'أخضر',en:'The colour of grass',emoji:'🟢'},{w:'read',ar:'يقرأ',en:'What you do with a book',emoji:'📖'}],sentences:language==='arabic'?[['أساعد','صديقي'],['أغسل','يدي'],['أحب','الرياضة'],['نحافظ','على','النظافة'],['ألعب','مع','أسرتي']]:[['I','help','at','home.'],['I','wash','my','hands.'],['We','play','a','game.'],['This','is','my','room.'],['I','read','a','book.']]}:base,words=bank.words,stages=5;
  let mode='',round=0,clockInterval=null;
  const record=correct=>{state.subject=language;state.mission='language_'+language+'_'+mode;services.attempt?.(!!correct)};
  const stopClock=()=>{if(clockInterval){clearInterval(clockInterval);clockInterval=null}};
  const shell=()=>{
   stopClock();
   const cards=c.games.map((g,i)=>'<button class="ar-game-card" data-language-game="'+g[0]+'" style="--ar-card-art:url(assets/arabic-'+(g[0]==='voice'?'sentence':g[0])+'.webp)"><span>'+g[1]+'</span><b>'+g[2]+'</b><small>'+g[3]+'</small><i class="language-card-play">▶</i></button>').join('');
   box.innerHTML='<div class="ar-arcade language-arcade" lang="'+ui+'" dir="'+(ui==='ar'?'rtl':'ltr')+'" data-target-language="'+language+'"><header class="ar-hero language-hero"><span>'+c.badge+' · '+(arTarget?c.arTitle:c.enTitle)+'</span><h2>'+ (arTarget?c.arName:c.enName)+'</h2><p>'+(arTarget?c.arTagline:c.tagline)+'</p><div class="ar-spark">'+(arTarget?'أ ب ت ث':'A B C D')+'</div></header><div class="ar-game-select">'+cards+'</div><section class="ar-play" id="languagePlay"><div class="ar-empty">✨ '+c.choose+'</div></section><div class="ar-arcade-foot">'+c.foot+'</div></div>';
   box.querySelectorAll('[data-language-game]').forEach(b=>b.onclick=()=>{mode=b.dataset.languageGame;state.subject=language;state.mission='language_'+language+'_'+mode;round=0;box.querySelectorAll('.ar-game-card').forEach(x=>x.classList.toggle('selected',x===b));draw()});
  };
  const playArea=()=>box.querySelector('#languagePlay');
  const header=(title,sub,artMode=mode)=>'<div class="ar-play-head"><button class="ar-back" id="languageBack">'+c.back+'</button><div><small>'+c.challenge+' '+services.digits(round+1)+' '+c.of+' '+services.digits(stages)+'</small><h3>'+title+'</h3><p>'+sub+'</p></div><span class="ar-stars">⭐ '+services.digits(round)+'</span></div><div class="ar-challenge-art language-challenge"><img src="assets/arabic-'+(artMode==='voice'||artMode==='highlight'?'sentence':artMode)+'.webp" alt="'+esc(arTarget?'رسوم مغامرة اللغة العربية':'English word adventure art')+'"><span>'+({hangman:'🏜️',scrabble:'🔠',pairs:'🧩',sentence:'📜',voice:'🎙️',highlight:'🔴'}[artMode]||'✨')+'</span><b>'+(arTarget?'مغامرة الكلمات':'WORD ADVENTURE')+'</b></div>';
  const bindBack=()=>playArea().querySelector('#languageBack')?.addEventListener('click',()=>{stopClock();mode='';shell()});
  const next=()=>{stopClock();round++;if(round>=stages){finish();return}draw()};
  const finish=()=>{stopClock();state.xp=(state.xp||0)+25;state.coins=(state.coins||0)+10;state.stars=(state.stars||0)+1;services.persist();const area=playArea();area.innerHTML='<div class="ar-win language-win"><span>🏆</span><h3>'+c.finishTitle+'</h3><p>'+c.finishText+'</p><div class="language-reward"><b>⭐ +1</b><b>🪙 +10</b><b>⚡ +25 XP</b></div><button class="btn green" id="languageAgain">'+c.again+'</button></div>';area.querySelector('#languageAgain').onclick=()=>{mode='';round=0;shell()}};
  const draw=()=>{
   const area=playArea();
   if(!area)return;
   area.dataset.arMode=mode;area.dataset.targetLanguage=language;area.style.setProperty('--ar-scene','url(assets/arabic-'+(mode==='voice'||mode==='highlight'?'sentence':mode)+'.webp)');
   if(mode==='hangman')drawHangman(area);else if(mode==='scrabble')drawScrabble(area);else if(mode==='pairs')drawPairs(area);else if(mode==='sentence')drawSentence(area);else if(mode==='voice')services.renderReadingCoach(area,language,()=>{mode='';shell()});else if(mode==='highlight')drawHighlight(area);
  };

  const drawHighlight=area=>{
   stopClock();
   const samples=language==='english'?[
    'The little bird sings in the green tree.',
    'Sami reads a story every morning.',
    'The bright sun shines over the Nile.',
    'Laila plants a beautiful flower.',
    'We learn new words every day.'
   ]:[
    'تغرد العصفورة الصغيرة فوق الشجرة الخضراء.',
    'يقرأ سامي قصة جميلة كل صباح.',
    'تشرق الشمس المشرقة فوق نهر النيل.',
    'تزرع ليلى زهرة جميلة في الحديقة.',
    'نتعلم كلمات جديدة كل يوم.'
   ];
   const sentence=samples[round],parts=[];let offset=0;
   const tokens=sentence.match(/[^\s]+/gu)||[];
   tokens.forEach((word,i)=>{const at=sentence.indexOf(word,offset);parts.push({word,start:at,end:at+word.length});offset=at+word.length});
   let utterance=null,playing=false,finished=false,fallback=null,sawBoundary=false;
   const stop=()=>{if(window.speechSynthesis)window.speechSynthesis.cancel();playing=false;if(fallback){clearInterval(fallback);fallback=null}};
   const paintWord=index=>{area.querySelectorAll('[data-read-word]').forEach((el,i)=>{el.classList.toggle('is-speaking',i===index);el.classList.toggle('was-read',i<index)})};
   const start=()=>{
    stop();finished=false;sawBoundary=false;paintWord(-1);
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){area.querySelector('#readStatus').textContent=ui==='ar'?'ميزة القراءة الصوتية غير متاحة في هذا المتصفح.':'Read-aloud is not available in this browser.';return}
    utterance=new SpeechSynthesisUtterance(sentence);utterance.lang=language==='english'?'en-US':'ar-EG';utterance.rate=.82;
    const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase().startsWith(language==='english'?'en':'ar'));if(voice)utterance.voice=voice;
    utterance.onstart=()=>{playing=true;area.querySelector('#readStatus').textContent=ui==='ar'?'استمع وتابع الكلمات الحمراء':'Listen and follow the red words'};
    utterance.onboundary=e=>{sawBoundary=true;if(e.name&&e.name!=='word')return;let i=parts.findIndex(p=>e.charIndex>=p.start&&e.charIndex<p.end);if(i<0)i=parts.findIndex(p=>p.start>=e.charIndex);if(i>=0)paintWord(i)};
    utterance.onend=()=>{playing=false;finished=true;paintWord(parts.length);area.querySelector('#readStatus').textContent=ui==='ar'?'أحسنت! انتهت القراءة.':'Great! Reading complete.'};
    utterance.onerror=()=>{playing=false;area.querySelector('#readStatus').textContent=ui==='ar'?'تعذرت القراءة الصوتية. حاول مرة أخرى.':'Audio could not start. Please try again.'};
    window.speechSynthesis.speak(utterance);
    let fallbackIndex=0;fallback=setInterval(()=>{if(!playing||finished){clearInterval(fallback);fallback=null;return}if(!sawBoundary){const i=Math.min(parts.length-1,fallbackIndex++);paintWord(i)}},Math.max(350,Math.round(sentence.length*45/parts.length)));
   };
   area.innerHTML=header(ui==='ar'?'القارئ الأحمر':'Red Word Reader',ui==='ar'?'استمع إلى الجملة وتابع كل كلمة وهي تتحول إلى الأحمر.':'Listen to the sentence and watch every word turn red.','highlight')+
    '<div class="red-reader-card" dir="'+(language==='arabic'?'rtl':'ltr')+'"><div class="red-reader-text">'+parts.map((p,i)=>'<span data-read-word="'+i+'">'+esc(p.word)+'</span>').join(' ')+'</div><p class="red-reader-status" id="readStatus">'+(ui==='ar'?'اضغط استمع لبدء القراءة.':'Press Read aloud to begin.')+'</p><div class="red-reader-actions"><button class="btn green" id="readStart">🔊 '+(ui==='ar'?'استمع':'Read aloud')+'</button><button class="btn blue" id="readStop">■ '+(ui==='ar'?'إيقاف':'Stop')+'</button><button class="btn" id="readNext">'+(ui==='ar'?'الجملة التالية ←':'Next sentence →')+'</button></div></div>';
   bindBack();
   area.querySelector('#readStart').onclick=start;
   area.querySelector('#readStop').onclick=()=>{stop();area.querySelector('#readStatus').textContent=ui==='ar'?'تم إيقاف القراءة.':'Reading stopped.'};
   area.querySelector('#readNext').onclick=()=>{stop();next()};
   const back=area.querySelector('#languageBack');if(back)back.onclick=()=>{stop();mode='';shell()};
  if(!document.getElementById('red-word-reader-styles')){
   const style=document.createElement('style');style.id='red-word-reader-styles';style.textContent='.red-reader-card{margin:14px auto;padding:clamp(18px,4vw,34px);max-width:850px;border:3px solid #fff;border-radius:24px;background:linear-gradient(145deg,#fffefa,#fff0d2);box-shadow:0 8px 0 #d9c298;text-align:center}.red-reader-text{display:flex;flex-wrap:wrap;justify-content:center;gap:.18em .32em;min-height:100px;align-items:center;color:#174263;font-size:clamp(25px,4vw,42px);font-weight:1000;line-height:1.8}.red-reader-text span{padding:0 .08em;border-radius:8px;transition:color .12s,background .12s}.red-reader-text span.is-speaking{color:#fff;background:#df2638;box-shadow:0 3px 0 #9f1525;transform:scale(1.06)}.red-reader-text span.was-read{color:#df2638}.red-reader-status{min-height:25px;color:#62798a;font-weight:900}.red-reader-actions{display:flex;justify-content:center;gap:10px;flex-wrap:wrap}.red-reader-actions .btn{min-width:125px}@media(max-width:600px){.red-reader-card{padding:16px}.red-reader-text{font-size:25px;min-height:85px}}';document.head.appendChild(style);
  }
  start();
  area.querySelector('#readStart').focus({preventScroll:true});
  area.querySelector('#readStart').onclick=start;
  area.querySelector('#readStop').onclick=()=>{stop();area.querySelector('#readStatus').textContent=ui==='ar'?'تم إيقاف القراءة.':'Reading stopped.'};
  area.querySelector('#readNext').onclick=()=>{stop();next()};
  area.querySelector('#languageBack').onclick=()=>{stop();mode='';shell()};
  area._stopRedReader=stop;
  };

  const drawHangman=area=>{
   stopClock();const item=words[round],letters=Array.from(item.w),hint=ui==='ar'?item.hintAr:item.hintEn,alphabet=Array.from(bank.alphabet);let guessed=new Set(),wrong=0,remaining=45,done=false,timedOut=false;const maxWrong=6;
   const updateClock=()=>{const svg=area.querySelector('.sand-watch-svg');if(!svg)return;svg.style.setProperty('--sand-left',String(remaining/45));svg.style.setProperty('--sand-used',String(1-remaining/45));const readout=area.querySelector('[data-sand-seconds]');if(readout)readout.textContent=services.digits(remaining);const status=area.querySelector('[data-sand-status]');if(status)status.textContent=remaining<=10?'⚠':`⏳ ${c.timer}`};
   const closeRound=()=>{done=true;stopClock()};
   const paint=()=>{
    const won=letters.every(x=>guessed.has(x)),buried=timedOut||wrong>=maxWrong;
    if(won){closeRound();record(true)}if(buried){closeRound();if(timedOut)record(false)}
    area.innerHTML=header(c.games[0][2],c.hint+': '+hint)+'<div class="rescue-topline"><div class="rescue-quest"><span>'+item.emoji+'</span><div><b>'+c.sandTitle+'</b><small>'+c.letterPrompt+'</small></div></div><div class="sand-watch-card" role="group" aria-label="'+c.clockLabel+'"><svg class="sand-watch-svg" viewBox="0 0 80 112" aria-hidden="true" style="--sand-left:'+remaining/45+';--sand-used:'+(1-remaining/45)+'"><path class="sand-top-glass" d="M18 6 H62 L46 51 H34 Z"/><path class="sand-bottom-glass" d="M34 61 H46 L62 106 H18 Z"/><path class="sand-watch-top" d="M19 8 H61 L45 50 H35 Z"/><path class="sand-watch-bottom" d="M35 62 H45 L60 104 H20 Z"/><path class="sand-glass-outline" d="M14 5 H66 L47 53 L66 108 H14 L33 53 Z"/><path class="sand-glass-cap" d="M10 5 H70 M10 108 H70"/></svg><div class="sand-watch-readout"><b data-sand-seconds>'+services.digits(remaining)+'</b><small>'+c.seconds+'</small></div></div></div><div class="rescue-scene '+(buried?'buried':'')+'" aria-label="'+esc(c.sandTitle)+'"><div class="rescue-sky"><span>☀️</span><i>✦</i><b>✦</b></div><div class="rescue-dune dune-back"></div><div class="rescue-word-token">'+(buried?item.emoji:'❔')+'</div><div class="rescue-dune dune-front"></div><div class="rescue-palms">🌴　🌵　🌴</div><small data-sand-status>⏳ '+c.timer+'</small></div><div class="ar-word-slots language-word-slots" dir="'+(arTarget?'rtl':'ltr')+'" aria-label="'+c.letterPrompt+'">'+letters.map(x=>'<i class="'+(guessed.has(x)?'revealed':'')+'">'+(guessed.has(x)?esc(x):(arTarget?'ـ':'_'))+'</i>').join('')+'</div><div class="rescue-lower"><p class="ar-attempts">'+c.lives+': <b>'+services.digits(maxWrong-wrong)+'</b> '+Array.from({length:maxWrong},(_,i)=>'<span class="rescue-heart '+(i<wrong?'lost':'')+'">'+(i<wrong?'🖤':'❤️')+'</span>').join('')+'</p><span class="rescue-progress">'+services.digits(Math.floor(letters.filter(x=>guessed.has(x)).length/letters.length*100))+'%</span></div><div class="ar-keyboard language-keyboard" dir="'+(arTarget?'rtl':'ltr')+'">'+alphabet.map(x=>{const used=guessed.has(x),hit=used&&letters.includes(x);return '<button class="'+(hit?'letter-hit':used?'letter-miss':'')+'" '+(used||done?'disabled':'')+' data-letter="'+esc(x)+'">'+esc(x)+'</button>'}).join('')+'</div><p class="ar-round-feedback rescue-feedback">'+(won?c.won:buried?(timedOut?c.timeUp:c.lost)+' <b>'+esc(item.w)+'</b>':'')+'</p>'+(won||buried?'<button class="btn green rescue-next" id="languageNext">'+c.next+'</button>':'');
    const svg=area.querySelector('.sand-watch-svg');if(svg){svg.style.setProperty('--sand-left',String(remaining/45));svg.style.setProperty('--sand-used',String(1-remaining/45))}
    area.querySelector('#languageBack').onclick=()=>{closeRound();mode='';shell()};
    area.querySelectorAll('[data-letter]').forEach(button=>button.onclick=()=>{if(done)return;const letter=button.dataset.letter;guessed.add(letter);if(!letters.includes(letter)){wrong++;record(false)}const solved=letters.every(x=>guessed.has(x));if(solved||wrong>=maxWrong)closeRound();paint()});
    area.querySelector('#languageNext')?.addEventListener('click',next);
   };
   paint();clockInterval=setInterval(()=>{if(done){stopClock();return}remaining=Math.max(0,remaining-1);updateClock();if(remaining<=0){timedOut=true;closeRound();paint()}},1000);
  };
  const drawScrabble=area=>{
   const item=words[round],hint=ui==='ar'?item.hintAr:item.hintEn;let tiles=shuffle(Array.from(item.w));if(tiles.join('')===item.w&&tiles.length>1)tiles=tiles.slice(1).concat(tiles[0]);let picked=[];
   const answer=()=>picked.map(x=>x.letter).join('');
   const paint=()=>{const solved=answer()===item.w;if(picked.length===tiles.length)record(solved);area.innerHTML=header(c.scrabbleTitle,c.scrabbleHelp+' <b>'+esc(hint)+'</b>')+'<div class="word-builder-clue"><span>'+item.emoji+'</span><b>'+esc(hint)+'</b></div><div class="ar-scrabble-board ar-word-builder-board" dir="'+(arTarget?'rtl':'ltr')+'">'+Array.from({length:tiles.length},(_,i)=>'<button class="ar-slot '+(picked[i]?'filled':'')+'" data-slot="'+i+'">'+(picked[i]?esc(picked[i].letter):'·')+'</button>').join('')+'</div><div class="ar-letter-tiles language-letter-tiles" dir="'+(arTarget?'rtl':'ltr')+'">'+tiles.map((x,i)=>'<button data-tile="'+i+'" '+(picked.some(y=>y.index===i)?'disabled':'')+'>'+esc(x)+'</button>').join('')+'</div><p class="ar-round-feedback '+(solved?'success':'')+'">'+(picked.length===tiles.length?(solved?c.correctWord:c.tryReorder):c.chooseLetters)+'</p><div class="ar-game-actions"><button class="btn blue" id="languageClear">'+c.clear+'</button>'+(solved?'<button class="btn green" id="languageNext">'+c.next+'</button>':'')+'</div>';bindBack();area.querySelectorAll('[data-tile]').forEach(b=>b.onclick=()=>{if(picked.length<tiles.length){picked.push({letter:tiles[+b.dataset.tile],index:+b.dataset.tile});paint()}});area.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{const i=+b.dataset.slot;if(picked[i]){picked.splice(i,1);paint()}});area.querySelector('#languageClear').onclick=()=>{picked=[];paint()};area.querySelector('#languageNext')?.addEventListener('click',next)};
   paint();
  };
  const drawPairs=area=>{
   const item=bank.pairs[round],meaning=ui==='ar'?item.ar:item.en,options=shuffle([item,...bank.pairs.filter((_,i)=>i!==round).slice(0,3)]);let chosen=false;
   area.innerHTML=header(c.pairsTitle,c.pairsHelp)+'<div class="meaning-match-card"><span>'+item.emoji+'</span><b dir="'+(arTarget?'rtl':'ltr')+'">'+esc(item.w)+'</b></div><div class="ar-pair-grid meaning-match-grid">'+options.map(x=>'<button data-meaning="'+esc(ui==='ar'?x.ar:x.en)+'">'+esc(ui==='ar'?x.ar:x.en)+'</button>').join('')+'</div><p class="ar-round-feedback" id="languagePairFeedback" aria-live="polite"></p><button class="btn green" id="languageNext" hidden>'+c.next+'</button>';bindBack();area.querySelectorAll('[data-meaning]').forEach(b=>b.onclick=()=>{if(chosen)return;chosen=true;area.querySelectorAll('[data-meaning]').forEach(x=>{x.disabled=true;if(x.dataset.meaning===meaning)x.classList.add('correct')});const correct=b.dataset.meaning===meaning;record(correct);if(!correct)b.classList.add('incorrect');area.querySelector('#languagePairFeedback').textContent=(correct?c.matchCorrect:c.matchReveal+' '+meaning);area.querySelector('#languageNext').hidden=false});area.querySelector('#languageNext').onclick=next;
  };
  const drawSentence=area=>{
   const target=bank.sentences[round],tiles=shuffle(target.map((word,index)=>({word,index})));let picked=[];
   const formed=()=>picked.map(x=>x.word).join(' ');const paint=()=>{const solved=formed()===target.join(' ');if(picked.length===target.length)record(solved);area.innerHTML=header(c.sentenceTitle,c.sentenceHelp)+'<div class="sentence-builder-scene"><span>🗺️</span><div><b>'+c.sentenceTitle+'</b><small>'+c.sentenceHelp+'</small></div><i>✦ ✦ ✦</i></div><div class="ar-scrabble-board ar-sentence-board language-sentence-board" dir="'+(arTarget?'rtl':'ltr')+'">'+(picked.length?picked.map((x,i)=>'<button class="sentence-picked-word" data-picked="'+i+'">'+esc(x.word)+' <small>×</small></button>').join(''):'<span>'+c.sentenceTray+'</span>')+'</div><div class="ar-letter-tiles ar-word-tiles language-sentence-tiles" dir="'+(arTarget?'rtl':'ltr')+'">'+tiles.map(x=>'<button data-word="'+x.index+'" '+(picked.some(y=>y.index===x.index)?'disabled':'')+'>'+esc(x.word)+'</button>').join('')+'</div><p class="ar-round-feedback '+(solved?'success':'')+'">'+(picked.length===target.length?(solved?c.sentenceCorrect:c.sentenceRetry):'')+'</p><div class="ar-game-actions"><button class="btn blue" id="languageClear">'+c.rearrange+'</button>'+(solved?'<button class="btn green" id="languageNext">'+c.next+'</button>':'')+'</div>';bindBack();area.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{picked.push({word:tiles.find(x=>x.index===+b.dataset.word).word,index:+b.dataset.word});paint()});area.querySelectorAll('[data-picked]').forEach(b=>b.onclick=()=>{picked.splice(+b.dataset.picked,1);paint()});area.querySelector('#languageClear').onclick=()=>{picked=[];paint()};area.querySelector('#languageNext')?.addEventListener('click',next)};
   paint();
  };
  shell();return()=>stopClock();
 };
})();
