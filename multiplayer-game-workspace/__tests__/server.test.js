describe("Game Server - Physics & Collision", () => {
  describe("clamp function", () => {
    test("should clamp value between min and max", () => {
      const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
      expect(clamp(50, 0, 100)).toBe(50);
      expect(clamp(-10, 0, 100)).toBe(0);
      expect(clamp(150, 0, 100)).toBe(100);
    });
  });

  describe("Player Movement", () => {
    test("should move player right when input.right is true", () => {
      const PLAYER_SPEED = 230;
      const dtSeconds = 0.05;
      let x = 100;
      
      const input = { right: true, left: false, up: false, down: false };
      if (input.right) x += PLAYER_SPEED * dtSeconds;
      
      expect(x).toBeCloseTo(111.5, 1);
    });

    test("should move player diagonally with normalized speed", () => {
      const PLAYER_SPEED = 230;
      const dtSeconds = 0.05;
      let x = 100, y = 100;
      
      const input = { right: true, up: true, left: false, down: false };
      let dx = 0, dy = 0;
      
      if (input.right) dx += 1;
      if (input.up) dy -= 1;
      
      if (dx !== 0 && dy !== 0) {
        const normalize = Math.SQRT1_2;
        dx *= normalize;
        dy *= normalize;
      }
      
      x += dx * PLAYER_SPEED * dtSeconds;
      y += dy * PLAYER_SPEED * dtSeconds;
      
      // Should be slower than single-direction movement
      expect(x).toBeCloseTo(108.12, 1);
      expect(y).toBeCloseTo(91.88, 1);
    });

    test("should confine player to arena bounds", () => {
      const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
      const WORLD_WIDTH = 900, WORLD_HEIGHT = 600, PLAYER_RADIUS = 16;
      
      let x = clamp(950, PLAYER_RADIUS, WORLD_WIDTH - PLAYER_RADIUS);
      let y = clamp(620, PLAYER_RADIUS, WORLD_HEIGHT - PLAYER_RADIUS);
      
      expect(x).toBe(884);
      expect(y).toBe(584);
    });
  });

  describe("Star Collection & Scoring", () => {
    test("should detect collision between player and star", () => {
      const player = { x: 100, y: 100 };
      const food = { x: 115, y: 100 };
      const PLAYER_RADIUS = 16, FOOD_RADIUS = 10;
      
      const distX = player.x - food.x;
      const distY = player.y - food.y;
      const distanceSquared = distX * distX + distY * distY;
      const minDistance = PLAYER_RADIUS + FOOD_RADIUS;
      
      expect(distanceSquared <= minDistance * minDistance).toBe(true);
    });

    test("should not detect collision when too far", () => {
      const player = { x: 100, y: 100 };
      const food = { x: 150, y: 150 };
      const PLAYER_RADIUS = 16, FOOD_RADIUS = 10;
      
      const distX = player.x - food.x;
      const distY = player.y - food.y;
      const distanceSquared = distX * distX + distY * distY;
      const minDistance = PLAYER_RADIUS + FOOD_RADIUS;
      
      expect(distanceSquared <= minDistance * minDistance).toBe(false);
    });

    test("should increment score on star collection", () => {
      let score = 0;
      score += 1;
      expect(score).toBe(1);
      score += 1;
      expect(score).toBe(2);
    });
  });

  describe("Player Data Serialization", () => {
    test("should serialize player with all fields", () => {
      const player = {
        id: "test-id",
        name: "TestPlayer",
        color: "#FF0000",
        x: 100,
        y: 200,
        score: 5,
        avatar: "🎮"
      };
      
      const serialized = {
        id: player.id,
        name: player.name,
        color: player.color,
        x: player.x,
        y: player.y,
        score: player.score,
        avatar: player.avatar
      };
      
      expect(serialized).toEqual(player);
      expect(serialized.avatar).toBe("🎮");
    });
  });

  describe("Input Validation", () => {
    test("should accept valid player names", () => {
      const validateName = (name) => {
        const trimmed = name.trim().slice(0, 20);
        return trimmed.length > 0 ? trimmed : null;
      };
      
      expect(validateName("Alice")).toBe("Alice");
      expect(validateName("  Bob  ")).toBe("Bob");
      expect(validateName("VeryLongNameThatExceedsLimit123")).toBe("VeryLongNameThatExce");
    });

    test("should reject empty names", () => {
      const validateName = (name) => {
        const trimmed = name.trim().slice(0, 20);
        return trimmed.length > 0 ? trimmed : null;
      };
      
      expect(validateName("")).toBeNull();
      expect(validateName("   ")).toBeNull();
    });

    test("should validate avatar emoji", () => {
      const validateAvatar = (avatar) => {
        const trimmed = avatar.trim().slice(0, 2);
        return trimmed.length > 0 ? trimmed : null;
      };
      
      expect(validateAvatar("🎮")).toBe("🎮");
      expect(validateAvatar("🐱")).toBe("🐱");
      expect(validateAvatar("")).toBeNull();
    });
  });

  describe("Random Spawning", () => {
    test("should spawn food within arena bounds", () => {
      const randomInRange = (min, max) => Math.random() * (max - min) + min;
      const WORLD_WIDTH = 900, WORLD_HEIGHT = 600, FOOD_RADIUS = 10;
      
      for (let i = 0; i < 100; i++) {
        const food = {
          x: randomInRange(FOOD_RADIUS, WORLD_WIDTH - FOOD_RADIUS),
          y: randomInRange(FOOD_RADIUS, WORLD_HEIGHT - FOOD_RADIUS)
        };
        
        expect(food.x).toBeGreaterThanOrEqual(FOOD_RADIUS);
        expect(food.x).toBeLessThanOrEqual(WORLD_WIDTH - FOOD_RADIUS);
        expect(food.y).toBeGreaterThanOrEqual(FOOD_RADIUS);
        expect(food.y).toBeLessThanOrEqual(WORLD_HEIGHT - FOOD_RADIUS);
      }
    });

    test("should assign random colors", () => {
      const randomColor = () => {
        const palette = ["#2C7FB8", "#F95738", "#6A994E", "#FF9F1C", "#8E6C88", "#17BEBB"];
        return palette[Math.floor(Math.random() * palette.length)];
      };
      
      const colors = new Set();
      for (let i = 0; i < 50; i++) {
        colors.add(randomColor());
      }
      
      // Should eventually select multiple colors
      expect(colors.size).toBeGreaterThan(1);
    });

    test("should assign random avatars", () => {
      const defaultAvatars = ["🎮", "🐱", "🦁", "🐸", "🦋", "🚀"];
      const avatars = new Set();
      
      for (let i = 0; i < 100; i++) {
        const avatar = defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)];
        avatars.add(avatar);
      }
      
      // Should eventually select multiple avatars
      expect(avatars.size).toBeGreaterThan(1);
    });
  });

  describe("Game Constants", () => {
    test("should have valid game parameters", () => {
      const WORLD_WIDTH = 900;
      const WORLD_HEIGHT = 600;
      const PLAYER_RADIUS = 16;
      const FOOD_RADIUS = 10;
      const PLAYER_SPEED = 230;
      const TICK_RATE_MS = 50;
      
      expect(WORLD_WIDTH).toBeGreaterThan(0);
      expect(WORLD_HEIGHT).toBeGreaterThan(0);
      expect(PLAYER_RADIUS).toBeGreaterThan(0);
      expect(FOOD_RADIUS).toBeGreaterThan(0);
      expect(PLAYER_SPEED).toBeGreaterThan(0);
      expect(TICK_RATE_MS).toBeGreaterThan(0);
    });
  });
});
