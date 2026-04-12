const SYMBOLS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const MAX_PLAYER_HP = 12;
const START_ENEMY_HP = 18;

const gridEl = document.getElementById("grid");
const playerValueEl = document.getElementById("playerValue");
const enemyValueEl = document.getElementById("enemyValue");
const comboValueEl = document.getElementById("comboValue");
const turnValueEl = document.getElementById("turnValue");
const msgEl = document.getElementById("msg");
const restartBtn = document.getElementById("restartBtn");

let deck = [];
let openCards = [];
let matchedCards = new Set();
let lockBoard = false;
let playerHp = MAX_PLAYER_HP;
let enemyHp = START_ENEMY_HP;
let combo = 0;
let turns = 0;
let round = 1;
let phase = "running";

function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function buildDeck() {
  deck = shuffle([...SYMBOLS, ...SYMBOLS]);
  openCards = [];
  matchedCards = new Set();
  lockBoard = false;
}

function updateHud() {
  playerValueEl.textContent = String(playerHp);
  enemyValueEl.textContent = String(enemyHp);
  comboValueEl.textContent = `x${combo}`;
  turnValueEl.textContent = String(turns);
}

function isFaceUp(index) {
  return matchedCards.has(index) || openCards.includes(index);
}

function renderBoard() {
  gridEl.innerHTML = "";

  deck.forEach((symbol, index) => {
    const button = document.createElement("button");
    const faceUp = isFaceUp(index);
    const matched = matchedCards.has(index);

    button.type = "button";
    button.className = `memory-card${faceUp ? " revealed" : ""}${matched ? " matched" : ""}`;
    button.textContent = faceUp ? symbol : "?";
    button.disabled = phase !== "running" || lockBoard || faceUp;
    button.ariaLabel = faceUp ? `Card ${symbol}` : "Hidden card";
    button.addEventListener("click", () => handleCardPress(index));

    gridEl.append(button);
  });
}

function finishRound() {
  round += 1;
  playerHp = Math.min(MAX_PLAYER_HP, playerHp + 1);
  buildDeck();
  msgEl.textContent = `Board cleared. Round ${round} begins and you recover 1 HP.`;
  renderBoard();
  updateHud();
}

function winBattle() {
  phase = "victory";
  msgEl.textContent = `Victory in ${turns} turns. Start a new duel for another enemy.`;
  renderBoard();
  updateHud();
}

function loseBattle() {
  phase = "defeat";
  msgEl.textContent = "You were overwhelmed. Start a new duel to try again.";
  renderBoard();
  updateHud();
}

function handleMatch() {
  const [firstIndex, secondIndex] = openCards;
  matchedCards.add(firstIndex);
  matchedCards.add(secondIndex);
  openCards = [];
  combo += 1;

  const damage = 2 + Math.min(combo, 3);
  enemyHp = Math.max(0, enemyHp - damage);
  msgEl.textContent = `Match. ${damage} damage dealt.`;

  if (enemyHp <= 0) {
    winBattle();
    return;
  }

  if (matchedCards.size === deck.length) {
    finishRound();
    return;
  }

  renderBoard();
  updateHud();
}

function handleMiss() {
  const damage = Math.min(3, 1 + Math.floor((round - 1) / 2));
  combo = 0;
  lockBoard = true;
  msgEl.textContent = `Miss. Enemy counters for ${damage} damage.`;

  setTimeout(() => {
    openCards = [];
    lockBoard = false;
    playerHp = Math.max(0, playerHp - damage);
    if (playerHp <= 0) {
      loseBattle();
      return;
    }
    renderBoard();
    updateHud();
  }, 700);
}

function handleCardPress(index) {
  if (phase !== "running" || lockBoard || isFaceUp(index)) {
    return;
  }

  openCards.push(index);
  renderBoard();

  if (openCards.length < 2) {
    msgEl.textContent = `Round ${round}. One more card.`;
    return;
  }

  turns += 1;
  const [firstIndex, secondIndex] = openCards;
  if (deck[firstIndex] === deck[secondIndex]) {
    handleMatch();
  } else {
    handleMiss();
  }
  updateHud();
}

function startNewGame() {
  playerHp = MAX_PLAYER_HP;
  enemyHp = START_ENEMY_HP;
  combo = 0;
  turns = 0;
  round = 1;
  phase = "running";
  buildDeck();
  msgEl.textContent = "Tap two cards to reveal a pair. Matches deal damage, misses trigger a counterattack.";
  renderBoard();
  updateHud();
}

restartBtn.addEventListener("click", startNewGame);

startNewGame();
