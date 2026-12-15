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
const MAX_PLAYERS = 24;
const EMOTES = new Set(['👋','❤️','😂','🎉','⭐','👏','😊']);
const MESSAGES = new Set(['Hello!','Let’s solve a quest!','Great job!','Follow me!','Thank you!','مرحباً!','هيا نحل مهمة!','أحسنت!','اتبعني!','شكراً!']);
app.disable('x-powered-by');
app.use((_req,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','DENY');next()});
app.get('/api/config',(_req,res)=>res.json({url:process.env.SUPABASE_URL||'',key:process.env.SUPABASE_ANON_KEY||''}));
app.use((req,res,next)=>{if(/^\/(supabase|node_modules)(\/|$)/i.test(req.path)||/\.(sql|ya?ml|md|json|bat|tmp|log)$/i.test(req.path)||req.path.startsWith('/.'))return res.sendStatus(404);next()});
app.use(express.static(__dirname,{dotfiles:'deny'}));
app.get('/health', (_req,res) => res.json({ ok:true, service:'Math Explorers multiplayer', rooms:rooms.size }));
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
  socket.on('disconnect',()=>leave(socket));
});
server.listen(PORT,()=>console.log(`Math Explorers multiplayer server listening on http://localhost:${PORT}`));
