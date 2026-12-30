/** @file Resolves each theme's SVG files to card image URLs relative to this module. */

/** Programming tools and logos for the Code vibes theme. */
const codeVibesCardImages = [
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
].map(
  (filename) => new URL(`../../assets/img/cards/theme1/${filename}`, import.meta.url).href,
);

/** Game icons and characters for the Gaming theme. */
const gamingCardImages = [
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
].map(
  (filename) => new URL(`../../assets/img/cards/theme2/${filename}`, import.meta.url).href,
);

/** Illustrations from the DA Project theme. */
const daProjectCardImages = [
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
].map(
  (filename) => new URL(`../../assets/img/cards/theme3/${filename}`, import.meta.url).href,
);

/** Card images for the Foods theme. */
const foodCardImages = [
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
].map(
  (filename) => new URL(`../../assets/img/cards/theme4/${filename}`, import.meta.url).href,
);

/** Maps each theme to the image URLs used to create card pairs. */
export const cardImagesByTheme = {
  theme1: codeVibesCardImages,
  theme2: gamingCardImages,
  theme3: daProjectCardImages,
  theme4: foodCardImages,
};
