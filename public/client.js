const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreboardEl = document.getElementById("scoreboard");
const statusEl = document.getElementById("status");
const nameInput = document.getElementById("nameInput");
const setNameButton = document.getElementById("setNameButton");
const avatarPickerEl = document.getElementById("avatarPicker");
const spawnAIButton = document.getElementById("spawnAIButton");
const aiStatusEl = document.getElementById("aiStatus");

const state = {
  yourPlayerId: null,
  yourAvatar: "🎮",
  world: {
    width: canvas.width,
    height: canvas.height,
    playerRadius: 16,
    foodRadius: 10
  },
  players: [],
  food: { x: canvas.width / 2, y: canvas.height / 2 },
  input: {
    up: false,
    down: false,
    left: false,
    right: false
  }
};

const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
const socket = new WebSocket(`${protocol}//${window.location.host}`);

socket.addEventListener("open", () => {
  statusEl.textContent = "Connected";
});

socket.addEventListener("close", () => {
  statusEl.textContent = "Disconnected";
});

socket.addEventListener("message", (event) => {
  let message;
  try {
    message = JSON.parse(event.data);
  } catch {
    return;
  }

  if (message.type === "init") {
    state.yourPlayerId = message.yourPlayerId;
    state.world = message.world;
    state.players = message.players;
    state.food = message.food;
    
    const yourPlayer = message.players.find(p => p.id === message.yourPlayerId);
    if (yourPlayer) {
      state.yourAvatar = yourPlayer.avatar;
    }
  }

  if (message.type === "state") {
    state.players = message.players;
    state.food = message.food;
  }

  if (message.type === "food-collected") {
    state.food = message.food;
  }

  if (message.type === "player-updated" && message.player) {
    const player = state.players.find(p => p.id === message.player.id);
    if (player && message.player.avatar) {
      player.avatar = message.player.avatar;
      if (player.id === state.yourPlayerId) {
        state.yourAvatar = message.player.avatar;
        updateAvatarButtons();
      }
    }
  }

  updateScoreboard();
});

function sendInput() {
  if (socket.readyState !== WebSocket.OPEN) return;
  socket.send(
    JSON.stringify({
      type: "input",
      input: state.input
    })
  );
}

function setInputKey(key, isPressed) {
  const previous = { ...state.input };

  if (key === "ArrowUp" || key === "w" || key === "W") state.input.up = isPressed;
  if (key === "ArrowDown" || key === "s" || key === "S") state.input.down = isPressed;
  if (key === "ArrowLeft" || key === "a" || key === "A") state.input.left = isPressed;
  if (key === "ArrowRight" || key === "d" || key === "D") state.input.right = isPressed;

  if (
    previous.up !== state.input.up ||
    previous.down !== state.input.down ||
    previous.left !== state.input.left ||
    previous.right !== state.input.right
  ) {
    sendInput();
  }
}

window.addEventListener("keydown", (event) => {
  setInputKey(event.key, true);
});

window.addEventListener("keyup", (event) => {
  setInputKey(event.key, false);
});

setNameButton.addEventListener("click", () => {
  const name = nameInput.value.trim();
  if (!name || socket.readyState !== WebSocket.OPEN) return;

  socket.send(
    JSON.stringify({
      type: "set-name",
      name
    })
  );
});

function initAvatarPicker() {
  const avatars = ["🎮", "🐱", "🦁", "🐸", "🦋", "🚀"];
  
  avatars.forEach((avatar) => {
    const btn = document.createElement("button");
    btn.className = "avatarBtn";
    btn.textContent = avatar;
    btn.addEventListener("click", () => {
      state.yourAvatar = avatar;
      updateAvatarButtons();
      
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: "set-avatar",
            avatar
          })
        );
      }
    });
    avatarPickerEl.appendChild(btn);
  });
  
  updateAvatarButtons();
}

function updateAvatarButtons() {
  const buttons = avatarPickerEl.querySelectorAll(".avatarBtn");
  buttons.forEach((btn) => {
    if (btn.textContent === state.yourAvatar) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
}

// Spawn AI Player
spawnAIButton.addEventListener("click", async () => {
  try {
    spawnAIButton.disabled = true;
    aiStatusEl.textContent = "Spawning AI...";
    
    const response = await fetch("/api/spawn-ai", { method: "POST" });
    
    if (!response.ok) {
      const error = await response.json();
      aiStatusEl.textContent = `⚠️ ${error.error}`;
      return;
    }
    
    const data = await response.json();
    aiStatusEl.textContent = `✅ ${data.name} joined!`;
    
    setTimeout(() => {
      aiStatusEl.textContent = "";
    }, 3000);
  } catch (err) {
    aiStatusEl.textContent = "❌ Error spawning AI";
    console.error("Failed to spawn AI:", err);
  } finally {
    spawnAIButton.disabled = false;
  }
});

function updateScoreboard() {
  const sorted = [...state.players].sort((a, b) => b.score - a.score);

  scoreboardEl.innerHTML = "";
  for (const player of sorted) {
    const li = document.createElement("li");
    const isYou = player.id === state.yourPlayerId;
    li.textContent = `${player.name}: ${player.score}${isYou ? " (you)" : ""}`;
    li.style.color = player.color;
    scoreboardEl.appendChild(li);
  }
}

function drawArena() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#eef8e8";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#2d4f6b";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);

  ctx.fillStyle = "#ffd60a";
  ctx.beginPath();
  ctx.arc(state.food.x, state.food.y, state.world.foodRadius, 0, Math.PI * 2);
  ctx.fill();

  for (const player of state.players) {
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(player.x, player.y, state.world.playerRadius, 0, Math.PI * 2);
    ctx.fill();

    // Draw avatar emoji above player
    ctx.font = "18px Arial";
    ctx.textAlign = "center";
    ctx.fillText(player.avatar || "🎮", player.x, player.y - 28);

    const isYou = player.id === state.yourPlayerId;
    ctx.fillStyle = "#1b263b";
    ctx.font = isYou ? "bold 13px Segoe UI" : "12px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText(player.name + (isYou ? " (you)" : ""), player.x, player.y - 10);
  }

  window.requestAnimationFrame(drawArena);
}

initAvatarPicker();
updateScoreboard();
drawArena();
