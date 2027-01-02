<div align="center">
  <h1>Relay — Real-time Chat</h1>
  <p><strong>Good chats begin here.</strong></p>
  <p>A lightweight WebSocket chat experience with temporary rooms and a real, pointer-responsive 3D avatar.</p>
  <p><a href="https://real-time-chat-app-frontend-one.vercel.app/"><strong>Launch Relay ↗</strong></a> · <a href="https://github.com/kazo-ai/Real-Time-Chat-Application-backend">WebSocket server</a></p>
</div>

## Highlight reel

[![Relay animated highlight reel: live 3D avatar and connected WebSocket chat](https://raw.githubusercontent.com/kazo-ai/kazo-portfolio/84105c6b3f425b20de136b0d873b334148f39bde/docs/reels/relay-highlight.gif)](https://real-time-chat-app-frontend-one.vercel.app/)

*10.5-second loop of the deployed interface, including a real WebSocket connection in a temporary demo room. The message is fictional and the room identifier is excluded.* [Try Relay ↗](https://real-time-chat-app-frontend-one.vercel.app/)

## Experience

- **Instant rooms:** enter a display name, create a room or join one using its code.
- **Invite links:** share a room with another participant, without creating an account.
- **Real-time chat:** receive room messages, participant counts and available in-memory history over a WebSocket connection.
- **Connection feedback:** connection state, reconnection controls and a leave-room action.
- **Interactive 3D:** an original geometry-based avatar, modeled as a stylized likeness, with pointer-driven head motion, glasses, expressive details and orbiting chat elements.
- **Thoughtful motion:** responsive layouts, reduced-motion treatment and a fallback for devices without WebGL.

## How it works

```mermaid
flowchart LR
  A[Browser A] <-->|WebSocket| S[Node.js + ws]
  B[Browser B] <-->|WebSocket| S
  S --- R[In-memory rooms and messages]
```

The frontend uses React, TypeScript, Vite, Tailwind CSS and Three.js. The server uses Node.js, TypeScript and `ws`. Vercel hosts the frontend and Render hosts the WebSocket server. [Server source and protocol documentation](https://github.com/kazo-ai/Real-Time-Chat-Application-backend).

## Try it locally

```bash
git clone https://github.com/kazo-ai/-Real-Time-Chat-App-frontend.git
cd -- -Real-Time-Chat-App-frontend
npm ci
npm run dev
```

Open the URL printed by Vite. The frontend uses the live Render server by default. To run everything locally, start the server following its README and create `.env.local` in the frontend:

```dotenv
VITE_WS_URL=ws://localhost:10000
```

```bash
npm run build   # TypeScript check + production build
npm run lint    # ESLint
npm run preview # Preview the production build
```

## Project structure

```text
src/
  App.tsx                      Application entry component
  components/room.tsx         Room entrance and invitation flow
  components/chat.tsx         WebSocket lifecycle and chat
  components/AvatarScene.tsx  3D scene mounting / fallback
  components/scene.js         Original avatar geometry and animation
  App.css, index.css          Responsive styling and motion
public/                       Fonts and static assets
docs/                         Interface preview
```

## Design & implementation

The redesign uses the IshanX One-Take (#4), Depth-Charge (#5) and Read-the-Whole-Thing (#2) principles: purposeful entry motion, a custom original real-time 3D scene and compatibility with the existing WebSocket contract. The portrait reference is not included in this repository; the avatar is geometry-based rather than a scanned reconstruction.

## Project limitations

This is an educational temporary-room messenger, not a secure private communications product. Rooms and history are held in memory and can disappear when everyone leaves or the server restarts. The server may take time to wake up. There is no end-to-end encryption or strong identity/access control; avoid sharing sensitive information.

---
Built by [Aindrayan Mitra (Kazo)](https://github.com/kazo-ai).
