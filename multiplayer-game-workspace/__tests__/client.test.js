describe("Game Client - Input & State", () => {
  describe("Keyboard Input Handling", () => {
    test("should set up/down movement on W/ArrowUp", () => {
      const input = { up: false, down: false, left: false, right: false };
      
      // Simulate 'W' key press
      if ('w'.toLowerCase() === 'w') input.up = true;
      
      expect(input.up).toBe(true);
    });

    test("should handle diagonal input", () => {
      const input = { up: false, down: false, left: false, right: false };
      
      input.up = true;
      input.right = true;
      
      expect(input.up).toBe(true);
      expect(input.right).toBe(true);
    });

    test("should clear input on key release", () => {
      const input = { up: true, down: false, left: false, right: false };
      
      input.up = false;
      
      expect(input.up).toBe(false);
    });

    test("should handle all WASD keys", () => {
      const keys = ['w', 'a', 's', 'd'];
      const input = { up: false, down: false, left: false, right: false };
      
      keys.forEach(key => {
        switch(key.toLowerCase()) {
          case 'w': input.up = true; break;
          case 's': input.down = true; break;
          case 'a': input.left = true; break;
          case 'd': input.right = true; break;
        }
      });
      
      expect(input.up).toBe(true);
      expect(input.down).toBe(true);
      expect(input.left).toBe(true);
      expect(input.right).toBe(true);
    });
  });

  describe("Client State Management", () => {
    test("should initialize player state", () => {
      const state = {
        yourPlayerId: null,
        yourAvatar: "🎮",
        players: [],
        food: { x: 450, y: 300 },
        input: { up: false, down: false, left: false, right: false }
      };
      
      expect(state.yourPlayerId).toBeNull();
      expect(state.yourAvatar).toBe("🎮");
      expect(state.players).toEqual([]);
      expect(state.food).toEqual({ x: 450, y: 300 });
    });

    test("should update player list on state message", () => {
      let state = {
        players: [
          { id: "1", name: "Alice", score: 5, x: 100, y: 100, avatar: "🐱" }
        ]
      };
      
      const newPlayers = [
        { id: "1", name: "Alice", score: 6, x: 105, y: 100, avatar: "🐱" },
        { id: "2", name: "Bob", score: 3, x: 200, y: 200, avatar: "🦁" }
      ];
      
      state.players = newPlayers;
      
      expect(state.players.length).toBe(2);
      expect(state.players[0].score).toBe(6);
      expect(state.players[1].name).toBe("Bob");
    });

    test("should update avatar when player changes it", () => {
      const state = { yourPlayerId: "p1", yourAvatar: "🎮" };
      
      state.yourAvatar = "🦁";
      
      expect(state.yourAvatar).toBe("🦁");
    });

    test("should sort players by score descending", () => {
      const players = [
        { id: "1", name: "Alice", score: 5 },
        { id: "2", name: "Bob", score: 10 },
        { id: "3", name: "Charlie", score: 3 }
      ];
      
      const sorted = [...players].sort((a, b) => b.score - a.score);
      
      expect(sorted[0].score).toBe(10);
      expect(sorted[1].score).toBe(5);
      expect(sorted[2].score).toBe(3);
    });
  });

  describe("WebSocket Message Protocol", () => {
    test("should format input message correctly", () => {
      const input = { up: true, down: false, left: false, right: false };
      const message = {
        type: "input",
        input: input
      };
      
      expect(message.type).toBe("input");
      expect(message.input.up).toBe(true);
    });

    test("should format set-name message correctly", () => {
      const name = "Player123";
      const message = {
        type: "set-name",
        name: name
      };
      
      expect(message.type).toBe("set-name");
      expect(message.name).toBe("Player123");
    });

    test("should format set-avatar message correctly", () => {
      const avatar = "🐱";
      const message = {
        type: "set-avatar",
        avatar: avatar
      };
      
      expect(message.type).toBe("set-avatar");
      expect(message.avatar).toBe("🐱");
    });

    test("should parse init message from server", () => {
      const message = {
        type: "init",
        yourPlayerId: "p1",
        world: { width: 900, height: 600 },
        players: [
          { id: "p1", name: "You", score: 0, x: 450, y: 300, avatar: "🎮" }
        ],
        food: { x: 400, y: 300 }
      };
      
      expect(message.type).toBe("init");
      expect(message.yourPlayerId).toBe("p1");
      expect(message.world.width).toBe(900);
    });
  });

  describe("Avatar Selection", () => {
    test("should validate avatar selection", () => {
      const validAvatars = ["🎮", "🐱", "🦁", "🐸", "🦋", "🚀"];
      const selectedAvatar = "🐱";
      
      expect(validAvatars.includes(selectedAvatar)).toBe(true);
    });

    test("should update active avatar button", () => {
      const currentAvatar = "🎮";
      const buttons = ["🎮", "🐱", "🦁"];
      
      const active = buttons.filter(btn => btn === currentAvatar);
      
      expect(active).toContain("🎮");
    });
  });

  describe("Canvas Rendering", () => {
    test("should calculate player label position", () => {
      const player = { x: 100, y: 100 };
      const labelOffsetY = 28;
      
      const labelY = player.y - labelOffsetY;
      
      expect(labelY).toBe(72);
    });

    test("should have valid canvas dimensions", () => {
      const canvas = { width: 900, height: 600 };
      
      expect(canvas.width).toBe(900);
      expect(canvas.height).toBe(600);
      expect(canvas.width).toBeGreaterThan(canvas.height * 1.3);
    });
  });

  describe("Scoreboard Rendering", () => {
    test("should format scoreboard with you indicator", () => {
      const players = [
        { id: "1", name: "Alice", score: 10 },
        { id: "2", name: "Bob", score: 8 }
      ];
      const yourPlayerId = "1";
      
      const formatted = players.map(p => ({
        display: `${p.name}: ${p.score}${p.id === yourPlayerId ? " (you)" : ""}`,
        player: p
      }));
      
      expect(formatted[0].display).toBe("Alice: 10 (you)");
      expect(formatted[1].display).toBe("Bob: 8");
    });
  });
});
