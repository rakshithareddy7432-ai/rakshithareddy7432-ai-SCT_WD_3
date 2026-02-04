const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("statusText");
const restartBtn = document.getElementById("restartBtn");
const resetScoreBtn = document.getElementById("resetScoreBtn");

const xWinsText = document.getElementById("xWins");
const oWinsText = document.getElementById("oWins");
const drawsText = document.getElementById("draws");

const playerXInput = document.getElementById("playerX");
const playerOInput = document.getElementById("playerO");
const xNameText = document.getElementById("xName");
const oNameText = document.getElementById("oName");

const modeRadios = document.querySelectorAll("input[name='mode']");

// 🔊 Sounds
const clickSound = new Audio("sounds/click.mp3");
const winSound = new Audio("sounds/win.mp3");
const drawSound = new Audio("sounds/draw.mp3");
const startSound = new Audio("sounds/start.mp3");

let currentPlayer = "X";
let board = ["", "", "", "", "", "", "", "", ""];
let running = true;

let xWins = 0;
let oWins = 0;
let draws = 0;

let mode = "pvp"; // default mode

const winPatterns = [
  [0,1,2],
  [3,4,5],
  [6,7,8],
  [0,3,6],
  [1,4,7],
  [2,5,8],
  [0,4,8],
  [2,4,6]
];

// Mode Change
modeRadios.forEach(radio => {
  radio.addEventListener("change", () => {
    mode = document.querySelector("input[name='mode']:checked").value;
    newGame();
  });
});

// Update names live
playerXInput.addEventListener("input", updateNames);
playerOInput.addEventListener("input", updateNames);

function updateNames(){
  const xName = playerXInput.value.trim() || "Player X";
  const oName = playerOInput.value.trim() || (mode === "ai" ? "Computer 🤖" : "Player O");

  xNameText.innerText = `${xName} Wins`;
  oNameText.innerText = `${oName} Wins`;
}

// Start game
cells.forEach(cell => {
  cell.addEventListener("click", cellClicked);
});

restartBtn.addEventListener("click", newGame);
resetScoreBtn.addEventListener("click", resetScore);

function cellClicked() {
  const index = this.getAttribute("data-index");

  if (board[index] !== "" || !running) return;

  // Place mark
  board[index] = currentPlayer;
  this.innerText = currentPlayer;
  clickSound.play();

  checkWinner();

  // AI move
  if (running && mode === "ai" && currentPlayer === "O") {
    setTimeout(aiMove, 500);
  }
}

function aiMove(){
  // find empty cells
  let emptyIndexes = [];
  board.forEach((val, i) => {
    if(val === "") emptyIndexes.push(i);
  });

  if(emptyIndexes.length === 0) return;

  // simple AI random move
  let randomIndex = emptyIndexes[Math.floor(Math.random() * emptyIndexes.length)];

  board[randomIndex] = "O";
  cells[randomIndex].innerText = "O";
  clickSound.play();

  checkWinner();
}

function checkWinner() {
  let roundWon = false;
  let winningCombo = null;

  for (let i = 0; i < winPatterns.length; i++) {
    const condition = winPatterns[i];
    const a = board[condition[0]];
    const b = board[condition[1]];
    const c = board[condition[2]];

    if (a === "" || b === "" || c === "") continue;

    if (a === b && b === c) {
      roundWon = true;
      winningCombo = condition;
      break;
    }
  }

  if (roundWon) {
    running = false;

    winningCombo.forEach(index => {
      cells[index].classList.add("win");
    });

    let winnerName = (currentPlayer === "X")
      ? (playerXInput.value.trim() || "Player X")
      : (mode === "ai" ? "Computer 🤖" : (playerOInput.value.trim() || "Player O"));

    statusText.innerText = `🎉 ${winnerName} Wins!`;
    winSound.play();

    if (currentPlayer === "X") {
      xWins++;
      xWinsText.innerText = xWins;
    } else {
      oWins++;
      oWinsText.innerText = oWins;
    }
    return;
  }

  if (!board.includes("")) {
    statusText.innerText = "🤝 Match Draw!";
    running = false;
    draws++;
    drawsText.innerText = draws;
    drawSound.play();
    return;
  }

  // Next player
  currentPlayer = (currentPlayer === "X") ? "O" : "X";

  let turnName = (currentPlayer === "X")
    ? (playerXInput.value.trim() || "Player X")
    : (mode === "ai" ? "Computer 🤖" : (playerOInput.value.trim() || "Player O"));

  statusText.innerText = `${turnName} Turn (${currentPlayer})`;
}

// New game (board reset only)
function newGame() {
  currentPlayer = "X";
  board = ["", "", "", "", "", "", "", "", ""];
  running = true;

  cells.forEach(cell => {
    cell.innerText = "";
    cell.classList.remove("win");
  });

  updateNames();

  let xName = playerXInput.value.trim() || "Player X";
  statusText.innerText = `${xName} Turn (X)`;

  startSound.play();
}

// Reset score + board
function resetScore() {
  xWins = 0;
  oWins = 0;
  draws = 0;

  xWinsText.innerText = xWins;
  oWinsText.innerText = oWins;
  drawsText.innerText = draws;

  newGame();
}

// first load
updateNames();
