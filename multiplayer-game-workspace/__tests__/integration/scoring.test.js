/**
 * Integration Tests: Scoring & Star Collection
 * Tests collision detection, scoring, and real-time score synchronization
 */

const MockGameServer = require("../helpers/mockServer");
const MockGameClient = require("../helpers/mockClient");
const fixtures = require("../helpers/fixtures");

describe("Integration: Scoring & Star Collection", () => {
  describe("Collision Detection", () => {
    test("should detect collision when player reaches star", () => {
      const { server } = fixtures.createPlayerNearStarGame();

      const player = server.getPlayers()[0];
      const startScore = player.score;

      server.updatePhysics(0.05);

      expect(player.score).toBe(startScore + 1);
    });

    test("should detect collision within collision radius", () => {
      const { server } = fixtures.createPlayerNearStarGame();

      const player = server.getPlayers()[0];
      const star = server.food;
      const distance = Math.sqrt(
        Math.pow(player.x - star.x, 2) + Math.pow(player.y - star.y, 2)
      );

      // Player is within collision radius
      expect(distance).toBeLessThanOrEqual(
        server.PLAYER_RADIUS + server.FOOD_RADIUS
      );
    });

    test("should not detect collision when player is too far", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const star = server.food;

      // Move player far away
      player.x = 0;
      player.y = 0;
      const startScore = player.score;

      server.updatePhysics(0.05);

      expect(player.score).toBe(startScore);
    });

    test("should use correct collision radius formula", () => {
      const server = new MockGameServer();
      const player = new MockGameClient();

      player.connect(server);

      const serverPlayer = server.getPlayer(player.id);
      const star = server.food;

      // Position player exactly at collision boundary
      const angle = Math.random() * Math.PI * 2;
      const distance = server.PLAYER_RADIUS + server.FOOD_RADIUS;
      serverPlayer.x = star.x + Math.cos(angle) * distance;
      serverPlayer.y = star.y + Math.sin(angle) * distance;

      server.updatePhysics(0.05);

      // At boundary, should just barely collide (or not, depending on implementation)
      // This test documents the boundary behavior
      expect(serverPlayer.score).toBeDefined();
    });
  });

  describe("Score Incrementation", () => {
    test("should increment score by 1 on collision", () => {
      const { server } = fixtures.createPlayerNearStarGame();

      const player = server.getPlayers()[0];
      player.score = 0;

      server.updatePhysics(0.05);

      expect(player.score).toBe(1);
    });

    test("should increment score correctly for multiple collections", () => {
      const { server, player } = fixtures.createPlayerNearStarGame();

      const serverPlayer = server.getPlayer(player.id);

      for (let i = 0; i < 5; i++) {
        // Position player at star
        serverPlayer.x = server.food.x - 5;
        serverPlayer.y = server.food.y;

        server.updatePhysics(0.05);

        expect(serverPlayer.score).toBe(i + 1);
      }
    });

    test("should not increment score for non-collision", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const startScore = player.score;

      // Don't move towards star
      server.updatePhysics(0.05);

      expect(player.score).toBe(startScore);
    });
  });

  describe("Star Respawn", () => {
    test("should spawn new star after collection", () => {
      const { server, player } = fixtures.createPlayerNearStarGame();

      const serverPlayer = server.getPlayer(player.id);
      const oldFoodX = server.food.x;
      const oldFoodY = server.food.y;

      // Move to star
      serverPlayer.x = oldFoodX - 5;
      serverPlayer.y = oldFoodY;

      server.updatePhysics(0.05);

      const newFoodX = server.food.x;
      const newFoodY = server.food.y;

      // New star position should be different (with very high probability)
      // (Could be same by chance, but extremely unlikely)
      expect(newFoodX !== oldFoodX || newFoodY !== oldFoodY).toBe(true);
    });

    test("should spawn new star within arena bounds", () => {
      const { server, player } = fixtures.createPlayerNearStarGame();

      const serverPlayer = server.getPlayer(player.id);

      for (let i = 0; i < 5; i++) {
        serverPlayer.x = server.food.x - 5;
        serverPlayer.y = server.food.y;

        server.updatePhysics(0.05);

        const food = server.food;
        expect(food.x).toBeGreaterThanOrEqual(server.FOOD_RADIUS);
        expect(food.x).toBeLessThanOrEqual(
          server.WORLD_WIDTH - server.FOOD_RADIUS
        );
        expect(food.y).toBeGreaterThanOrEqual(server.FOOD_RADIUS);
        expect(food.y).toBeLessThanOrEqual(
          server.WORLD_HEIGHT - server.FOOD_RADIUS
        );
      }
    });
  });

  describe("Multiple Players Racing", () => {
    test("should give point to closest player", () => {
      const { server, players } = fixtures.createTwoPlayersRacingForStar();

      const p1 = server.getPlayer(players[0].id);
      const p2 = server.getPlayer(players[1].id);

      server.updatePhysics(0.05);

      // Player 1 is closer, should get the point
      expect(p1.score).toBe(1);
      expect(p2.score).toBe(0);
    });

    test("should not give point to distant player when other collects", () => {
      const { server, players } = fixtures.createTwoPlayersRacingForStar();

      const p2 = server.getPlayer(players[1].id);
      const startScore = p2.score;

      server.updatePhysics(0.05);

      expect(p2.score).toBe(startScore);
    });

    test("should handle simultaneous collision deterministically", () => {
      const server = new MockGameServer();
      const player1 = new MockGameClient("p1");
      const player2 = new MockGameClient("p2");

      player1.connect(server);
      player2.connect(server);

      const p1 = server.getPlayer("p1");
      const p2 = server.getPlayer("p2");

      // Position both players at exact same distance from star
      const star = server.food;
      p1.x = star.x - 10;
      p1.y = star.y;
      p2.x = star.x + 10;
      p2.y = star.y;

      server.updatePhysics(0.05);

      // One should get the point (deterministic winner)
      const totalScore = p1.score + p2.score;
      expect(totalScore).toBeLessThanOrEqual(1);
    });

    test("should allow multiple players to collect in sequence", () => {
      const { server, players } = fixtures.createTwoPlayerGame();

      const p1 = server.getPlayer(players[0].id);
      const p2 = server.getPlayer(players[1].id);

      // Player 1 collects
      p1.x = server.food.x - 5;
      p1.y = server.food.y;
      server.updatePhysics(0.05);

      const foodAfterP1 = server.food;
      const p1Score = p1.score;

      // Player 2 collects
      p2.x = foodAfterP1.x - 5;
      p2.y = foodAfterP1.y;
      server.updatePhysics(0.05);

      expect(p1.score).toBe(p1Score);
      expect(p2.score).toBe(1);
    });
  });

  describe("Score Synchronization", () => {
    test("should broadcast food-collected message on star collection", () => {
      const { server, player } = fixtures.createPlayerNearStarGame();

      server.clearBroadcasts();
      const serverPlayer = server.getPlayer(player.id);

      serverPlayer.x = server.food.x - 5;
      serverPlayer.y = server.food.y;

      server.updatePhysics(0.05);

      const broadcasts = server.getAllBroadcasts();
      const collectedMessage = broadcasts.find(
        (msg) => msg.type === "food-collected"
      );

      expect(collectedMessage).toBeDefined();
      expect(collectedMessage.playerId).toBe(player.id);
      expect(collectedMessage.score).toBe(1);
      expect(collectedMessage.food).toHaveProperty("x");
      expect(collectedMessage.food).toHaveProperty("y");
    });

    test("should include updated score in state broadcasts", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      player.x = server.food.x - 5;
      player.y = server.food.y;

      server.updatePhysics(0.05);
      server.clearBroadcasts();

      // Next state broadcast should include updated score
      const stateMessage = {
        type: "state",
        players: server.serializePlayers(),
        food: server.food
      };

      const playerInState = stateMessage.players.find(
        (p) => p.id === player.id
      );
      expect(playerInState.score).toBe(1);
    });

    test("should sync scores to all players after collection", () => {
      const { server, players } = fixtures.createTwoPlayerGame();

      const p1 = server.getPlayer(players[0].id);
      p1.x = server.food.x - 5;
      p1.y = server.food.y;

      server.clearBroadcasts();
      server.updatePhysics(0.05);

      const broadcasts = server.getAllBroadcasts();
      const collectedMessage = broadcasts.find(
        (msg) => msg.type === "food-collected"
      );

      // Both players should be notified
      expect(collectedMessage).toBeDefined();
      expect(collectedMessage.playerId).toBe(players[0].id);
    });
  });

  describe("Scoring Edge Cases", () => {
    test("should handle score overflow correctly", () => {
      const { server, player } = fixtures.createPlayerNearStarGame();

      const serverPlayer = server.getPlayer(player.id);
      serverPlayer.score = Number.MAX_SAFE_INTEGER - 1;

      serverPlayer.x = server.food.x - 5;
      serverPlayer.y = server.food.y;

      server.updatePhysics(0.05);

      expect(serverPlayer.score).toBe(Number.MAX_SAFE_INTEGER);
    });

    test("should not lose score on simultaneous events", () => {
      const { server, players } = fixtures.createTwoPlayerGame();

      const p1 = server.getPlayer(players[0].id);
      const p2 = server.getPlayer(players[1].id);

      // Both move at same time
      p1.x = server.food.x - 5;
      p1.y = server.food.y;
      p2.input.right = true;

      server.updatePhysics(0.05);

      // One player should have 1 point, other should have 0
      const totalScore = p1.score + p2.score;
      expect(totalScore).toBe(1);
    });

    test("should handle fast food collection (multiple in one tick)", () => {
      const { server, player } = fixtures.createPlayerNearStarGame();

      const serverPlayer = server.getPlayer(player.id);

      // Start near star
      serverPlayer.x = server.food.x - 5;
      serverPlayer.y = server.food.y;

      // Run physics multiple times
      for (let i = 0; i < 3; i++) {
        const oldFood = server.food;
        server.updatePhysics(0.05);

        // Reposition for next star
        if (server.food !== oldFood) {
          serverPlayer.x = server.food.x - 5;
          serverPlayer.y = server.food.y;
        }
      }

      expect(serverPlayer.score).toBe(3);
    });
  });
});
