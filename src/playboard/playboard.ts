/**
 * @file Sets up the Memory board and displays card flips, turns, and scores
 * for two players.
 */
import "../styles/pages/playboard.scss";
import { cardImagesByTheme } from "../game/cardImages";
import { setupDialogs, showGameOver } from "./dialogs";
import { createCardPairs, createGame } from "../game/game";
import { readGameSettings } from "../settings/gameSettings";
import { renderCard } from "../templates/playboard";
import type { Game, MatchResult, Player } from "../types/types";

/** Time in milliseconds that a mismatched pair stays face up. */
const flipBackDelayMs = 1000;
/** Time in milliseconds between the last match and the final score dialog. */
const gameOverDelayMs = 500;

/**
 * Reads the game settings, applies the theme, and renders a shuffled deck.
 * Sets up the dialogs and enables card selection if the board is present.
 *
 * @returns {void}
 */
function initializeGame() {
  const board = document.getElementById("playcards");
  if (!board) return;

  const settings = readGameSettings();
  const { theme, startingPlayer, cardCount } = settings;
  const cards = createCardPairs(cardCount, cardImagesByTheme[theme]);

  document.body.classList.add(theme);
  setupDialogs(settings);
  board.dataset.cardCount = String(cards.length);
  board.innerHTML = cards.map(renderCard).join("");
  enablePairMatching(board, cards, startingPlayer);
}

/**
 * Connects each card button to its position in the deck and displays
 * the starting player.
 *
 * @param {HTMLElement} board - Game board containing the card buttons.
 * @param {string[]} cards - Image URLs in the same order as the buttons on the board.
 * @param {Player} startingPlayer - Color of the player who turns over the first card.
 * @returns {void}
 */
function enablePairMatching(board: HTMLElement, cards: string[], startingPlayer: Player) {
  const game = createGame(cards, startingPlayer);
  const buttons = board.querySelectorAll<HTMLButtonElement>(".card");
  showCurrentPlayer(startingPlayer);

  for (const [index, card] of buttons.entries()) {
    card.addEventListener("click", () => handleCardClick(game, buttons, index));
  }
}

/**
 * Reveals a playable card and displays the outcome of the second selection.
 *
 * @param {Game} game - Game for this board.
 * @param {NodeListOf<HTMLButtonElement>} buttons - Card buttons in deck order.
 * @param {number} index - Zero-based position of the card the player selected.
 * @returns {void}
 */
function handleCardClick(game: Game, buttons: NodeListOf<HTMLButtonElement>, index: number) {
  const result = game.flipCard(index);
  if (!result) return;

  const card = buttons[index]!;
  card.classList.add("flipped");
  if (result.type === "first") return;

  const first = buttons[result.first]!;
  if (result.type === "mismatch") return scheduleFlipBack(game, first, card);
  showMatch(first, card, result);
}

/**
 * Keeps a matching pair face up, updates the score, and schedules the final
 * score dialog after the last pair.
 *
 * @param {HTMLButtonElement} first - Button for the first card in the pair.
 * @param {HTMLButtonElement} second - Button for the second card in the pair.
 * @param {MatchResult} result - Match details, including the updated scores and completion flag.
 * @returns {void}
 */
function showMatch(first: HTMLButtonElement, second: HTMLButtonElement, result: MatchResult) {
  first.disabled = true;
  second.disabled = true;
  renderScore(result.player, result.scores[result.player]);
  if (result.complete) window.setTimeout(() => showGameOver(result.scores), gameOverDelayMs);
}

/**
 * Keeps a mismatched pair visible for `flipBackDelayMs`, then hides
 * both cards and updates the turn indicator for the next player.
 *
 * @param {Game} game - Game waiting for the pair to flip back.
 * @param {HTMLButtonElement} first - Button for the first card revealed this turn.
 * @param {HTMLButtonElement} second - Button for the card that did not match the first.
 * @returns {void}
 */
function scheduleFlipBack(game: Game, first: HTMLButtonElement, second: HTMLButtonElement) {
  window.setTimeout(() => {
    first.classList.remove("flipped");
    second.classList.remove("flipped");
    showCurrentPlayer(game.finishFlipBack());
  }, flipBackDelayMs);
}

/**
 * Updates the current player indicator and its screen reader label.
 *
 * @param {Player} player - Color of the player whose turn it is.
 * @returns {void}
 */
function showCurrentPlayer(player: Player) {
  document.body.classList.toggle("player-blue", player === "blue");
  document.body.classList.toggle("player-orange", player === "orange");
  document
    .querySelector(".player-marker")
    ?.setAttribute("aria-label", player === "orange" ? "Orange player" : "Blue player");
}

/**
 * Updates the number of pairs shown for one player.
 *
 * @param {Player} player - The player whose score is being updated.
 * @param {number} points - The number of pairs for the player.
 * @returns {void}
 */
function renderScore(player: Player, points: number) {
  document.querySelector(`.points-${player}`)!.textContent = String(points);
}

initializeGame();
