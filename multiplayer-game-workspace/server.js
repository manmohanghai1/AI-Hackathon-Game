const path = require("path");
const crypto = require("crypto");
const express = require("express");
const http = require("http");
const { WebSocketServer } = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3000;
const WORLD_WIDTH = 900;
const WORLD_HEIGHT = 600;
const PLAYER_RADIUS = 16;
const FOOD_RADIUS = 10;
const PLAYER_SPEED = 230; // pixels per second
const TICK_RATE_MS = 50;

const socketsById = new Map();
const players = new Map();
let food = spawnFood();

app.use(express.static(path.join(__dirname, "public")));

function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}

function randomColor() {
  const palette = ["#2C7FB8", "#F95738", "#6A994E", "#FF9F1C", "#8E6C88", "#17BEBB"];
  return palette[Math.floor(Math.random() * palette.length)];
}

function spawnFood() {
  return {
    x: randomInRange(FOOD_RADIUS, WORLD_WIDTH - FOOD_RADIUS),
    y: randomInRange(FOOD_RADIUS, WORLD_HEIGHT - FOOD_RADIUS)
  };
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function serializeWorld() {
  return {
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    playerRadius: PLAYER_RADIUS,
    foodRadius: FOOD_RADIUS
  };
}

function serializePlayers() {
  return Array.from(players.values()).map((player) => ({
    id: player.id,
    name: player.name,
    color: player.color,
    x: player.x,
    y: player.y,
    score: player.score,
    avatar: player.avatar
  }));
}

function broadcast(payload) {
  const message = JSON.stringify(payload);
  for (const socket of socketsById.values()) {
    if (socket.readyState === 1) {
      socket.send(message);
    }
  }
}

function send(socket, payload) {
  if (socket.readyState === 1) {
    socket.send(JSON.stringify(payload));
  }
}

function removePlayer(playerId) {
  players.delete(playerId);
  socketsById.delete(playerId);
  broadcast({ type: "player-left", playerId });
}

function updatePlayerInput(player, input) {
  player.input.up = Boolean(input.up);
  player.input.down = Boolean(input.down);
  player.input.left = Boolean(input.left);
  player.input.right = Boolean(input.right);
}

function updatePhysics(dtSeconds) {
  for (const player of players.values()) {
    let dx = 0;
    let dy = 0;

    if (player.input.left) dx -= 1;
    if (player.input.right) dx += 1;
    if (player.input.up) dy -= 1;
    if (player.input.down) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const normalize = Math.SQRT1_2;
      dx *= normalize;
      dy *= normalize;
    }

    player.x = clamp(player.x + dx * PLAYER_SPEED * dtSeconds, PLAYER_RADIUS, WORLD_WIDTH - PLAYER_RADIUS);
    player.y = clamp(player.y + dy * PLAYER_SPEED * dtSeconds, PLAYER_RADIUS, WORLD_HEIGHT - PLAYER_RADIUS);

    const distX = player.x - food.x;
    const distY = player.y - food.y;
    const distanceSquared = distX * distX + distY * distY;
    const minDistance = PLAYER_RADIUS + FOOD_RADIUS;

    if (distanceSquared <= minDistance * minDistance) {
      player.score += 1;
      food = spawnFood();
      broadcast({ type: "food-collected", playerId: player.id, score: player.score, food });
    }
  }
}

let lastTick = Date.now();
setInterval(() => {
  const now = Date.now();
  const dtSeconds = (now - lastTick) / 1000;
  lastTick = now;

  updatePhysics(dtSeconds);
  broadcast({
    type: "state",
    players: serializePlayers(),
    food
  });
}, TICK_RATE_MS);

wss.on("connection", (socket) => {
  const id = crypto.randomUUID();
  const defaultAvatars = ["🎮", "🐱", "🦁", "🐸", "🦋", "🚀"];
  const player = {
    id,
    name: `Player ${id.slice(0, 4)}`,
    color: randomColor(),
    x: randomInRange(PLAYER_RADIUS, WORLD_WIDTH - PLAYER_RADIUS),
    y: randomInRange(PLAYER_RADIUS, WORLD_HEIGHT - PLAYER_RADIUS),
    score: 0,
    avatar: defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)],
    input: {
      up: false,
      down: false,
      left: false,
      right: false
    }
  };

  players.set(id, player);
  socketsById.set(id, socket);

  send(socket, {
    type: "init",
    yourPlayerId: id,
    world: serializeWorld(),
    players: serializePlayers(),
    food
  });

  broadcast({ type: "player-joined", player: { ...player, input: undefined } });

  socket.on("message", (rawMessage) => {
    let message;
    try {
      message = JSON.parse(rawMessage.toString());
    } catch {
      return;
    }

    const currentPlayer = players.get(id);
    if (!currentPlayer) return;

    if (message.type === "set-name" && typeof message.name === "string") {
      const trimmed = message.name.trim().slice(0, 20);
      if (trimmed.length > 0) {
        currentPlayer.name = trimmed;
      }
    }

    if (message.type === "set-avatar" && typeof message.avatar === "string") {
      const trimmed = message.avatar.trim().slice(0, 2);
      if (trimmed.length > 0) {
        currentPlayer.avatar = trimmed;
        broadcast({ type: "player-updated", player: { id: currentPlayer.id, avatar: currentPlayer.avatar } });
      }
    }

    if (message.type === "input" && message.input && typeof message.input === "object") {
      updatePlayerInput(currentPlayer, message.input);
    }
  });

  socket.on("close", () => {
    removePlayer(id);
  });

  socket.on("error", () => {
    removePlayer(id);
  });
});

server.listen(PORT, () => {
  console.log(`Multiplayer sample game running on http://localhost:${PORT}`);
});
