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

function injectEntryMenuStyles() {
  if (document.getElementById("entryMenuStyles")) {
    return;
  }

  const style = document.createElement("style");
  style.id = "entryMenuStyles";
  style.textContent = `
    body.entry-menu-open {
      overflow: hidden;
    }

    .entry-shell {
      position: fixed;
      inset: 0;
      z-index: 120;
      display: grid;
      place-items: center;
      padding: 16px;
      padding-top: max(16px, env(safe-area-inset-top));
      padding-right: max(16px, env(safe-area-inset-right));
      padding-bottom: max(16px, env(safe-area-inset-bottom));
      padding-left: max(16px, env(safe-area-inset-left));
      background: rgba(2, 8, 23, 0.54);
      backdrop-filter: blur(16px);
      opacity: 1;
      visibility: visible;
      transition: opacity 220ms ease, visibility 220ms ease;
    }

    .entry-shell.is-hidden {
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
    }

    .entry-shell::before,
    .entry-shell::after {
      content: "";
      position: absolute;
      width: clamp(180px, 28vw, 320px);
      aspect-ratio: 1;
      border-radius: 50%;
      filter: blur(10px);
      opacity: 0.22;
      animation: entryFloat 7s ease-in-out infinite;
    }

    .entry-shell::before {
      top: 8%;
      left: 6%;
      background: radial-gradient(circle, var(--accent, #f472b6), transparent 62%);
    }

    .entry-shell::after {
      right: 8%;
      bottom: 6%;
      animation-delay: -3s;
      background: radial-gradient(circle, rgba(251, 191, 36, 0.9), transparent 62%);
    }

    .entry-panel {
      position: relative;
      width: min(540px, 100%);
      padding: clamp(20px, 4vw, 30px);
      border-radius: 30px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: linear-gradient(180deg, rgba(37, 16, 54, 0.96), rgba(11, 6, 16, 0.96));
      box-shadow: 0 30px 80px rgba(2, 8, 23, 0.46);
      overflow: hidden;
      animation: entryRise 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .entry-panel::before {
      content: "";
      position: absolute;
      inset: 0 0 auto 0;
      height: 120px;
      background: radial-gradient(circle at top, rgba(255, 255, 255, 0.12), transparent 70%);
      pointer-events: none;
    }

    .entry-screen {
      position: relative;
      z-index: 1;
      display: none;
      gap: 14px;
    }

    .entry-screen.is-active {
      display: grid;
      animation: entryCopy 0.24s ease;
    }

    .entry-kicker {
      margin: 0;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--accent, #f472b6);
    }

    .entry-panel h2 {
      margin: 0;
      font-size: clamp(1.8rem, 4vw, 2.6rem);
      line-height: 1;
      color: var(--text, #fff7fb);
    }

    .entry-copy {
      margin: 0;
      color: var(--muted, #efcae2);
      font-weight: 700;
      line-height: 1.6;
    }

    .entry-guide {
      display: grid;
      gap: 10px;
      padding: 12px 14px;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .entry-guide p {
      margin: 0;
      color: var(--muted, #efcae2);
      font-weight: 600;
      line-height: 1.55;
    }

    .entry-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 8px;
    }

    .entry-actions button {
      flex: 1 1 180px;
    }

    .entry-secondary {
      background: transparent !important;
      color: var(--text, #fff7fb) !important;
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: none !important;
    }

    @media (max-width: 480px) {
      .entry-panel {
        border-radius: 24px;
        padding: 18px;
      }

      .entry-actions button {
        flex-basis: 100%;
      }
    }

    @keyframes entryFloat {
      0%, 100% { transform: translateY(0px) scale(1); }
      50% { transform: translateY(-14px) scale(1.06); }
    }

    @keyframes entryRise {
      from { transform: translateY(24px) scale(0.98); opacity: 0; }
      to { transform: translateY(0) scale(1); opacity: 1; }
    }

    @keyframes entryCopy {
      from { transform: translateY(10px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
  `;
  document.head.append(style);
}

function createEntryMenu({ title, kicker, description, tutorial, onStart }) {
  injectEntryMenuStyles();

  const shell = document.createElement("section");
  shell.className = "entry-shell is-hidden";
  shell.hidden = true;
  shell.innerHTML = `
    <article class="entry-panel" aria-label="${title} start screen">
      <section class="entry-screen is-active" data-entry-screen="home">
        <p class="entry-kicker">${kicker}</p>
        <h2>${title}</h2>
        <p class="entry-copy">${description}</p>
        <div class="entry-actions">
          <button type="button" data-entry-start>Start New Game</button>
          <button type="button" class="entry-secondary" data-entry-tutorial>Tutorial / Help</button>
        </div>
      </section>
      <section class="entry-screen" data-entry-screen="tutorial" hidden>
        <p class="entry-kicker">Tutorial</p>
        <h2>How To Play</h2>
        <div class="entry-guide">${tutorial.map((item) => `<p>${item}</p>`).join("")}</div>
        <div class="entry-actions">
          <button type="button" class="entry-secondary" data-entry-back>Back</button>
          <button type="button" data-entry-start>Start Game</button>
        </div>
      </section>
    </article>
  `;
  document.body.append(shell);

  const screens = [...shell.querySelectorAll(".entry-screen")];

  const showScreen = (name) => {
    screens.forEach((screen) => {
      const active = screen.dataset.entryScreen === name;
      screen.hidden = !active;
      screen.classList.toggle("is-active", active);
    });
  };

  const close = () => {
    shell.classList.add("is-hidden");
    document.body.classList.remove("entry-menu-open");
    window.setTimeout(() => {
      shell.hidden = true;
    }, 220);
  };

  const open = (screen = "home") => {
    showScreen(screen);
    shell.hidden = false;
    document.body.classList.add("entry-menu-open");
    requestAnimationFrame(() => {
      shell.classList.remove("is-hidden");
    });
  };

  shell.querySelectorAll("[data-entry-start]").forEach((button) => {
    button.addEventListener("click", () => {
      onStart();
      close();
    });
  });
  shell.querySelector("[data-entry-tutorial]").addEventListener("click", () => {
    showScreen("tutorial");
  });
  shell.querySelector("[data-entry-back]").addEventListener("click", () => {
    showScreen("home");
  });

  open();
}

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
let enemyRage = 0;
let lastResult = "ready";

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
  comboValueEl.textContent = `x${combo}${enemyRage ? ` / Rage ${enemyRage}` : ""}`;
  turnValueEl.textContent = String(turns);
}

function isFaceUp(index) {
  return matchedCards.has(index) || openCards.includes(index);
}

function renderBoard() {
  gridEl.innerHTML = "";
  gridEl.dataset.result = lastResult;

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
  enemyRage = Math.max(0, enemyRage - 1);
  lastResult = "round";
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
  enemyRage = Math.max(0, enemyRage - 1);

  const critical = combo > 0 && combo % 3 === 0;
  const damage = 2 + Math.min(combo, 4) + (critical ? 4 : 0);
  enemyHp = Math.max(0, enemyHp - damage);
  if (critical) {
    playerHp = Math.min(MAX_PLAYER_HP, playerHp + 1);
  }
  lastResult = critical ? "critical" : "match";
  msgEl.textContent = critical
    ? `Critical memory chain. ${damage} damage dealt and 1 HP recovered.`
    : `Match. ${damage} damage dealt.`;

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
  const damage = Math.min(5, 1 + Math.floor((round - 1) / 2) + enemyRage);
  combo = 0;
  enemyRage = Math.min(3, enemyRage + 1);
  lastResult = "miss";
  lockBoard = true;
  msgEl.textContent = `Miss. Enemy counters for ${damage} damage and gains rage.`;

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
  enemyRage = 0;
  lastResult = "ready";
  phase = "running";
  buildDeck();
  msgEl.textContent = "Tap two cards to reveal a pair. Matches deal damage, misses trigger a counterattack.";
  renderBoard();
  updateHud();
}

restartBtn.addEventListener("click", startNewGame);

startNewGame();
createEntryMenu({
  title: "Memory Card Battle",
  kicker: "Pattern Duel",
  description: "Learn the board quickly, build a combo streak, and outlast the enemy over multiple rounds.",
  tutorial: [
    "Tap two face-down cards to reveal them.",
    "Matching pairs deal more damage as your combo rises, while misses let the enemy counterattack.",
    "Clearing the full board starts a new round and restores 1 HP, so efficient memory matters.",
    "Drop the enemy HP to zero before your own HP runs out.",
  ],
  onStart: startNewGame,
});
