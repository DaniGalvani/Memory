/**
 * @file Sets up the Memory board and displays card flips, turns, and scores
 * for two players.
 */
import "./styles/pages/playboard.scss";
import { cardImagesByTheme } from "./cardImages";
import { setupDialogs, showGameOver } from "./dialogs";
import { createCardPairs, createGame } from "./game";
import { readGameSettings } from "./gameSettings";
import { renderCard, renderScore, showCurrentPlayer } from "./templates/playboard";
import type { Player } from "./types";

/** Time in milliseconds that a mismatched pair stays face up. */
const flipBackDelayMs = 1000;
/** Time in milliseconds between the last match and the final score dialog. */
const gameOverDelayMs = 500;

/**
 * Reads the game settings, applies the theme, and renders a shuffled deck.
 * Sets up the dialogs and enables card selection if the board is present.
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
 * @param board - Game board containing the card buttons.
 * @param cards - Image URLs in the same order as the buttons on the board.
 * @param startingPlayer - Color of the player who turns over the first card.
 */
function enablePairMatching(board: HTMLElement, cards: string[], startingPlayer: Player) {
  const game = createGame(cards, startingPlayer);
  const buttons = board.querySelectorAll<HTMLButtonElement>(".card");
  showCurrentPlayer(startingPlayer);

  buttons.forEach((card, index) => {
    card.addEventListener("click", () => handleCardClick(card, index));
  });

  /**
   * Reveals a playable card and displays the outcome of the second selection.
   * Matching cards stay face up. A mismatch starts the flip-back timer.
   * The last match triggers the final score dialog.
   *
   * @param card - Button the player selected.
   * @param index - Zero-based position of the card in the shuffled deck.
   */
  function handleCardClick(card: HTMLButtonElement, index: number) {
    const result = game.flipCard(index);
    if (!result) return;
    card.classList.add("flipped");
    if (result.type === "first") return;

    const first = buttons[result.first]!;
    if (result.type === "mismatch") return scheduleFlipBack(first, card);

    first.disabled = true;
    card.disabled = true;
    renderScore(result.player, result.scores[result.player]);
    if (result.complete) window.setTimeout(() => showGameOver(result.scores), gameOverDelayMs);
  }

  /** Hides both cards after a mismatch and passes the turn to the next player. */
  function scheduleFlipBack(first: HTMLButtonElement, second: HTMLButtonElement) {
    window.setTimeout(() => {
      first.classList.remove("flipped");
      second.classList.remove("flipped");
      showCurrentPlayer(game.finishFlipBack());
    }, flipBackDelayMs);
  }
}

document.addEventListener("DOMContentLoaded", initializeGame);
