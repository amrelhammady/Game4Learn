MATH EXPLORERS — SHARED MULTIPLAYER WORLD
========================================

WHAT'S NEW
- Real shared rooms powered by Socket.IO (not simulated NPC players).
- Create a private room and share its six-character code with friends.
- Join an existing room by code.
- See other connected explorers move around the same isometric Egypt world.
- Player names and customized avatar appearance are synchronized.
- Friendly emotes are broadcast to the room.
- Child-safe preset chat messages (no free-text chat).
- Online player list, room status, copy-code and leave-room controls.
- Server-side input validation, room capacity limit and basic movement/chat rate limits.

RUN ON WINDOWS
1. Install Node.js LTS from https://nodejs.org/ (once).
2. Extract the complete project folder.
3. Double-click START-MULTIPLAYER-WINDOWS.bat.
   Or open a terminal in this folder and run:
       npm install
       npm start
4. Open http://localhost:3000 and select the 🌍 World link.
5. In the isometric world select Play Together -> Create private room.
6. On another computer/device on the same network, open http://YOUR-HOST-LAN-IP:3000,
   then choose Play Together and enter the room code.

INTERNET MULTIPLAYER
To play across different networks, deploy this folder to a Node.js host that supports
persistent WebSocket connections. Set PORT if required by the host and share the hosted
URL. Do not use a static-only hosting service for the multiplayer server.

IMPORTANT DEPLOYMENT NOTES
- The browser client is served by the same Node/Express server as the Socket.IO endpoint.
- For public deployment use HTTPS (WSS), configure host-level rate limiting, backups,
  monitoring, and appropriate child-safety/privacy controls.
- This starter uses private room codes, but it does not yet implement parent-managed
  accounts, durable server-side player profiles, moderation console, or classroom roster.
- Player progress remains in the existing browser local storage. Multiplayer presence,
  room membership, movement and chat are live only while players are connected.
- Do not expose a child's school, full name, phone number, location or other personal data.
  Use a nickname. Chat is intentionally restricted to predefined phrases.

TROUBLESHOOTING
- If the multiplayer status says server unavailable, start the server using the steps above.
- If remote players do not appear across devices, check firewall access to the selected port.
- If deploying behind a proxy, ensure WebSocket upgrades are enabled.

VISUAL REFERENCE
The supplied chibi Egyptian explorer artwork is included at
assets/avatar-style-reference.webp as a design reference for future avatar,
pet-companion and customization-screen art. The existing procedural avatar
renderer and original Egyptian world artwork remain intact.
