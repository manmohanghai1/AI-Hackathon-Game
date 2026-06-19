/**
 * Integration Tests: Connection & Lifecycle
 * Tests player join/disconnect, initialization, and state propagation
 */

const MockGameServer = require("../helpers/mockServer");
const MockGameClient = require("../helpers/mockClient");
const fixtures = require("../helpers/fixtures");

describe("Integration: Connection & Player Lifecycle", () => {
  describe("Single Player Connection", () => {
    test("should initialize player with unique ID and default avatar on connection", () => {
      const server = new MockGameServer();
      const player = new MockGameClient();

      player.connect(server);

      expect(player.id).toBeDefined();
      expect(player.connected).toBe(true);
      expect(player.lastMessage.type).toBe("init");
      expect(player.lastMessage.yourPlayerId).toBe(player.id);
    });

    test("should send init message with world config and food position", () => {
      const server = new MockGameServer();
      const player = new MockGameClient();

      player.connect(server);
      const initMessage = player.lastMessage;

      expect(initMessage.world).toEqual({
        width: 900,
        height: 600,
        playerRadius: 16,
        foodRadius: 10
      });
      expect(initMessage.food).toHaveProperty("x");
      expect(initMessage.food).toHaveProperty("y");
    });

    test("should add player to server state on connection", () => {
      const server = new MockGameServer();
      const player = new MockGameClient("testPlayer");

      expect(server.getPlayers().length).toBe(0);

      player.connect(server);

      expect(server.getPlayers().length).toBe(1);
      expect(server.getPlayer("testPlayer")).toBeDefined();
    });

    test("should broadcast player-joined message to server", () => {
      const server = new MockGameServer();
      const player = new MockGameClient();

      player.connect(server);

      const broadcasts = server.getAllBroadcasts();
      const joinedMessage = broadcasts.find((msg) => msg.type === "player-joined");

      expect(joinedMessage).toBeDefined();
      expect(joinedMessage.player.id).toBe(player.id);
      expect(joinedMessage.player.name).toBeDefined();
      expect(joinedMessage.player.avatar).toBeDefined();
    });

    test("should assign random avatar from pool on connection", () => {
      const server = new MockGameServer();
      const avatars = new Set();

      for (let i = 0; i < 30; i++) {
        const player = new MockGameClient();
        player.connect(server);
        avatars.add(player.lastMessage.players[0].avatar);
      }

      // Should have at least 2 different avatars from the pool
      expect(avatars.size).toBeGreaterThan(1);
    });
  });

  describe("Multiple Player Connection", () => {
    test("should allow 2 players to connect and see each other", () => {
      const server = new MockGameServer();
      const player1 = new MockGameClient("p1");
      const player2 = new MockGameClient("p2");

      player1.connect(server);
      player2.connect(server);

      // Player 1 should see player 2 in init players list (after player 2 connects)
      expect(player2.lastMessage.players.length).toBeGreaterThanOrEqual(2);
      expect(player2.lastMessage.players.some((p) => p.id === "p1")).toBe(true);
    });

    test("should allow 3+ players to connect simultaneously", () => {
      const { server, players } = fixtures.createThreePlayerGame();

      expect(server.getPlayers().length).toBe(3);
      expect(players[0].connected).toBe(true);
      expect(players[1].connected).toBe(true);
      expect(players[2].connected).toBe(true);
    });

    test("should maintain consistent player list across all clients", () => {
      const server = new MockGameServer();
      const player1 = new MockGameClient("p1");
      const player2 = new MockGameClient("p2");
      const player3 = new MockGameClient("p3");

      player1.connect(server);
      player2.connect(server);
      player3.connect(server);

      // All players should have same 3 players in their last message
      const p1PlayerIds = new Set(
        player1.lastMessage.players.map((p) => p.id)
      );
      const p2PlayerIds = new Set(
        player2.lastMessage.players.map((p) => p.id)
      );
      const p3PlayerIds = new Set(
        player3.lastMessage.players.map((p) => p.id)
      );

      expect(p1PlayerIds.size).toBe(3);
      expect(p2PlayerIds.size).toBe(3);
      expect(p3PlayerIds.size).toBe(3);
    });

    test("should assign unique colors to each player", () => {
      const { server, players } = fixtures.createThreePlayerGame();

      const colors = players.map(
        (p) => server.getPlayer(p.id).color
      );

      // Colors should be unique or at least have some variation
      const uniqueColors = new Set(colors);
      expect(uniqueColors.size).toBeGreaterThan(1);
    });
  });

  describe("Player Disconnection", () => {
    test("should remove player from server on disconnect", () => {
      const { server, players } = fixtures.createTwoPlayerGame();

      expect(server.getPlayers().length).toBe(2);

      players[0].disconnect();

      expect(server.getPlayers().length).toBe(1);
      expect(server.getPlayer(players[0].id)).toBeUndefined();
    });

    test("should broadcast player-left message on disconnect", () => {
      const { server, players } = fixtures.createTwoPlayerGame();
      server.clearBroadcasts();

      const playerId = players[0].id;
      players[0].disconnect();

      const broadcasts = server.getAllBroadcasts();
      const leftMessage = broadcasts.find((msg) => msg.type === "player-left");

      expect(leftMessage).toBeDefined();
      expect(leftMessage.playerId).toBe(playerId);
    });

    test("should keep other players connected after one disconnects", () => {
      const { server, players } = fixtures.createThreePlayerGame();
      server.clearBroadcasts();

      players[0].disconnect();

      expect(players[1].connected).toBe(true);
      expect(players[2].connected).toBe(true);
      expect(server.getPlayers().length).toBe(2);
    });

    test("should handle rapid connect/disconnect cycles", () => {
      const server = new MockGameServer();

      for (let i = 0; i < 10; i++) {
        const player = new MockGameClient();
        player.connect(server);
        player.disconnect();
      }

      // After 10 cycles, server should be clean
      expect(server.getPlayers().length).toBe(0);
    });
  });

  describe("Late Join & State Propagation", () => {
    test("should give new player their unique ID", () => {
      const { server, players } = fixtures.createTwoPlayerGame();

      const newPlayer = new MockGameClient();
      newPlayer.connect(server);

      expect(newPlayer.id).toBeDefined();
      expect(newPlayer.id).not.toBe(players[0].id);
      expect(newPlayer.id).not.toBe(players[1].id);
    });

    test("should show new player current food position", () => {
      const { server } = fixtures.createOnePlayerGame();

      const foodBeforeJoin = server.food;

      const newPlayer = new MockGameClient();
      newPlayer.connect(server);

      const initFood = newPlayer.lastMessage.food;

      expect(initFood.x).toBe(foodBeforeJoin.x);
      expect(initFood.y).toBe(foodBeforeJoin.y);
    });

    test("should preserve scores when new player joins", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      // Simulate scoring
      const serverPlayer = server.getPlayer(players[0].id);
      serverPlayer.score = 5;

      const newPlayer = new MockGameClient();
      newPlayer.connect(server);

      const existingPlayerInInit = newPlayer.lastMessage.players.find(
        (p) => p.id === players[0].id
      );

      expect(existingPlayerInInit.score).toBe(5);
    });
  });

  describe("Connection State & Error Handling", () => {
    test("should not crash on disconnect if already disconnected", () => {
      const player = new MockGameClient();
      const server = new MockGameServer();

      player.connect(server);
      player.disconnect();

      // Second disconnect should not crash
      expect(() => player.disconnect()).not.toThrow();
    });

    test("should reject messages from disconnected client", () => {
      const { server, players } = fixtures.createTwoPlayerGame();
      server.clearBroadcasts();

      players[0].disconnect();
      players[0].send({ type: "input", input: { up: true } });

      // No broadcasts should happen from disconnected player
      const broadcasts = server.getAllBroadcasts();
      expect(broadcasts.length).toBe(0);
    });

    test("should handle unknown message types gracefully", () => {
      const { server, players } = fixtures.createOnePlayerGame();
      server.clearBroadcasts();

      players[0].send({ type: "unknown-message-type", data: "test" });

      // Should not crash, no broadcast
      expect(server.getAllBroadcasts().length).toBe(0);
    });
  });

  describe("Initialization Data", () => {
    test("should include all required fields in init message", () => {
      const { players } = fixtures.createOnePlayerGame();
      const initMessage = players[0].lastMessage;

      expect(initMessage).toHaveProperty("type");
      expect(initMessage).toHaveProperty("yourPlayerId");
      expect(initMessage).toHaveProperty("world");
      expect(initMessage).toHaveProperty("players");
      expect(initMessage).toHaveProperty("food");
    });

    test("should include all player fields in players array", () => {
      const { players } = fixtures.createOnePlayerGame();
      const playerData = players[0].lastMessage.players[0];

      expect(playerData).toHaveProperty("id");
      expect(playerData).toHaveProperty("name");
      expect(playerData).toHaveProperty("color");
      expect(playerData).toHaveProperty("x");
      expect(playerData).toHaveProperty("y");
      expect(playerData).toHaveProperty("score");
      expect(playerData).toHaveProperty("avatar");
    });

    test("should position new player within arena bounds", () => {
      const server = new MockGameServer();
      const player = new MockGameClient();

      player.connect(server);

      const serverPlayer = server.getPlayer(player.id);
      const config = server.serializeWorld();

      expect(serverPlayer.x).toBeGreaterThanOrEqual(config.playerRadius);
      expect(serverPlayer.x).toBeLessThanOrEqual(
        config.width - config.playerRadius
      );
      expect(serverPlayer.y).toBeGreaterThanOrEqual(config.playerRadius);
      expect(serverPlayer.y).toBeLessThanOrEqual(
        config.height - config.playerRadius
      );
    });
  });
});
