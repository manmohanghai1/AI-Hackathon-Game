/**
 * AI Player Controller - Basic Difficulty
 * 
 * Simple AI that:
 * - Moves toward food with added angle noise (±15°)
 * - 30% of time ignores food and moves randomly
 * - Updates direction every 500ms (slower than physics tick)
 * - Uses same physics engine as human players
 */

class AIPlayer {
  constructor(constants) {
    this.WORLD_WIDTH = constants.WORLD_WIDTH;
    this.WORLD_HEIGHT = constants.WORLD_HEIGHT;
    this.PLAYER_SPEED = constants.PLAYER_SPEED;
    this.PLAYER_RADIUS = constants.PLAYER_RADIUS;
    this.FOOD_RADIUS = constants.FOOD_RADIUS;

    // AI behavior parameters (basic difficulty)
    this.DECISION_INTERVAL_MS = 500; // Update direction every 500ms
    this.RANDOM_ACTION_CHANCE = 0.3; // 30% chance to ignore food
    this.ANGLE_NOISE_DEGREES = 15; // ±15° noise on direction
    this.RANDOM_MOVE_DISTANCE = 200; // Random move distance when not targeting food

    // State tracking
    this.lastDecisionTime = Date.now();
    this.currentInput = { up: false, down: false, left: false, right: false };
  }

  /**
   * Calculate next input for the AI player
   * Called every 500ms (or less frequently)
   * @param {Object} player - Current player state (x, y)
   * @param {Object} food - Food position (x, y)
   * @param {Array} otherPlayers - Other players (for future: collision avoidance)
   * @returns {Object} Input state {up, down, left, right}
   */
  calculateInput(player, food, otherPlayers = []) {
    const now = Date.now();
    
    // Only recalculate every DECISION_INTERVAL_MS
    if (now - this.lastDecisionTime < this.DECISION_INTERVAL_MS) {
      return this.currentInput;
    }

    this.lastDecisionTime = now;

    // Decide: target food or move randomly?
    if (Math.random() < this.RANDOM_ACTION_CHANCE) {
      // Random movement (30% of time)
      this.currentInput = this._generateRandomInput();
    } else {
      // Target food with noise (70% of time)
      this.currentInput = this._generateFoodTargetInput(player, food);
    }

    return this.currentInput;
  }

  /**
   * Generate random input state
   * @returns {Object} Random directional input
   */
  _generateRandomInput() {
    const directions = ["up", "down", "left", "right"];
    const choice = directions[Math.floor(Math.random() * directions.length)];

    return {
      up: choice === "up",
      down: choice === "down",
      left: choice === "left",
      right: choice === "right"
    };
  }

  /**
   * Generate input to move toward food with angle noise
   * @param {Object} player - Current player position
   * @param {Object} food - Food position
   * @returns {Object} Directional input with noise applied
   */
  _generateFoodTargetInput(player, food) {
    // Vector from player to food
    let dx = food.x - player.x;
    let dy = food.y - player.y;

    // Add angle noise: rotate direction by ±ANGLE_NOISE_DEGREES
    const angle = Math.atan2(dy, dx);
    const noiseRadians = (Math.random() * 2 - 1) * (this.ANGLE_NOISE_DEGREES * Math.PI / 180);
    const noisyAngle = angle + noiseRadians;

    // Convert back to direction
    dx = Math.cos(noisyAngle);
    dy = Math.sin(noisyAngle);

    // Determine which directions to press (cardinal/diagonal)
    // If noisy angle is pointing roughly up, down, left, right, press those keys
    const input = {
      up: dy < -0.3,    // Up: if dy is significantly negative
      down: dy > 0.3,   // Down: if dy is significantly positive
      left: dx < -0.3,  // Left: if dx is significantly negative
      right: dx > 0.3   // Right: if dx is significantly positive
    };

    return input;
  }

  /**
   * Get current input state (for debugging)
   * @returns {Object} Current input state
   */
  getInput() {
    return { ...this.currentInput };
  }

  /**
   * Reset AI state (for testing or respawning)
   */
  reset() {
    this.lastDecisionTime = Date.now();
    this.currentInput = { up: false, down: false, left: false, right: false };
  }
}

module.exports = AIPlayer;
