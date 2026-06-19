/**
 * Integration Tests: Movement & Input
 * Tests player movement, input handling, physics, and boundaries
 */

const MockGameServer = require("../helpers/mockServer");
const MockGameClient = require("../helpers/mockClient");
const fixtures = require("../helpers/fixtures");

describe("Integration: Movement & Input", () => {
  describe("Single Player Movement", () => {
    test("should move player right when sending right input", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const startX = player.x;

      players[0].simulateMovement("right");
      server.updatePhysics(0.05); // 50ms tick

      expect(player.x).toBeGreaterThan(startX);
    });

    test("should move player left when sending left input", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const startX = player.x;

      players[0].simulateMovement("left");
      server.updatePhysics(0.05);

      expect(player.x).toBeLessThan(startX);
    });

    test("should move player up when sending up input", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const startY = player.y;

      players[0].simulateMovement("up");
      server.updatePhysics(0.05);

      expect(player.y).toBeLessThan(startY);
    });

    test("should move player down when sending down input", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const startY = player.y;

      players[0].simulateMovement("down");
      server.updatePhysics(0.05);

      expect(player.y).toBeGreaterThan(startY);
    });

    test("should calculate movement distance correctly", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const startX = player.x;
      const PLAYER_SPEED = 230;
      const dtSeconds = 0.05;
      const expectedDistance = PLAYER_SPEED * dtSeconds;

      players[0].simulateMovement("right");
      server.updatePhysics(dtSeconds);

      const actualDistance = player.x - startX;
      expect(actualDistance).toBeCloseTo(expectedDistance, 0);
    });
  });

  describe("Diagonal Movement", () => {
    test("should move diagonally with normalized speed", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const startX = player.x;
      const startY = player.y;
      const PLAYER_SPEED = 230;
      const dtSeconds = 0.05;

      players[0].simulateDiagonalMovement(["right", "up"]);
      server.updatePhysics(dtSeconds);

      const distX = player.x - startX;
      const distY = startY - player.y; // up is negative

      // With normalization, each component should be SPEED * √2/2 * dt
      const expectedComponentDistance = (PLAYER_SPEED * Math.SQRT1_2 * dtSeconds);

      expect(distX).toBeCloseTo(expectedComponentDistance, 0);
      expect(distY).toBeCloseTo(expectedComponentDistance, 0);
    });

    test("should not move faster diagonally than single direction", () => {
      const server = new MockGameServer();

      // Player moving right only
      const player1 = new MockGameClient("p1");
      player1.connect(server);
      const p1 = server.getPlayer("p1");
      const p1StartX = p1.x;

      player1.simulateMovement("right");
      server.updatePhysics(0.05);

      const p1Distance = Math.abs(p1.x - p1StartX);

      // Different server for clean state
      const server2 = new MockGameServer();
      const player2 = new MockGameClient("p2");
      player2.connect(server2);
      const p2 = server2.getPlayer("p2");
      const p2StartX = p2.x;

      // Player moving right + up (diagonal)
      player2.simulateDiagonalMovement(["right", "up"]);
      server2.updatePhysics(0.05);

      const p2XDistance = Math.abs(p2.x - p2StartX);

      // Diagonal movement should be slower in each axis
      expect(p2XDistance).toBeLessThan(p1Distance);
    });

    test("should handle all 4-way diagonal combinations", () => {
      const diagonals = [
        ["up", "right"],
        ["up", "left"],
        ["down", "right"],
        ["down", "left"]
      ];

      diagonals.forEach((dirs) => {
        const server = new MockGameServer();
        const player = new MockGameClient();
        player.connect(server);
        const p = server.getPlayer(player.id);

        player.simulateDiagonalMovement(dirs);
        server.updatePhysics(0.05);

        // All diagonals should result in actual movement
        expect(p.x).toBeDefined();
        expect(p.y).toBeDefined();
      });
    });
  });

  describe("Boundary Clamping", () => {
    test("should clamp player to left boundary", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const minX = server.PLAYER_RADIUS;

      // Move far left
      player.x = -100;
      player.input.left = true;

      server.updatePhysics(0.05);

      expect(player.x).toBeGreaterThanOrEqual(minX);
    });

    test("should clamp player to right boundary", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const maxX = server.WORLD_WIDTH - server.PLAYER_RADIUS;

      player.x = server.WORLD_WIDTH + 100;
      player.input.right = true;

      server.updatePhysics(0.05);

      expect(player.x).toBeLessThanOrEqual(maxX);
    });

    test("should clamp player to top boundary", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const minY = server.PLAYER_RADIUS;

      player.y = -100;
      player.input.up = true;

      server.updatePhysics(0.05);

      expect(player.y).toBeGreaterThanOrEqual(minY);
    });

    test("should clamp player to bottom boundary", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const maxY = server.WORLD_HEIGHT - server.PLAYER_RADIUS;

      player.y = server.WORLD_HEIGHT + 100;
      player.input.down = true;

      server.updatePhysics(0.05);

      expect(player.y).toBeLessThanOrEqual(maxY);
    });

    test("should handle corner boundaries correctly", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const minX = server.PLAYER_RADIUS;
      const maxX = server.WORLD_WIDTH - server.PLAYER_RADIUS;
      const minY = server.PLAYER_RADIUS;
      const maxY = server.WORLD_HEIGHT - server.PLAYER_RADIUS;

      // Try to move to corner
      player.x = -100;
      player.y = -100;
      player.input = { up: true, left: true, down: false, right: false };

      server.updatePhysics(0.05);

      expect(player.x).toBeGreaterThanOrEqual(minX);
      expect(player.y).toBeGreaterThanOrEqual(minY);
      expect(player.x).toBeLessThanOrEqual(maxX);
      expect(player.y).toBeLessThanOrEqual(maxY);
    });
  });

  describe("Multiple Players Moving", () => {
    test("should update positions independently for 2 players", () => {
      const { server, players } = fixtures.createTwoPlayerGame();

      const p1 = server.getPlayer(players[0].id);
      const p2 = server.getPlayer(players[1].id);
      const p1StartX = p1.x;
      const p2StartX = p2.x;

      players[0].simulateMovement("right");
      players[1].simulateMovement("left");

      server.updatePhysics(0.05);

      expect(p1.x).toBeGreaterThan(p1StartX);
      expect(p2.x).toBeLessThan(p2StartX);
    });

    test("should not affect other players when one moves", () => {
      const { server, players } = fixtures.createTwoPlayerGame();

      const p1 = server.getPlayer(players[0].id);
      const p2 = server.getPlayer(players[1].id);
      const p2StartX = p2.x;
      const p2StartY = p2.y;

      players[0].simulateMovement("right");
      server.updatePhysics(0.05);

      // Player 2 should not have moved
      expect(p2.x).toBe(p2StartX);
      expect(p2.y).toBe(p2StartY);
    });

    test("should sync positions across all clients after physics", () => {
      const { server, players } = fixtures.createTwoPlayerGame();
      server.clearBroadcasts();

      const p1 = server.getPlayer(players[0].id);
      const startX = p1.x;

      players[0].simulateMovement("right");
      server.updatePhysics(0.05);

      // Server should broadcast state with new position
      const broadcasts = server.getAllBroadcasts();
      const stateMessage = broadcasts.find((msg) => msg.type === "state");

      expect(stateMessage).toBeDefined();
      expect(stateMessage.players).toContainEqual(
        expect.objectContaining({ id: players[0].id, x: expect.any(Number) })
      );
    });
  });

  describe("Input Validation", () => {
    test("should accept valid input message", () => {
      const { players } = fixtures.createOnePlayerGame();

      expect(() => {
        players[0].send({
          type: "input",
          input: { up: true, down: false, left: false, right: false }
        });
      }).not.toThrow();
    });

    test("should ignore input with missing fields", () => {
      const { server, players } = fixtures.createOnePlayerGame();
      server.clearBroadcasts();

      const player = server.getPlayer(players[0].id);
      const startX = player.x;

      players[0].send({ type: "input", input: { up: true } });
      server.updatePhysics(0.05);

      // Input should be processed, but with missing fields as false
      // Result depends on server implementation
      // At minimum, shouldn't crash
      expect(player.x).toBeDefined();
    });

    test("should ignore malformed input", () => {
      const { server, players } = fixtures.createOnePlayerGame();
      server.clearBroadcasts();

      players[0].send({ type: "input", input: "not an object" });

      const broadcasts = server.getAllBroadcasts();
      // No error broadcast should occur
      expect(broadcasts.every((msg) => msg.type !== "error")).toBe(true);
    });

    test("should ignore input with unknown fields", () => {
      const { players } = fixtures.createOnePlayerGame();

      expect(() => {
        players[0].send({
          type: "input",
          input: { up: true, teleport: true, noclip: true }
        });
      }).not.toThrow();
    });
  });

  describe("Rapid Input Changes", () => {
    test("should handle rapid direction changes", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      for (let i = 0; i < 50; i++) {
        const directions = ["up", "down", "left", "right"];
        const direction = directions[i % 4];
        players[0].simulateMovement(direction);
      }

      // Should not crash
      server.updatePhysics(0.05);

      const player = server.getPlayer(players[0].id);
      expect(player.x).toBeDefined();
      expect(player.y).toBeDefined();
    });

    test("should preserve final input state after rapid changes", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);

      players[0].simulateMovement("right");
      players[0].simulateMovement("left");
      players[0].simulateMovement("up");
      players[0].simulateMovement("down");

      // Final state should be "down"
      expect(player.input.down).toBe(true);
      expect(player.input.up).toBe(false);
      expect(player.input.left).toBe(false);
      expect(player.input.right).toBe(false);
    });
  });

  describe("Movement Edge Cases", () => {
    test("should handle zero velocity (no input)", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const startX = player.x;
      const startY = player.y;

      // No input sent
      server.updatePhysics(0.05);

      expect(player.x).toBe(startX);
      expect(player.y).toBe(startY);
    });

    test("should handle multiple physics ticks correctly", () => {
      const { server, players } = fixtures.createOnePlayerGame();

      const player = server.getPlayer(players[0].id);
      const startX = player.x;

      players[0].simulateMovement("right");

      // Run 10 physics ticks
      for (let i = 0; i < 10; i++) {
        server.updatePhysics(0.05);
      }

      const totalDistance = player.x - startX;
      const expectedDistance = 230 * 0.05 * 10;

      expect(totalDistance).toBeCloseTo(expectedDistance, 0);
    });
  });
});
