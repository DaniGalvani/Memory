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

function init() {
  if (playcards) {
    const parameters = new URLSearchParams(window.location.search);
    const requestedTheme = parameters.get("theme") ?? "theme1";
    const theme = isTheme(requestedTheme) ? requestedTheme : "theme1";
    const player = parameters.get("player") === "orange" ? "orange" : "blue";
    document.body.classList.add(theme, `player-${player}`);
    document.querySelector(".player-marker")?.setAttribute("aria-label", player === "orange" ? "Orange player" : "Blue player");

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

    playcards.addEventListener("click", (event) => {
      const card = (event.target as HTMLElement).closest(
        ".card",
      ) as HTMLButtonElement;
      if (card) {
        card.classList.toggle("flipped");
      }
    });
  }
}
