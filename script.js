const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const modeEl = document.getElementById("mode");
const restartBtn = document.getElementById("restart");
const scoreEls = {
  X: document.getElementById("score-x"),
  O: document.getElementById("score-o"),
  draw: document.getElementById("score-draw"),
};

const score = { X: 0, O: 0, draw: 0 };
let board;
let current;
let gameOver;
let botThinking;

// Build the 9 cells once.
const cells = Array.from({ length: 9 }, (_, i) => {
  const cell = document.createElement("button");
  cell.className = "cell";
  cell.setAttribute("aria-label", `Cell ${i + 1}`);
  cell.addEventListener("click", () => onCellClick(i));
  boardEl.appendChild(cell);
  return cell;
});

function newGame() {
  board = Array(9).fill(null);
  current = "X";
  gameOver = false;
  botThinking = false;
  cells.forEach((cell) => {
    cell.textContent = "";
    cell.className = "cell";
    cell.disabled = false;
  });
  setStatus();
}

function vsBot() {
  return modeEl.value !== "human";
}

function setStatus(text) {
  if (text) {
    statusEl.textContent = text;
  } else if (vsBot()) {
    statusEl.textContent = current === "X" ? "Your turn (X)" : "Bot is thinking...";
  } else {
    statusEl.textContent = `Player ${current}'s turn`;
  }
}

function onCellClick(i) {
  if (gameOver || botThinking || board[i]) return;
  play(i);
  if (!gameOver && vsBot()) {
    botThinking = true;
    setStatus();
    setTimeout(() => {
      botThinking = false;
      play(botMove());
    }, 400);
  }
}

function play(i) {
  board[i] = current;
  cells[i].textContent = current;
  cells[i].classList.add(current.toLowerCase());
  cells[i].disabled = true;

  const winLine = findWinner(board);
  if (winLine) {
    winLine.forEach((j) => cells[j].classList.add("win"));
    endGame(current);
    return;
  }
  if (board.every(Boolean)) {
    endGame("draw");
    return;
  }
  current = current === "X" ? "O" : "X";
  setStatus();
}

function endGame(result) {
  gameOver = true;
  cells.forEach((cell) => (cell.disabled = true));
  score[result] += 1;
  scoreEls[result].textContent = score[result];

  if (result === "draw") {
    setStatus("It's a draw!");
  } else if (vsBot()) {
    setStatus(result === "X" ? "You win! 🎉" : "The bot wins!");
  } else {
    setStatus(`Player ${result} wins! 🎉`);
  }
}

function findWinner(b) {
  return LINES.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d]) || null;
}

function emptyCells(b) {
  return b.flatMap((v, i) => (v ? [] : [i]));
}

function botMove() {
  const free = emptyCells(board);
  if (modeEl.value === "random") {
    return free[Math.floor(Math.random() * free.length)];
  }
  return bestMove(board);
}

// Minimax: the bot (O) picks the move with the best guaranteed outcome.
// Ties between equally good moves are broken randomly so games vary.
function bestMove(b) {
  let bestScore = -Infinity;
  let choices = [];
  for (const i of emptyCells(b)) {
    b[i] = "O";
    const s = minimax(b, false, 0);
    b[i] = null;
    if (s > bestScore) {
      bestScore = s;
      choices = [i];
    } else if (s === bestScore) {
      choices.push(i);
    }
  }
  return choices[Math.floor(Math.random() * choices.length)];
}

function minimax(b, botTurn, depth) {
  const win = findWinner(b);
  if (win) return b[win[0]] === "O" ? 10 - depth : depth - 10;
  const free = emptyCells(b);
  if (free.length === 0) return 0;

  let best = botTurn ? -Infinity : Infinity;
  for (const i of free) {
    b[i] = botTurn ? "O" : "X";
    const s = minimax(b, !botTurn, depth + 1);
    b[i] = null;
    best = botTurn ? Math.max(best, s) : Math.min(best, s);
  }
  return best;
}

restartBtn.addEventListener("click", newGame);
modeEl.addEventListener("change", () => {
  score.X = score.O = score.draw = 0;
  Object.keys(scoreEls).forEach((k) => (scoreEls[k].textContent = "0"));
  newGame();
});

newGame();
