# Mini Arena Multiplayer — Game Plan

## Overview
A real-time multiplayer browser game where players navigate a shared 2D arena, collect stars to gain points, and compete for high scores. Built with Node.js, Express, WebSockets, and HTML5 Canvas.

---

## Core Game Mechanics

### Player Actions
- **Movement**: WASD or Arrow keys (4-directional)
- **Collision**: Players are confined to the arena boundary
- **Interaction**: Walking into a star collects it

### Collectibles
- **Stars**: Yellow circles that spawn randomly across the arena
- **Respawn**: New star appears immediately after collection
- **Value**: +1 point per star

### Scoring
- **Display**: Live scoreboard sorted by score (highest first)
- **Stat**: Tracked per-player on server
- **Reset**: Clears when player disconnects

---

## Current Features

✅ **Multiplayer Networking**
- WebSocket server broadcasts state 20 times/second (50ms tick)
- Real-time player position sync
- Automatic player join/leave notifications

✅ **Rendering**
- Canvas-based 2D graphics
- Player circles with names (you/opponent labels)
- Star sprite (yellow circle)
- Arena boundary box

✅ **UI**
- Side panel with game info and scoreboard
- Name setter (custom display names)
- Connection status indicator

✅ **Gameplay**
- Movement physics with diagonal normalization
- Collision detection for star collection
- Player speed constant at 230 px/s

---

## Architecture

### Server (`server.js`)
- Express HTTP server for static files
- WebSocket server for realtime multiplayer
- Game state authority (physics, collision, scoring)
- Tick-based update loop (50ms)

### Client (`public/client.js`)
- WebSocket connection and message handling
- Input handling (keyboard → server)
- Canvas rendering loop (60 FPS)
- Scoreboard rendering

### Communication Protocol
| Message Type | Direction | Payload |
|---|---|---|
| `init` | Server → Client | yourPlayerId, world bounds, players, food |
| `state` | Server → Client | current players, food position |
| `food-collected` | Server → Broadcast | playerId, score, new food pos |
| `player-joined` | Server → Broadcast | new player data |
| `player-left` | Server → Broadcast | departing playerId |
| `input` | Client → Server | keyboard state (up/down/left/right) |
| `set-name` | Client → Server | new player name (max 20 chars) |

---

## Roadmap / Enhancements

### Phase 1: Core Multiplayer ✅
- [x] Real-time player sync
- [x] Collectible spawning
- [x] Scoring system
- [x] Player join/leave

### Phase 2: Enhanced Gameplay (Recommended Next)
- [ ] **Player Classes** (speed, size, special abilities)
- [ ] **Power-ups** (temporary speed boost, size change, shield)
- [ ] **Team Mode** (colored teams, team scoreboard)
- [ ] **Obstacles** (static/moving barriers in arena)
- [ ] **Skill-based Mechanics** (directional dashes, slow-mo, teleport)

### Phase 3: Game Modes
- [ ] **Survival Mode**: Shrinking arena (Battle Royale-like)
- [ ] **Capture the Flag**: Team-based objective
- [ ] **Free-for-All Deathmatch** with score streaks
- [ ] **Timed Rounds** with leaderboard persistence
- [ ] **Custom Arena Presets** (maze, obstacle course, etc.)

### Phase 4: Visual Polish
- [ ] Particle effects (star collection, player spawn)
- [ ] Sound effects & background music
- [ ] Animated transitions & UI feedback
- [ ] Player death/respawn animation
- [ ] Custom player avatars/colors

### Phase 5: Persistence & Social
- [ ] Account system (login, profile, stats)
- [ ] Global leaderboard
- [ ] Replay system (record/playback matches)
- [ ] Match history
- [ ] Friend system & invites

### Phase 6: Scaling & Infrastructure
- [ ] Room codes (isolated matches)
- [ ] Multiple simultaneous games on one server
- [ ] Load balancing (multiple server instances)
- [ ] Database (PostgreSQL for scores, accounts)
- [ ] Cloud deployment (Render, Railway, AWS)

---

## Gameplay Balance Parameters

Current values in `server.js`:

```javascript
WORLD_WIDTH = 900        // Arena width (px)
WORLD_HEIGHT = 600       // Arena height (px)
PLAYER_RADIUS = 16       // Player hitbox
FOOD_RADIUS = 10         // Star hitbox
PLAYER_SPEED = 230       // Movement speed (px/s)
TICK_RATE_MS = 50        // Server update frequency
```

**Tuning Guide:**
- ↑ Speed = faster-paced, harder to collect
- ↓ Speed = more forgiving, slower game
- ↑ Tick rate = smoother but more server load
- ↓ Tick rate = choppier but lighter load

---

## Deployment Options

### Local LAN
1. Find your machine's local IP: `ipconfig` (Windows) / `ifconfig` (Mac/Linux)
2. Other players open: `http://YOUR_IP:3000`

### Cloud (Public)
- **Render**: Free tier, auto-deploy from GitHub
- **Railway**: $5/mo starter, pay-as-you-go
- **Fly.io**: Free tier with limits
- **Heroku**: (Paid, was free)
- **Azure**: Free tier available

### Tunnel (Temporary Public URL)
```bash
npx ngrok http 3000
# Share the https:// URL from ngrok
```

---

## Testing Checklist

- [ ] 2 players can connect simultaneously
- [ ] Stars spawn after collection
- [ ] Scores update in real-time
- [ ] Names display correctly
- [ ] Movement is smooth on all clients
- [ ] Disconnecting removes player from scoreboard
- [ ] Works on mobile browsers (touch controls TBD)

---

## Future QoL Ideas

- **Mobile Touch Controls** (virtual joystick overlay)
- **Settings Panel** (graphics quality, volume, keybinds)
- **Chat System** (in-game messaging)
- **Spectator Mode** (watch without playing)
- **Admin Commands** (reset game, kick player, config changes)
- **Analytics** (match duration, avg score, play time)

---

## Suggested Next Steps

1. **Test with 3+ players** to verify stability
2. **Add Power-ups** (20 min feature) — speed boost, size change
3. **Implement Team Mode** (30 min) — split players into teams
4. **Add Obstacles** (45 min) — static walls and moving barriers
5. **Deploy to Cloud** (30 min) — Render or Railway
6. **Add Room Codes** (1 hour) — isolated games on one server

---

## Notes

- **Latency**: WebSocket updates at 50ms can hide ~100ms network latency
- **Scalability**: Current design works well for <50 concurrent players
- **Security**: No auth/validation yet — add before production
- **Persistence**: Scores reset on server restart — add DB for persistence
