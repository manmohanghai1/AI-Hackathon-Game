/**
 * Mock Game Server
 * Simulates core server logic for integration testing
 */

class MockGameServer {
  constructor(config = {}) {
    this.WORLD_WIDTH = config.width || 900;
    this.WORLD_HEIGHT = config.height || 600;
    this.PLAYER_RADIUS = config.playerRadius || 16;
    this.FOOD_RADIUS = config.foodRadius || 10;
    this.PLAYER_SPEED = config.playerSpeed || 230;
    this.TICK_RATE_MS = config.tickRate || 50;

    this.players = new Map();
    this.food = this.spawnFood();
    this.broadcasts = [];
    this.messageHandlers = new Map();
  }

  randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  randomColor() {
    const palette = ["#2C7FB8", "#F95738", "#6A994E", "#FF9F1C", "#8E6C88", "#17BEBB"];
    return palette[Math.floor(Math.random() * palette.length)];
  }

  randomAvatar() {
    const avatars = ["🎮", "🐱", "🦁", "🐸", "🦋", "🚀"];
    return avatars[Math.floor(Math.random() * avatars.length)];
  }

  spawnFood() {
    return {
      x: this.randomInRange(this.FOOD_RADIUS, this.WORLD_WIDTH - this.FOOD_RADIUS),
      y: this.randomInRange(this.FOOD_RADIUS, this.WORLD_HEIGHT - this.FOOD_RADIUS)
    };
  }

  clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  addPlayer(playerId, playerName = null) {
    const player = {
      id: playerId,
      name: playerName || `Player ${playerId.slice(0, 4)}`,
      color: this.randomColor(),
      avatar: this.randomAvatar(),
      x: this.randomInRange(this.PLAYER_RADIUS, this.WORLD_WIDTH - this.PLAYER_RADIUS),
      y: this.randomInRange(this.PLAYER_RADIUS, this.WORLD_HEIGHT - this.PLAYER_RADIUS),
      score: 0,
      input: { up: false, down: false, left: false, right: false }
    };

    this.players.set(playerId, player);
    return player;
  }

  removePlayer(playerId) {
    this.players.delete(playerId);
  }

  getPlayer(playerId) {
    return this.players.get(playerId);
  }

  getPlayers() {
    return Array.from(this.players.values());
  }

  updatePlayerInput(playerId, input) {
    const player = this.players.get(playerId);
    if (player) {
      player.input = { ...input };
    }
  }

  updatePlayerName(playerId, name) {
    const player = this.players.get(playerId);
    if (player) {
      const trimmed = name.trim().slice(0, 20);
      if (trimmed.length > 0) {
        player.name = trimmed;
      }
    }
  }

  updatePlayerAvatar(playerId, avatar) {
    const player = this.players.get(playerId);
    if (player) {
      const trimmed = avatar.trim().slice(0, 2);
      if (trimmed.length > 0) {
        player.avatar = trimmed;
      }
    }
  }

  updatePhysics(dtSeconds) {
    for (const player of this.players.values()) {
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

      player.x = this.clamp(
        player.x + dx * this.PLAYER_SPEED * dtSeconds,
        this.PLAYER_RADIUS,
        this.WORLD_WIDTH - this.PLAYER_RADIUS
      );
      player.y = this.clamp(
        player.y + dy * this.PLAYER_SPEED * dtSeconds,
        this.PLAYER_RADIUS,
        this.WORLD_HEIGHT - this.PLAYER_RADIUS
      );

      // Collision detection
      const distX = player.x - this.food.x;
      const distY = player.y - this.food.y;
      const distanceSquared = distX * distX + distY * distY;
      const minDistance = this.PLAYER_RADIUS + this.FOOD_RADIUS;

      if (distanceSquared <= minDistance * minDistance) {
        player.score += 1;
        this.food = this.spawnFood();
        this.broadcast({
          type: "food-collected",
          playerId: player.id,
          score: player.score,
          food: this.food
        });
      }
    }
  }

  broadcast(message) {
    this.broadcasts.push(message);
  }

  getLastBroadcast() {
    return this.broadcasts[this.broadcasts.length - 1];
  }

  getAllBroadcasts() {
    return this.broadcasts;
  }

  clearBroadcasts() {
    this.broadcasts = [];
  }

  serializeWorld() {
    return {
      width: this.WORLD_WIDTH,
      height: this.WORLD_HEIGHT,
      playerRadius: this.PLAYER_RADIUS,
      foodRadius: this.FOOD_RADIUS
    };
  }

  serializePlayers() {
    return Array.from(this.players.values()).map((player) => ({
      id: player.id,
      name: player.name,
      color: player.color,
      x: player.x,
      y: player.y,
      score: player.score,
      avatar: player.avatar
    }));
  }
}

module.exports = MockGameServer;
