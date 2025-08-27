/* ====== Snake (works in any modern browser) ====== */
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl  = document.getElementById("best");
const restartBtn = document.getElementById("restartBtn");

const CELL = 20;                       // one grid cell = 20px
const COLS = canvas.width / CELL;      // 20
const ROWS = canvas.height / CELL;     // 20
const STEP_MS = 300;                   // speed (lower = faster)

let snake, dir, nextDir, food, score, loop, inputLocked;

// local high score
const BEST_KEY = "snake_best";
let best = Number(localStorage.getItem(BEST_KEY) || 0);
bestEl.textContent = "Best: " + best;

/* ---------- Start / Reset ---------- */
function reset() {
  snake = [
    { x: 8 * CELL, y: 10 * CELL },
    { x: 7 * CELL, y: 10 * CELL },
    { x: 6 * CELL, y: 10 * CELL },
  ];
  dir = { x: 1, y: 0 };     // moving right
  nextDir = { x: 1, y: 0 };
  score = 0;
  scoreEl.textContent = "Score: 0";
  spawnFood();
  inputLocked = false;
  if (loop) clearInterval(loop);
  loop = setInterval(tick, STEP_MS);
  canvas.focus();           // ensure arrow keys go to the game
}

/* ---------- Food placement (never on snake) ---------- */
function spawnFood() {
  let fx, fy, clash;
  do {
    fx = Math.floor(Math.random() * COLS) * CELL;
    fy = Math.floor(Math.random() * ROWS) * CELL;
    clash = snake.some(seg => seg.x === fx && seg.y === fy);
  } while (clash);
  food = { x: fx, y: fy };
}

/* ---------- Input ---------- */
document.addEventListener("keydown", (e) => {
  const k = e.key;
  // prevent page scrolling on arrows/space
  if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(k)) e.preventDefault();
  if (inputLocked) return;

  // block 180° turns by checking current dir
  if ((k === "ArrowLeft"  || k === "a") && dir.x !==  1) nextDir = { x: -1, y:  0 };
  if ((k === "ArrowRight" || k === "d") && dir.x !== -1) nextDir = { x:  1, y:  0 };
  if ((k === "ArrowUp"    || k === "w") && dir.y !==  1) nextDir = { x:  0, y: -1 };
  if ((k === "ArrowDown"  || k === "s") && dir.y !== -1) nextDir = { x:  0, y:  1 };
  if (k === "r" || k === "R") reset();

  inputLocked = true; // one turn per tick
});
restartBtn.addEventListener("click", reset);

/* ---------- Game loop ---------- */
function tick() {
  // apply queued direction once per frame
  dir = nextDir;

  // compute new head
  const head = { x: snake[0].x + dir.x * CELL, y: snake[0].y + dir.y * CELL };

  // collisions: wall
  if (head.x < 0 || head.y < 0 || head.x >= canvas.width || head.y >= canvas.height) {
    return gameOver();
  }
  // collisions: self
  if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
    return gameOver();
  }

  // move: add head
  snake.unshift(head);

  // eat?
  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = "Score: " + score;
    if (score > best) {
      best = score;
      localStorage.setItem(BEST_KEY, best);
      bestEl.textContent = "Best: " + best;
    }
    spawnFood();
  } else {
    snake.pop(); // no food: remove tail
  }

  draw();
  inputLocked = false;
}

/* ---------- Render ---------- */
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // optional faint grid (comment out if you don't want it)
  ctx.save();
  ctx.globalAlpha = 0.08;
  for (let x = 0; x <= canvas.width; x += CELL) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += CELL) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }
  ctx.restore();

  // snake
  for (let i = 0; i < snake.length; i++) {
    ctx.fillStyle = (i === 0) ? "#800080" : "#9370DB"; // head darker
    ctx.fillRect(snake[i].x, snake[i].y, CELL, CELL);
    ctx.strokeStyle = "#ffffff";
    ctx.strokeRect(snake[i].x, snake[i].y, CELL, CELL);
  }

  // food
  ctx.fillStyle = "#ff3b3b";
  ctx.fillRect(food.x, food.y, CELL, CELL);
}

/* ---------- Game over ---------- */
function gameOver() {
  clearInterval(loop);
  draw(); // show final position
  setTimeout(() => {
    alert("Game Over! Score: " + score + "\nPress OK and click Restart (or press R).");
  }, 10);
}

/* ---------- Boot ---------- */
window.addEventListener("load", reset);
