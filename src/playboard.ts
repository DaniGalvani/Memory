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

const cardImagesByTheme = {
  theme1: cardImagesTheme1,
  theme2: cardImagesTheme2,
  theme3: cardImagesTheme3,
  theme4: cardImagesTheme4,
};

function isTheme(value: string): value is keyof typeof cardImagesByTheme {
  return Object.hasOwn(cardImagesByTheme, value);
}

const playcards = document.getElementById("playcards");
const winnerDelayMs = 2000;

init();

function shuffleCards<T>(items: T[]): T[] {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex]!, shuffled[index]!];
  }

  return shuffled;
}

function createCardPairs(cardCount: number, images: string[]): string[] {
  if (!Number.isInteger(cardCount) || cardCount < 2 || cardCount % 2 !== 0 || cardCount > images.length * 2) {
    throw new Error("Die Kartenanzahl muss gerade sein und es müssen genügend Motive vorhanden sein.");
  }
  const selectedImages = shuffleCards(images).slice(0, cardCount / 2);
  return shuffleCards([...selectedImages, ...selectedImages]);
}

type Player = "blue" | "orange";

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

function showGameOver(scores: Record<Player, number>) {
  document.getElementById("final-blue")!.textContent = String(scores.blue);
  document.getElementById("final-orange")!.textContent = String(scores.orange);
  const gameOver = document.querySelector<HTMLDialogElement>("#game-over")!;
  gameOver.showModal();

  const timer = window.setTimeout(() => gameOver.close(), winnerDelayMs);
  gameOver.addEventListener("close", () => {
    window.clearTimeout(timer);
    showWinner(scores);
  }, { once: true });
}

function showCurrentPlayer(player: Player) {
  document.body.classList.toggle("player-blue", player === "blue");
  document.body.classList.toggle("player-orange", player === "orange");
  document.querySelector(".player-marker")?.setAttribute("aria-label", player === "orange" ? "Orange player" : "Blue player");
}

function enablePairMatching(board: HTMLElement, startingPlayer: Player) {
  let currentPlayer = startingPlayer;
  const scores = { blue: 0, orange: 0 };
  let firstCard: HTMLButtonElement | null = null;
  let waitingForFlipBack = false;

  showCurrentPlayer(currentPlayer);
  board.addEventListener("click", (event) => {
    if (waitingForFlipBack || !(event.target instanceof Element)) return;
    const card = event.target.closest<HTMLButtonElement>(".card");
    if (!card || card.disabled || card === firstCard) return;

    card.classList.add("flipped");
    if (!firstCard) {
      firstCard = card;
      return;
    }

    const previousCard = firstCard;
    firstCard = null;
    if (previousCard.querySelector("img")!.src === card.querySelector("img")!.src) {
      previousCard.disabled = true;
      card.disabled = true;
      scores[currentPlayer] += 1;
      document.querySelector(`.points-${currentPlayer}`)!.textContent = String(scores[currentPlayer]);
      if (!board.querySelector(".card:enabled")) {
        window.setTimeout(() => showGameOver(scores), 500);
      }
      return;
    }

    waitingForFlipBack = true;
    window.setTimeout(() => {
      previousCard.classList.remove("flipped");
      card.classList.remove("flipped");
      currentPlayer = currentPlayer === "blue" ? "orange" : "blue";
      showCurrentPlayer(currentPlayer);
      waitingForFlipBack = false;
    }, 1000);
  });
}

function init() {
  if (playcards) {
    const parameters = new URLSearchParams(window.location.search);
    const requestedTheme = parameters.get("theme") ?? "theme1";
    const theme = isTheme(requestedTheme) ? requestedTheme : "theme1";
    const player = parameters.get("player") === "orange" ? "orange" : "blue";
    document.body.classList.add(theme);

    const dialog = document.querySelector<HTMLDialogElement>("#quit-dialog")!;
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

    if (parameters.get("cards") === "32") {
      parameters.set("cards", "36");
      window.history.replaceState(null, "", `${window.location.pathname}?${parameters}${window.location.hash}`);
    }
    const requestedCount = Number(parameters.get("cards"));
    const savedCardCount = Number(localStorage.getItem("cardCount"));
    const fallbackCount = [16, 24, 36].includes(savedCardCount) ? savedCardCount : 16;
    const cardCount = [16, 24, 36].includes(requestedCount) ? requestedCount : fallbackCount;
    const cards = createCardPairs(cardCount, cardImagesByTheme[theme]);

    playcards.dataset.cardCount = String(cardCount);
    playcards.innerHTML = cards.map((image, index) => `
      <button class="card" type="button" aria-label="Karte ${index + 1} umdrehen">
        <div class="card__inner">
          <div class="card__face card__cover"></div>
          <div class="card__face card__face--back"><img class="card__image" src="${image}" alt="" draggable="false"></div>
        </div>
      </button>
    `).join("");

    enablePairMatching(playcards, player);
  }
}
