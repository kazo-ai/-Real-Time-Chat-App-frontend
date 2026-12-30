# Relay | Real-time Chat

A redesigned, responsive WebSocket room chat by Aindrayan Mitra (Kazo). Create a room, share an invite link, and exchange live messages with room participants.

## Features

- Original WebGL portrait-inspired 3D avatar, with a pointer-controlled head rig, glasses and facial details modeled in geometry. The reference photograph is not included in the repository. This is a stylized likeness, not a photogrammetric reconstruction.
- Cinematic entry transitions with a restrained motion system, responsive layout, reduced-motion media query and CSS fallback if WebGL is unavailable.
- Real room creation/joining using the existing backend protocol, live participant count, message history, room invites, connection states, reconnect and leave.
- Browser-local display name and room code. Chat rooms are temporary; the server may sleep and need time to wake up. Not end-to-end encrypted. Avoid sensitive messages.

## Development

```bash
npm ci
npm run dev
npm run build
```

Set `VITE_WS_URL` to a compatible WebSocket server for local development. The default is the existing Render-hosted chat backend. The frontend uses React, TypeScript, Vite and Three.js; no paid assets or tracking services.

The unchanged backend's events are `join` and `message` from the client, and `joined`, `history`, `room-info`, and `message` from the server.

## Design methodology

IshanX One-Take (#4): an animated entry and controlled scene continuity, adapted for a functional messaging app.
Depth-Charge (#5): an original real-time 3D hero with independent geometry and responsive/fallback behavior.
Read-the-Whole-Thing (#2): audited the existing frontend and server event contracts before changing the interface.

[Source](https://github.com/kazo-ai/-Real-Time-Chat-App-frontend)
