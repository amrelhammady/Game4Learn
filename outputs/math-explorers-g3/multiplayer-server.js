'use strict';
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');
const path = require('path');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: false }, maxHttpBufferSize: 1e5 });
const PORT = Number(process.env.PORT || 3000);
const rooms = new Map([['EGYPT', { code:'EGYPT', private:false, players:new Map(), challenge:null, scores:{} }]]);
const livePresence = new Map();
const MAX_PLAYERS = 24;
const EMOTES = new Set(['👋','❤️','😂','🎉','⭐','👏','😊']);
const MESSAGES = new Set(['Hello!','Let’s solve a quest!','Great job!','Follow me!','Thank you!','مرحباً!','هيا نحل مهمة!','أحسنت!','اتبعني!','شكراً!']);
app.disable('x-powered-by');
app.use((_req,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','DENY');next()});
app.get('/api/config',(_req,res)=>res.json({url:process.env.SUPABASE_URL||'',key:process.env.SUPABASE_ANON_KEY||''}));
app.set('trust proxy', 1);
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';
async function supaGet(path, token) {
  if (!supabaseUrl || !supabaseKey || !token) throw new Error('PRESENCE_NOT_CONFIGURED');
  const response = await fetch(supabaseUrl + path, { headers:{ apikey:supabaseKey, Authorization:'Bearer '+token }, signal:AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('PRESENCE_AUTH_FAILED');
  return response.json();
}
const AUTH_COOKIE = 'g4l_access';
function readAuthCookie(req) {
  const header = String(req.headers.cookie || '');
  const part = header.split(';').map(x => x.trim()).find(x => x.startsWith(AUTH_COOKIE + '='));
  if (!part) return '';
  try { return decodeURIComponent(part.slice(AUTH_COOKIE.length + 1)); } catch { return ''; }
}
function clearAuthCookie(res, req) {
  const secure = req && (req.secure || req.get('x-forwarded-proto') === 'https') ? '; Secure' : '';
  res.setHeader('Set-Cookie', AUTH_COOKIE + '=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' + secure);
}
app.post('/api/session', express.json({limit:'8kb'}), async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  const token = typeof req.body?.access_token === 'string' ? req.body.access_token : '';
  if (!token || token.length > 8192) return res.status(400).json({error:'A valid sign-in session is required.'});
  try {
    const user = await supaGet('/auth/v1/user', token);
    const rows = await supaGet('/rest/v1/profiles?select=role,grade&user_id=eq.' + encodeURIComponent(user.id), token);
    const profile = rows[0];
    if (!profile || !['student','parent','teacher','admin'].includes(profile.role)) return res.status(403).json({error:'This account has no permitted app role.'});
    const secure = req.secure || req.get('x-forwarded-proto') === 'https' ? '; Secure' : '';
    res.setHeader('Set-Cookie', AUTH_COOKIE + '=' + encodeURIComponent(token) + '; HttpOnly; SameSite=Lax; Path=/; Max-Age=3600' + secure);
    return res.json({ok:true,role:profile.role,grade:profile.grade || 3});
  } catch {
    clearAuthCookie(res, req);
    return res.status(401).json({error:'Sign-in could not be verified. Please sign in again.'});
  }
});
app.delete('/api/session', (_req,res) => {
  res.setHeader('Cache-Control','no-store');
  clearAuthCookie(res);
  res.status(204).end();
});
app.get('/login', (_req,res) => {
  res.setHeader('Cache-Control','no-store');
  res.sendFile(path.join(__dirname,'index.html'));
});
// Protect page documents on the server as well as the existing client-side UI gate.
app.use(async (req,res,next) => {
  const page = req.path === '/' || ['/index.html','/grade1.html','/grade2.html','/world.html'].includes(req.path);
  if (!page) return next();
  res.setHeader('Cache-Control','no-store');
  const token = readAuthCookie(req);
  if (!token) return res.redirect(302, '/login?next=' + encodeURIComponent(req.originalUrl));
  try {
    const user = await supaGet('/auth/v1/user', token);
    const rows = await supaGet('/rest/v1/profiles?select=role,grade&user_id=eq.' + encodeURIComponent(user.id), token);
    const profile = rows[0];
    if (!profile) throw new Error('PROFILE_REQUIRED');
    const destination = profile.role === 'student'
      ? (Number(profile.grade) === 1 ? '/grade1.html' : Number(profile.grade) === 2 ? '/grade2.html' : '/index.html')
      : '/index.html';
    if (req.path !== destination) return res.redirect(302, destination);
    req.authUser = user;
    req.authProfile = profile;
    return next();
  } catch {
    clearAuthCookie(res);
    return res.redirect(302, '/login?next=' + encodeURIComponent(req.originalUrl));
  }
});

app.use((req,res,next)=>{if(/^\/(supabase|node_modules)(\/|$)/i.test(req.path)||/\.(sql|ya?ml|md|json|bat|tmp|log)$/i.test(req.path)||req.path.startsWith('/.'))return res.sendStatus(404);next()});
app.use(express.static(__dirname,{dotfiles:'deny'}));
app.get('/health', (_req,res) => res.json({ ok:true, service:'Math Explorers multiplayer', rooms:rooms.size }));
const VOICE_PASSAGES = {
  ar: new Set([
    'ذهبَ سامي إلى المدرسةِ صباحاً.', 'تسبحُ الأسماكُ في مياهِ النيل.',
    'تقرأُ ليلى قصةً جميلةً.', 'تشرقُ الشمسُ فوقَ الأهرامات.',
    'تساعدُ النحلةُ الأزهارَ في الحديقة.'
  ]),
  en: new Set([
    'Sami reads a story every day.', 'The little boat sails on the Nile.',
    'Laila plants a flower in the garden.', 'The bright sun warms the pyramid.',
    'A friendly bird sings in the tree.'
  ])
};
const voiceLastRequest = new Map();
app.post('/api/voice/coach', express.json({limit:'2mb'}), async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  const speechApiKey=process.env.ELEVENLABS_API_KEY;
  if(!speechApiKey) return res.status(503).json({code:'SPEECH_NOT_CONFIGURED'});
  const token=String(req.get('authorization')||'').replace(/^Bearer\s+/i,'');
  if(!token) return res.status(401).json({code:'STUDENT_SIGN_IN_REQUIRED'});
  const {audio,mimeType,expected,language}=req.body||{};
  if(!['ar','en'].includes(language) || !VOICE_PASSAGES[language].has(expected)) return res.status(400).json({code:'VOICE_PASSAGE_INVALID'});
  const mime=String(mimeType||'').toLowerCase().split(';')[0];
  if(!['audio/webm','audio/ogg'].includes(mime)) return res.status(415).json({code:'VOICE_FORMAT_UNSUPPORTED'});
  if(typeof audio!=='string'||audio.length<1000||audio.length>1800000||!/^[A-Za-z0-9+/]+={0,2}$/.test(audio)) return res.status(413).json({code:'VOICE_AUDIO_INVALID'});
  let userId;
  try {
    const user=await supaGet('/auth/v1/user',token);userId=user.id;
    const profiles=await supaGet('/rest/v1/profiles?select=role&user_id=eq.'+encodeURIComponent(userId),token);
    if(!profiles[0]||profiles[0].role!=='student') return res.status(403).json({code:'STUDENT_PROFILE_REQUIRED'});
  } catch { return res.status(401).json({code:'STUDENT_SESSION_INVALID'}); }
  const now=Date.now(),last=voiceLastRequest.get(userId)||0;
  if(now-last<2500) return res.status(429).json({code:'VOICE_TRY_AGAIN_SOON'});
  voiceLastRequest.set(userId,now);
  if(voiceLastRequest.size>4000) for(const [id,at] of voiceLastRequest) if(now-at>60000) voiceLastRequest.delete(id);
  try {
    const form=new FormData();
    form.append('file',new Blob([Buffer.from(audio,'base64')],{type:mime}),'reading.'+(mime==='audio/webm'?'webm':'ogg'));
    form.append('model_id','scribe_v2');
    form.append('language_code',language);
    const upstream=await fetch('https://api.elevenlabs.io/v1/speech-to-text',{ 
      method:'POST',headers:{'xi-api-key':speechApiKey},body:form,
      signal:AbortSignal.timeout(25000)
    });
    const result=await upstream.json().catch(()=>null);
    if(!upstream.ok) {
      const detail=result?.detail&&typeof result.detail==='object'?result.detail:{};
      const providerCode=String(detail.status||detail.code||'unknown').slice(0,60);
      if(upstream.status===401) {
        console.warn('ElevenLabs authentication rejected',{httpStatus:401,providerCode});
        return res.status(503).json({code:'SPEECH_API_KEY_INVALID'});
      }
      if(upstream.status===403) {
        console.warn('ElevenLabs authorization rejected',{httpStatus:403,providerCode});
        return res.status(503).json({code:'SPEECH_API_KEY_FORBIDDEN'});
      }
      if(upstream.status===402) {
        console.warn('ElevenLabs quota rejected',{httpStatus:402,providerCode});
        return res.status(503).json({code:'SPEECH_API_CREDITS_REQUIRED'});
      }
      if(upstream.status===429) return res.status(429).json({code:'SPEECH_API_BUSY'});
      if(upstream.status===400) return res.status(502).json({code:'SPEECH_REQUEST_REJECTED'});
      console.warn('ElevenLabs transcription request failed',{httpStatus:upstream.status});
      return res.status(502).json({code:'SPEECH_API_UNAVAILABLE'});
    }
    return res.json({transcript:String(result?.text||'').slice(0,180),confidence:0});
  } catch(error) {
    return res.status(502).json({code:'SPEECH_API_UNAVAILABLE'});
  }
});
function presenceSnapshot(id) {
  const p=livePresence.get(id);
  return p ? { learnerId:id, online:p.online, activity:p.activity, game:p.game, changedAt:p.changedAt } :
    { learnerId:id, online:false, activity:'offline', game:'', changedAt:null };
}
function cleanText(v, max=18) { return String(v || '').replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,max); }
function cleanLook(v) {
  if (!v || typeof v !== 'object') return {};
  const out = {};
  for (const k of ['gender','skin','hairStyle','hairColor','top','shirt','bottom','hat','extra','scarf']) {
    const value = v[k]; if (typeof value === 'string') out[k] = value.slice(0,32);
  }
  return out;
}
function roomCode() { return crypto.randomBytes(3).toString('hex').toUpperCase(); }
function snapshot(room) { return [...room.players.values()].map(p => ({ id:p.id, name:p.name, x:p.x, y:p.y, look:p.look, emote:p.emote, emoteUntil:p.emoteUntil })); }
function emitRoom(room) { io.to(room.code).emit('world:players', snapshot(room)); }
function leave(socket) {
  const code = socket.data.room; if (!code) return;
  const room = rooms.get(code); socket.leave(code); socket.data.room = null;
  if (!room) return;
  room.players.delete(socket.id);
  if (!room.players.size && room.private) rooms.delete(code); else emitRoom(room);
}
io.on('connection', socket => {
  socket.on('presence:authenticate', async (payload={},ack=()=>{}) => {
    try {
      const token=String(payload.token||'');
      const users=await supaGet('/auth/v1/user',token);
      const userId=users.id;
      const profiles=await supaGet('/rest/v1/profiles?select=role&user_id=eq.'+encodeURIComponent(userId),token);
      const profile=profiles[0];
      if(!profile || !['student','parent','teacher','admin'].includes(profile.role)) return ack({ok:false,error:'PROFILE_REQUIRED'});
      let learnerId=null;
      if(profile.role==='student') {
        const learners=await supaGet('/rest/v1/learners?select=id&owner_id=eq.'+encodeURIComponent(userId),token);
        if(!learners[0]) return ack({ok:false,error:'STUDENT_RECORD_REQUIRED'});
        learnerId=learners[0].id;
      }
      socket.data.presence={userId,role:profile.role,token,learnerId};
      ack({ok:true,role:profile.role,learnerId});
    } catch { ack({ok:false,error:'PRESENCE_AUTH_FAILED'}); }
  });
  socket.on('presence:update', (data={}) => {
    const auth=socket.data.presence;
    if(!auth || auth.role!=='student' || !auth.learnerId) return;
    const activity=data.activity==='playing'?'playing':'on-map';
    const game=activity==='playing'?cleanText(data.game,48):'';
    const p=livePresence.get(auth.learnerId)||{sockets:new Set()};
    p.sockets.add(socket.id);p.online=true;p.activity=activity;p.game=game;p.changedAt=Date.now();livePresence.set(auth.learnerId,p);
    io.to('learner:'+auth.learnerId).emit('presence:status',presenceSnapshot(auth.learnerId));
  });
  socket.on('presence:watch', async (payload={},ack=()=>{}) => {
    const auth=socket.data.presence,ids=Array.isArray(payload.learnerIds)?[...new Set(payload.learnerIds.filter(x=>typeof x==='string'))].slice(0,100):[];
    if(!auth || !['parent','teacher','admin'].includes(auth.role)) return ack({ok:false,error:'ADULT_PROFILE_REQUIRED'});
    if(auth.role==='admin') return ack({ok:false,error:'Admin monitoring is not enabled in this pilot'});
    if(!ids.length) return ack({ok:true,presence:[]});
    try {
      const query=encodeURIComponent('('+ids.join(',')+')');
      const links=await supaGet('/rest/v1/viewer_links?select=learner_id&viewer_id=eq.'+encodeURIComponent(auth.userId)+'&learner_id=in.'+query,auth.token);
      const authorized=new Set(links.map(x=>x.learner_id));
      const presence=[];
      for(const id of authorized){socket.join('learner:'+id);presence.push(presenceSnapshot(id))}
      ack({ok:true,presence});
    } catch { ack({ok:false,error:'PRESENCE_WATCH_FAILED'}); }
  });
  socket.on('room:create', (data={}, ack=()=>{}) => {
    leave(socket);
    let code = roomCode(); while (rooms.has(code)) code = roomCode();
    const room = { code, private:true, players:new Map(), challenge:null, scores:{} }; rooms.set(code,room);
    join(socket, room, data, ack);
  });
  socket.on('room:join', (data={}, ack=()=>{}) => {
    const code = cleanText(data.code,8).toUpperCase(); const room = rooms.get(code);
    if (!room) return ack({ok:false,error:'ROOM_NOT_FOUND'});
    if (room.players.size >= MAX_PLAYERS) return ack({ok:false,error:'ROOM_FULL'});
    leave(socket); join(socket,room,data,ack);
  });
  function join(s,room,data,ack) {
    const player = { id:s.id, name:cleanText(data.name,18) || 'Explorer', x:12.4, y:8.4, look:cleanLook(data.look), emote:'', emoteUntil:0, lastMove:0, lastChat:0 };
    const x = Number(data.x), y = Number(data.y);
    if (Number.isFinite(x)) player.x = Math.max(0,Math.min(27,x));
    if (Number.isFinite(y)) player.y = Math.max(0,Math.min(27,y));
    room.players.set(s.id,player); s.join(room.code); s.data.room = room.code;
    ack({ok:true,code:room.code,players:snapshot(room)}); emitRoom(room);
    s.to(room.code).emit('world:notice',{type:'join',name:player.name});
  }
  socket.on('player:move', data => {
    const room=rooms.get(socket.data.room); if(!room)return; const p=room.players.get(socket.id); if(!p)return;
    const now=Date.now(); if(now-p.lastMove<65)return; p.lastMove=now;
    const x=Number(data&&data.x),y=Number(data&&data.y); if(!Number.isFinite(x)||!Number.isFinite(y))return;
    p.x=Math.max(0,Math.min(27,x));p.y=Math.max(0,Math.min(27,y));
    socket.to(room.code).volatile.emit('player:moved',{id:p.id,x:p.x,y:p.y});
  });
  socket.on('player:look', look => { const r=rooms.get(socket.data.room),p=r&&r.players.get(socket.id);if(!p)return;p.look=cleanLook(look);socket.to(r.code).emit('player:changed',{id:p.id,look:p.look}); });
  socket.on('challenge:start', () => {
    const r=rooms.get(socket.data.room),p=r&&r.players.get(socket.id); if(!r||!p)return;
    const a=2+crypto.randomInt(2,10), b=2+crypto.randomInt(2,10), op=['+','−','×'][crypto.randomInt(0,3)];
    const answer=op==='+'?a+b:op==='−'?Math.max(a,b)-Math.min(a,b):a*b;
    const left=op==='−'?Math.max(a,b):a, right=op==='−'?Math.min(a,b):b;
    r.challenge={id:crypto.randomUUID(),question:`${left} ${op} ${right} = ?`,answer,ends:Date.now()+30000,solvedBy:null};
    io.to(r.code).emit('challenge:started',{id:r.challenge.id,question:r.challenge.question,ends:r.challenge.ends});
  });
  socket.on('challenge:answer', payload => {
    const r=rooms.get(socket.data.room),p=r&&r.players.get(socket.id),c=r&&r.challenge; if(!p||!c||c.solvedBy||Date.now()>c.ends||!payload||payload.id!==c.id)return;
    if(Number(payload.answer)!==c.answer)return; c.solvedBy=p.name; r.scores[p.id]=(r.scores[p.id]||0)+1;
    io.to(r.code).emit('challenge:solved',{id:c.id,winner:p.name,scores:[...r.players.values()].map(x=>({id:x.id,name:x.name,score:r.scores[x.id]||0}))});
  });
  socket.on('player:emote', emoji => { const r=rooms.get(socket.data.room),p=r&&r.players.get(socket.id);if(!p||!EMOTES.has(emoji))return;p.emote=emoji;p.emoteUntil=Date.now()+2500;io.to(r.code).emit('player:emoted',{id:p.id,emote:emoji,emoteUntil:p.emoteUntil}); });
  socket.on('chat:send', message => {
    const r=rooms.get(socket.data.room),p=r&&r.players.get(socket.id);if(!p||!MESSAGES.has(message))return;
    const now=Date.now();if(now-p.lastChat<900)return;p.lastChat=now;
    io.to(r.code).emit('chat:message',{id:p.id,name:p.name,message,at:now});
  });
  socket.on('disconnect',()=>{const auth=socket.data.presence;if(auth?.role==='student'&&auth.learnerId){const p=livePresence.get(auth.learnerId);if(p){p.sockets.delete(socket.id);if(!p.sockets.size){p.online=false;p.activity='offline';p.game='';p.changedAt=Date.now();livePresence.set(auth.learnerId,p);io.to('learner:'+auth.learnerId).emit('presence:status',presenceSnapshot(auth.learnerId))}}}leave(socket)});
});
server.listen(PORT,()=>console.log(`Math Explorers multiplayer server listening on http://localhost:${PORT}`));
