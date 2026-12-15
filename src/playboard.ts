/**
 * @file Sets up the Memory board and manages turns, scoring, and results
 * for two players.
 */
import "./styles/pages/playboard.scss";

const cardImagesTheme1 = [
  "angular-card.svg",
  "bs-card.svg",
  "css-card.svg",
  "db-card.svg",
  "dj-card.svg",
  "fire-card.svg",
  "git-card.svg",
  "github-card.svg",
  "html-card.svg",
  "js-card.svg",
  "node-card.svg",
  "py-card.svg",
  "react-card.svg",
  "sass-card.svg",
  "trm-card.svg",
  "ts-card.svg",
  "vsc-card.svg",
  "vue-card.svg",
].map((filename) => new URL(`../assets/img/cards/theme1/${filename}`, import.meta.url).href);

const cardImagesTheme2 = [
  "banana.svg",
  "coin.svg",
  "controller.svg",
  "cubes.svg",
  "gameboy.svg",
  "labyrinth.svg",
  "medal.svg",
  "pacman.svg",
  "pacman2.svg",
  "pixel.svg",
  "play.svg",
  "playcard.svg",
  "puzzles.svg",
  "snake.svg",
  "squit1.svg",
  "squit2.svg",
  "squit3.svg",
  "todd.svg",
].map((filename) => new URL(`../assets/img/cards/theme2/${filename}`, import.meta.url).href);

const cardImagesTheme3 = [
  "basket.svg",
  "cookhut.svg",
  "cup.svg",
  "dabubble.svg",
  "doublecoins.svg",
  "eggs.svg",
  "emoji.svg",
  "flower.svg",
  "frames.svg",
  "join.svg",
  "noodlescup.svg",
  "pepehut.svg",
  "pokemon.svg",
  "profil.svg",
  "rightarrow.svg",
  "tictactoe.svg",
  "trees.svg",
  "wave.svg",
].map((filename) => new URL(`../assets/img/cards/theme3/${filename}`, import.meta.url).href);

const cardImagesTheme4 = [
  "bowl.svg",
  "brezel.svg",
  "burger.svg",
  "cake.svg",
  "chickencup.svg",
  "chocolate.svg",
  "cupcake.svg",
  "donut.svg",
  "icecream.svg",
  "makkarons.svg",
  "pizza.svg",
  "pommes.svg",
  "pudding.svg",
  "sandwich.svg",
  "susage.svg",
  "sushi.svg",
  "tortilla.svg",
  "wrap.svg",
].map((filename) => new URL(`../assets/img/cards/theme4/${filename}`, import.meta.url).href);

/** Maps each theme to the image URLs used to create card pairs. */
const cardImagesByTheme = {
  theme1: cardImagesTheme1,
  theme2: cardImagesTheme2,
  theme3: cardImagesTheme3,
  theme4: cardImagesTheme4,
};

/**
 * Checks whether the requested theme is available.
 *
 * @param value - Theme name from the URL.
 * @returns `true` if the name is a key in `cardImagesByTheme`.
 */
function isTheme(value: string): value is keyof typeof cardImagesByTheme {
  return Object.hasOwn(cardImagesByTheme, value);
}

const playcards = document.getElementById("playcards");
/** Duration of both the score animation and the final score display, in milliseconds. */
const winnerDelayMs = 2000;

initializeGame();

/**
 * Shuffles a copy of the array using the Fisher-Yates algorithm.
 *
 * @template T - Type of the array elements.
 * @param items - Array to shuffle. The original array remains unchanged.
 * @returns A new array with the elements in random order.
 */
function shuffleCards<T>(items: T[]): T[] {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex]!, shuffled[index]!];
  }

  return shuffled;
}

/**
 * Randomly selects one image per pair and shuffles all the cards.
 *
 * @param cardCount - Total number of cards on the board.
 * @param images - URLs of the distinct images in the selected theme.
 * @returns A shuffled list in which each selected image URL appears twice.
 * @throws {Error} If the card count is not a positive even integer
 * or there are too few images to create all the pairs.
 */
function createCardPairs(cardCount: number, images: string[]): string[] {
  if (!Number.isInteger(cardCount) || cardCount < 2 || cardCount % 2 !== 0 || cardCount > images.length * 2) {
    throw new Error("Die Kartenanzahl muss gerade sein und es müssen genügend Motive vorhanden sein.");
  }
  const selectedImages = shuffleCards(images).slice(0, cardCount / 2);
  return shuffleCards([...selectedImages, ...selectedImages]);
}

/** Player color used as the key for the player's score. */
type Player = "blue" | "orange";

/**
 * Opens the results dialog to announce the winner or a draw.
 *
 * @param scores - Number of pairs each player has found.
 */
function showWinner(scores: Record<Player, number>) {
  const winner = document.querySelector<HTMLDialogElement>("#winner")!;
  let result: Player | "draw" = "draw";
  if (scores.blue !== scores.orange) {
    result = scores.blue > scores.orange ? "blue" : "orange";
  }
  winner.dataset.result = result;
  winner.querySelector(".winner__intro")!.textContent = result === "draw" ? "It’s a" : "The winner is";
  document.getElementById("winner-name")!.textContent = result === "draw" ? "Draw" : `${result} player`;
  winner.showModal();
}

/**
 * Displays the final scores in a dialog that closes automatically when the
 * score animation ends. Opens the results dialog when the score dialog closes.
 *
 * @param scores - Final scores for both players.
 */
function showGameOver(scores: Record<Player, number>) {
  document.getElementById("final-blue")!.textContent = String(scores.blue);
  document.getElementById("final-orange")!.textContent = String(scores.orange);
  const gameOver = document.querySelector<HTMLDialogElement>("#game-over")!;
  gameOver.style.setProperty("--score-duration", `${winnerDelayMs}ms`);
  gameOver.showModal();

  const timer = window.setTimeout(() => gameOver.close(), winnerDelayMs);
  gameOver.addEventListener("close", () => {
    window.clearTimeout(timer);
    showWinner(scores);
  }, { once: true });
}

/**
 * Updates the current player indicator and its screen reader label.
 *
 * @param player - Color of the player whose turn it is.
 */
function showCurrentPlayer(player: Player) {
  document.body.classList.toggle("player-blue", player === "blue");
  document.body.classList.toggle("player-orange", player === "orange");
  document.querySelector(".player-marker")?.setAttribute("aria-label", player === "orange" ? "Orange player" : "Blue player");
}

type GameState = {
  board: HTMLElement;
  currentPlayer: Player;
  scores: Record<Player, number>;
  firstCard: HTMLButtonElement | null;
  waitingForFlipBack: boolean;
};

/**
 * Handles card selection on the board. A player who finds a pair earns a point
 * and takes another turn. If the cards do not match, clicks are ignored until
 * both cards turn face down again and the turn passes to the other player.
 * The game ends when a player finds the last pair.
 *
 * @param board - Game board containing the clickable cards.
 * @param startingPlayer - Color of the player who turns over the first card.
 */
function enablePairMatching(board: HTMLElement, startingPlayer: Player) {
  const game: GameState = {
    board,
    currentPlayer: startingPlayer,
    scores: { blue: 0, orange: 0 },
    firstCard: null,
    waitingForFlipBack: false,
  };

  showCurrentPlayer(startingPlayer);
  board.addEventListener("click", (event) => handleCardClick(game, event.target));
}

/** Reveals a playable card and checks the pair after the second selection. */
function handleCardClick(game: GameState, target: EventTarget | null) {
  if (game.waitingForFlipBack || !(target instanceof Element)) return;
  const card = target.closest<HTMLButtonElement>(".card");
  if (!card || card.disabled || card === game.firstCard) return;

  card.classList.add("flipped");
  if (!game.firstCard) {
    game.firstCard = card;
    return;
  }
  resolvePair(game, game.firstCard, card);
  game.firstCard = null;
}

/** Keeps a matching pair face up or schedules the next player's turn. */
function resolvePair(game: GameState, first: HTMLButtonElement, second: HTMLButtonElement) {
  if (first.querySelector("img")!.src !== second.querySelector("img")!.src) {
    flipBackCards(game, first, second);
    return;
  }

  first.disabled = true;
  second.disabled = true;
  awardPoint(game);
}

/** Updates the score and ends the game once all pairs have been found. */
function awardPoint({ currentPlayer, scores, board }: GameState) {
  scores[currentPlayer] += 1;
  document.querySelector(`.points-${currentPlayer}`)!.textContent = String(scores[currentPlayer]);
  if (!board.querySelector(".card:enabled")) {
    window.setTimeout(() => showGameOver(scores), 500);
  }
}

/** Blocks further clicks until both cards are face down and the turn changes. */
function flipBackCards(game: GameState, first: HTMLButtonElement, second: HTMLButtonElement) {
  game.waitingForFlipBack = true;
  window.setTimeout(() => {
    first.classList.remove("flipped");
    second.classList.remove("flipped");
    game.currentPlayer = game.currentPlayer === "blue" ? "orange" : "blue";
    showCurrentPlayer(game.currentPlayer);
    game.waitingForFlipBack = false;
  }, 1000);
}

/**
 * Sets up the board using the `theme`, `player`, and `cards` URL parameters
 * and enables gameplay. The theme defaults to `theme1` and the player to `blue`.
 * Updates legacy links from 32 to 36 cards. If the card count is missing or
 * invalid, uses the saved count or falls back to 16.
 */
function initializeGame() {
  if (!playcards) return;
  const parameters = new URLSearchParams(window.location.search);
  const requestedTheme = parameters.get("theme") ?? "theme1";
  const theme = isTheme(requestedTheme) ? requestedTheme : "theme1";
  const player = parameters.get("player") === "orange" ? "orange" : "blue";
  const cardCount = getCardCount(parameters);

  document.body.classList.add(theme);
  setupDialogs(theme, player, cardCount);
  const cards = createCardPairs(cardCount, cardImagesByTheme[theme]);
  playcards.dataset.cardCount = String(cards.length);
  playcards.innerHTML = cards.map(renderCard).join("");
  enablePairMatching(playcards, player);
}

/** Applies theme-specific labels and returns the initial settings on exit. */
function setupDialogs(theme: keyof typeof cardImagesByTheme, startingPlayer: Player, cardCount: number) {
  const dialog = document.querySelector<HTMLDialogElement>("#quit-dialog")!;
  dialog.querySelector("form")!.addEventListener("formdata", ({ formData }) => {
    formData.set("theme", theme);
    formData.set("player", startingPlayer);
    formData.set("cards", String(cardCount));
  });

  if (theme === "theme2" || theme === "theme4") {
    dialog.querySelector(".quit-dialog__back")!.textContent = "No, back to game";
  }
  if (theme === "theme2") {
    dialog.querySelector(".quit-dialog__exit")!.textContent = "Yes, quit game";
  }
  if (theme !== "theme1") {
    document.querySelector(".winner__start")!.textContent = "Home";
  }
  document.querySelector(".game-exit")?.addEventListener("click", () => dialog.showModal());
}

/** Resolves the board size from the URL, saved settings, or default. */
function getCardCount(parameters: URLSearchParams) {
  if (parameters.get("cards") === "32") {
    parameters.set("cards", "36");
    window.history.replaceState(null, "", `${window.location.pathname}?${parameters}${window.location.hash}`);
  }
  const validCounts = [16, 24, 36];
  const requestedCount = Number(parameters.get("cards"));
  const savedCardCount = Number(localStorage.getItem("cardCount"));
  const fallbackCount = validCounts.includes(savedCardCount) ? savedCardCount : 16;
  return validCounts.includes(requestedCount) ? requestedCount : fallbackCount;
}

/** Builds the markup for a single face-down card. */
function renderCard(image: string, index: number) {
  return `
    <button class="card" type="button" aria-label="Karte ${index + 1} umdrehen">
      <div class="card__inner">
        <div class="card__face card__cover"></div>
        <div class="card__face card__face--back"><img class="card__image" src="${image}" alt="" draggable="false"></div>
      </div>
    </button>
  `;
}
