const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const finalScoreElement = document.getElementById("finalScore");
const pauseScoreElement = document.getElementById("pauseScore");
const gameOverElement = document.getElementById("gameOver");
const pauseOverlayElement = document.getElementById("pauseOverlay");
const countdownOverlayElement = document.getElementById("countdownOverlay");
const countdownElement = document.getElementById("countdown");
const restartBtn = document.getElementById("restartBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");

// Mobile control buttons
const upBtn = document.getElementById("upBtn");
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const downBtn = document.getElementById("downBtn");

const box = 20;
let snake = [{ x: 9 * box, y: 9 * box }];
let direction = "RIGHT";
let score = 0;
let gameInterval;
let gameRunning = false;
let gamePaused = false;

// Colors
const colors = {
  snakeHead: "#00ff88",
  snakeBody: "#00cc6a",
  food: "#ff6b6b",
  background: "#1a1a2e",
  grid: "rgba(255, 255, 255, 0.05)"
};

// Generate food not on snake
function generateFood() {
  let newFood;
  let attempts = 0;
  const maxAttempts = 100;
  
  do {
    newFood = {
      x: Math.floor(Math.random() * (canvas.width / box)) * box,
      y: Math.floor(Math.random() * (canvas.height / box)) * box
    };
    attempts++;
    
    // Prevent infinite loop
    if (attempts > maxAttempts) {
      console.warn("Max attempts reached for food generation");
      break;
    }
  } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
  
  return newFood;
}

let food = generateFood();

// Draw grid background
function drawGrid() {
  ctx.strokeStyle = colors.grid;
  ctx.lineWidth = 1;
  
  for (let x = 0; x < canvas.width; x += box) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  
  for (let y = 0; y < canvas.height; y += box) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

// Draw snake with gradient and rounded corners
function drawSnake() {
  snake.forEach((segment, index) => {
    const isHead = index === 0;
    const radius = isHead ? 6 : 4;
    
    ctx.fillStyle = isHead ? colors.snakeHead : colors.snakeBody;
    
    // Draw rounded rectangle (fallback for older browsers)
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(segment.x, segment.y, box, box, radius);
      ctx.fill();
    } else {
      // Fallback: regular rect with rounded corners simulation
      ctx.fillRect(segment.x, segment.y, box, box);
    }
    
    // Add eyes to snake head
    if (isHead) {
      ctx.fillStyle = "#000";
      const eyeSize = 4;
      
      // Adjust eye positions based on direction
      if (direction === "RIGHT") {
        ctx.fillRect(segment.x + box - 6, segment.y + 5, eyeSize, eyeSize);
        ctx.fillRect(segment.x + box - 6, segment.y + box - 9, eyeSize, eyeSize);
      } else if (direction === "LEFT") {
        ctx.fillRect(segment.x + 2, segment.y + 5, eyeSize, eyeSize);
        ctx.fillRect(segment.x + 2, segment.y + box - 9, eyeSize, eyeSize);
      } else if (direction === "UP") {
        ctx.fillRect(segment.x + 5, segment.y + 2, eyeSize, eyeSize);
        ctx.fillRect(segment.x + box - 9, segment.y + 2, eyeSize, eyeSize);
      } else if (direction === "DOWN") {
        ctx.fillRect(segment.x + 5, segment.y + box - 6, eyeSize, eyeSize);
        ctx.fillRect(segment.x + box - 9, segment.y + box - 6, eyeSize, eyeSize);
      }
    }
  });
}

// Draw food with pulsing animation
function drawFood() {
  const pulse = Math.sin(Date.now() / 200) * 2 + 2;
  
  ctx.fillStyle = colors.food;
  ctx.shadowColor = "rgba(255, 107, 107, 0.8)";
  ctx.shadowBlur = 10 + pulse;
  
  ctx.beginPath();
  ctx.arc(food.x + box/2, food.y + box/2, box/2 - 2, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.shadowBlur = 0;
}

// Update score display
function updateScore() {
  scoreElement.textContent = score;
  scoreElement.classList.add("pulse");
  setTimeout(() => scoreElement.classList.remove("pulse"), 300);
}

// Game over handling
function gameOver() {
  clearInterval(gameInterval);
  gameRunning = false;
  finalScoreElement.textContent = score;
  gameOverElement.classList.remove("hidden");
}

// Start countdown before resuming game
function startCountdown() {
  pauseOverlayElement.classList.add("hidden");
  countdownOverlayElement.classList.remove("hidden");
  
  let count = 3;
  countdownElement.textContent = count;
  
  const countdownInterval = setInterval(() => {
    count--;
    
    if (count <= 0) {
      clearInterval(countdownInterval);
      countdownOverlayElement.classList.add("hidden");
      gamePaused = false;  // Ensure paused is false after countdown
      startGame();
    } else {
      countdownElement.textContent = count;
    }
  }, 1000);
}

// Toggle pause
function togglePause() {
  if (gameOverElement.classList.contains("hidden") === false) return;
  
  if (gameRunning && !gamePaused) {
    // Pause the game
    clearInterval(gameInterval);
    gamePaused = true;
    gameRunning = false;  // FIX: Set to false so interval restarts on resume
    pauseScoreElement.textContent = score;
    pauseOverlayElement.classList.remove("hidden");
    pauseBtn.textContent = "Resume";
  } else if (gamePaused) {
    // Start countdown before resuming
    startCountdown();
    pauseBtn.textContent = "Pause";
    // Note: gamePaused is set to false in startCountdown() after the countdown finishes
  }
}

// Reset game
function resetGame() {
  snake = [{ x: 9 * box, y: 9 * box }];
  direction = "RIGHT";
  score = 0;
  updateScore();
  food = generateFood();
  gameOverElement.classList.add("hidden");
  pauseOverlayElement.classList.add("hidden");
  pauseBtn.textContent = "Pause";
  gameRunning = false;  // Ensure clean start
  gamePaused = false;
  startCountdown();
}

// Main game loop
function drawGame() {
  if (!gameRunning) return;
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawSnake();
  drawFood();
  
  // Move snake head
  let snakeX = snake[0].x;
  let snakeY = snake[0].y;
  
  if (direction === "LEFT") snakeX -= box;
  if (direction === "UP") snakeY -= box;
  if (direction === "RIGHT") snakeX += box;
  if (direction === "DOWN") snakeY += box;
  
  const newHead = { x: snakeX, y: snakeY };
  
  // Check food collision
  if (snakeX === food.x && snakeY === food.y) {
    food = generateFood();
    score++;
    updateScore();
  } else {
    snake.pop();
  }
  
  // Check wall collision
  if (
    snakeX < 0 ||
    snakeY < 0 ||
    snakeX >= canvas.width ||
    snakeY >= canvas.height
  ) {
    gameOver();
    return;
  }
  
  // Check self collision
  for (let i = 0; i < snake.length; i++) {
    if (newHead.x === snake[i].x && newHead.y === snake[i].y) {
      gameOver();
      return;
    }
  }
  
  snake.unshift(newHead);
}

// Start game
function startGame() {
  if (!gameRunning) {
    gameRunning = true;
    gameInterval = setInterval(drawGame, 100);
  }
}

// Keyboard controls
document.addEventListener("keydown", (event) => {
  if (event.key === " ") {
    // Space bar to pause/resume
    togglePause();
    return;
  }
  
  if (!gameRunning || gamePaused) return;
  
  if (event.key === "ArrowLeft" && direction !== "RIGHT") {
    direction = "LEFT";
    leftBtn.classList.add("glow");
    setTimeout(() => leftBtn.classList.remove("glow"), 200);
  }
  else if (event.key === "ArrowUp" && direction !== "DOWN") {
    direction = "UP";
    upBtn.classList.add("glow");
    setTimeout(() => upBtn.classList.remove("glow"), 200);
  }
  else if (event.key === "ArrowRight" && direction !== "LEFT") {
    direction = "RIGHT";
    rightBtn.classList.add("glow");
    setTimeout(() => rightBtn.classList.remove("glow"), 200);
  }
  else if (event.key === "ArrowDown" && direction !== "UP") {
    direction = "DOWN";
    downBtn.classList.add("glow");
    setTimeout(() => downBtn.classList.remove("glow"), 200);
  }
});

// Mobile controls
upBtn.addEventListener("click", () => {
  if (!gameRunning || gamePaused) return;
  if (direction !== "DOWN") {
    direction = "UP";
    upBtn.classList.add("glow");
    setTimeout(() => upBtn.classList.remove("glow"), 200);
  }
});

leftBtn.addEventListener("click", () => {
  if (!gameRunning || gamePaused) return;
  if (direction !== "RIGHT") {
    direction = "LEFT";
    leftBtn.classList.add("glow");
    setTimeout(() => leftBtn.classList.remove("glow"), 200);
  }
});

rightBtn.addEventListener("click", () => {
  if (!gameRunning || gamePaused) return;
  if (direction !== "LEFT") {
    direction = "RIGHT";
    rightBtn.classList.add("glow");
    setTimeout(() => rightBtn.classList.remove("glow"), 200);
  }
});

downBtn.addEventListener("click", () => {
  if (!gameRunning || gamePaused) return;
  if (direction !== "UP") {
    direction = "DOWN";
    downBtn.classList.add("glow");
    setTimeout(() => downBtn.classList.remove("glow"), 200);
  }
});

// Restart button
restartBtn.addEventListener("click", resetGame);

// Pause button
pauseBtn.addEventListener("click", togglePause);

// Resume button
resumeBtn.addEventListener("click", togglePause);

// Initialize game with countdown
startCountdown();