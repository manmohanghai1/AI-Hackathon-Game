/**
 * Mock WebSocket Client
 * Simulates a player client connecting to the game server
 */

class MockGameClient {
  constructor(id = null) {
    this.id = id;
    this.connected = false;
    this.messages = [];
    this.lastMessage = null;
    this.server = null;
  }

  connect(mockServer) {
    this.server = mockServer;
    this.connected = true;
    this.id = this.id || `player-${Date.now()}-${Math.random()}`;

    // Server adds player
    const player = this.server.addPlayer(this.id);

    // Simulate init message from server
    const initMessage = {
      type: "init",
      yourPlayerId: this.id,
      world: this.server.serializeWorld(),
      players: this.server.serializePlayers(),
      food: this.server.food
    };

    this.receive(initMessage);

    // Simulate player-joined broadcast to other clients
    this.server.broadcast({
      type: "player-joined",
      player: {
        id: player.id,
        name: player.name,
        color: player.color,
        x: player.x,
        y: player.y,
        score: player.score,
        avatar: player.avatar
      }
    });
  }

  disconnect() {
    if (!this.connected) return;

    this.connected = false;
    if (this.server) {
      this.server.removePlayer(this.id);
      this.server.broadcast({
        type: "player-left",
        playerId: this.id
      });
    }
  }

  send(message) {
    if (!this.connected || !this.server) return;

    if (message.type === "input") {
      this.server.updatePlayerInput(this.id, message.input);
    }

    if (message.type === "set-name") {
      this.server.updatePlayerName(this.id, message.name);
      this.server.broadcast({
        type: "player-updated",
        player: { id: this.id, name: message.name }
      });
    }

    if (message.type === "set-avatar") {
      this.server.updatePlayerAvatar(this.id, message.avatar);
      this.server.broadcast({
        type: "player-updated",
        player: { id: this.id, avatar: message.avatar }
      });
    }
  }

  receive(message) {
    this.messages.push(message);
    this.lastMessage = message;
  }

  getMessages() {
    return this.messages;
  }

  getMessagesByType(type) {
    return this.messages.filter((msg) => msg.type === type);
  }

  clearMessages() {
    this.messages = [];
    this.lastMessage = null;
  }

  simulateMovement(direction) {
    const input = { up: false, down: false, left: false, right: false };
    if (direction === "up") input.up = true;
    if (direction === "down") input.down = true;
    if (direction === "left") input.left = true;
    if (direction === "right") input.right = true;

    this.send({ type: "input", input });
  }

  simulateDiagonalMovement(directions) {
    const input = { up: false, down: false, left: false, right: false };
    directions.forEach((dir) => {
      if (dir === "up") input.up = true;
      if (dir === "down") input.down = true;
      if (dir === "left") input.left = true;
      if (dir === "right") input.right = true;
    });

    this.send({ type: "input", input });
  }

  setName(name) {
    this.send({ type: "set-name", name });
  }

  setAvatar(avatar) {
    this.send({ type: "set-avatar", avatar });
  }
}

module.exports = MockGameClient;
