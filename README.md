# Mini Arena Multiplayer (Sample App)

A realtime multiplayer browser game using Node.js, Express, and WebSockets. Players compete in a shared arena collecting stars to earn points, with support for AI-controlled bots.

## Features

### Gameplay
- Realtime shared arena (900×600px)
- Multiple players in the same room
- Keyboard movement (WASD or Arrow keys)
- Collectible stars with live scoreboard (sorted by score)
- 60 FPS canvas rendering with 20 physics ticks/second

### Player Customization
- Custom display name (up to 20 characters)
- Avatar picker — choose from 6 emoji: 🎮 🐱 🦁 🐸 🦋 🚀
- Unique color assigned per player
- Avatars and names visible above each player on the canvas

### AI Computer Players (Basic Difficulty)
- Spawn up to 3 AI bots via the **➕ Add AI Player** button
- AI moves toward the star with intentional imprecision:
  - 70% of the time targets the food with ±15° direction noise
  - 30% of the time moves randomly
  - Recalculates direction every 500ms (slower than human reaction speed)
- AI bots appear on the scoreboard and compete fairly with human players

## Run

```bash
npm install
npm start
```

Open http://localhost:3000 in your browser. Open additional tabs or connect from other devices on the same network to play multiplayer.

## How to Play

1. Enter a display name and press **Set**
2. Pick an emoji avatar
3. Use **WASD** or **Arrow Keys** to move your player
4. Collect the yellow star to earn points — it respawns at a new location each time
5. Click **➕ Add AI Player** to add a computer-controlled opponent (up to 3)

## Architecture

| Layer | Technology |
|-------|-----------|
| Server | Node.js + Express v5 |
| Realtime | WebSocket (`ws` library) |
| Rendering | HTML5 Canvas (browser) |
| Physics | Server-authoritative, 50ms tick |
| AI | Server-side controller, 500ms decision loop |

## Files

- `server.js` — Express + WebSocket game server with physics engine and AI integration
- `server-ai.js` — AI player controller class (basic difficulty logic)
- `public/index.html` — UI shell with avatar picker and AI spawn button
- `public/client.js` — Client networking, canvas rendering, input handling
- `public/style.css` — Layout and styling (responsive)

## Game Constants

| Constant | Value |
|----------|-------|
| Arena size | 900 × 600 px |
| Player radius | 16 px |
| Star radius | 10 px |
| Player speed | 230 px/s |
| Physics tick | 50 ms (20/s) |
| Max AI players | 3 |

# 2026-06-19-ups-hackathon-bootcamp-manmohanghai1
