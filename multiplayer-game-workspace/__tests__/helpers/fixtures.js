/**
 * Test Fixtures
 * Pre-built game states for common integration test scenarios
 */

const MockGameServer = require("./mockServer");
const MockGameClient = require("./mockClient");

const fixtures = {
  /**
   * Empty server with no players
   */
  createEmptyServer() {
    return new MockGameServer();
  },

  /**
   * Server with 1 player connected
   */
  createOnePlayerGame() {
    const server = new MockGameServer();
    const player1 = new MockGameClient("p1");
    player1.connect(server);
    server.clearBroadcasts();

    return { server, players: [player1] };
  },

  /**
   * Server with 2 players connected
   */
  createTwoPlayerGame() {
    const server = new MockGameServer();
    const player1 = new MockGameClient("p1");
    const player2 = new MockGameClient("p2");

    player1.connect(server);
    server.clearBroadcasts();
    player1.clearMessages();

    player2.connect(server);
    server.clearBroadcasts();
    player1.clearMessages();
    player2.clearMessages();

    return { server, players: [player1, player2] };
  },

  /**
   * Server with 3 players connected
   */
  createThreePlayerGame() {
    const server = new MockGameServer();
    const player1 = new MockGameClient("p1");
    const player2 = new MockGameClient("p2");
    const player3 = new MockGameClient("p3");

    player1.connect(server);
    server.clearBroadcasts();

    player2.connect(server);
    server.clearBroadcasts();
    player1.clearMessages();
    player2.clearMessages();

    player3.connect(server);
    server.clearBroadcasts();
    player1.clearMessages();
    player2.clearMessages();
    player3.clearMessages();

    return { server, players: [player1, player2, player3] };
  },

  /**
   * Server with players positioned near a star
   */
  createPlayerNearStarGame() {
    const server = new MockGameServer();
    const player = new MockGameClient("p1");

    player.connect(server);
    server.clearBroadcasts();
    player.clearMessages();

    // Move player directly to star position
    const starX = server.food.x;
    const starY = server.food.y;
    const serverPlayer = server.getPlayer("p1");
    serverPlayer.x = starX - 5;
    serverPlayer.y = starY;

    return { server, player };
  },

  /**
   * Server with 2 players racing for star
   */
  createTwoPlayersRacingForStar() {
    const server = new MockGameServer();
    const player1 = new MockGameClient("p1");
    const player2 = new MockGameClient("p2");

    player1.connect(server);
    player2.connect(server);
    server.clearBroadcasts();
    player1.clearMessages();
    player2.clearMessages();

    // Position player 1 closer to star
    const p1 = server.getPlayer("p1");
    const p2 = server.getPlayer("p2");
    p1.x = server.food.x - 10;
    p1.y = server.food.y;
    p2.x = server.food.x - 100;
    p2.y = server.food.y;

    return { server, players: [player1, player2] };
  }
};

module.exports = fixtures;
