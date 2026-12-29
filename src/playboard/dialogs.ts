/** @file Manages the exit confirmation, final scores, and winner dialogs. */
import { getWinner } from "../game/game";
import type { GameSettings, Player, Scores } from "../types/types";

/** Duration of both the score animation and the final score display, in milliseconds. */
const scoreDurationMs = 2000;

/**
 * Applies the theme's labels and connects the exit button to the confirmation dialog.
 * Confirming the exit sends the original settings back to the settings page.
 *
 * @param {GameSettings} settings - Choices made at the start of the game.
 * @param {GameSettings["theme"]} settings.theme - Theme used for the dialog labels.
 * @param {Player} settings.startingPlayer - Player selected to go first, restored on exit.
 * @param {number} settings.cardCount - Total number of cards on the board.
 * @returns {void}
 */
export function setupDialogs({ theme, startingPlayer, cardCount }: GameSettings) {
  const dialog = document.querySelector<HTMLDialogElement>("#quit-dialog")!;
  dialog.querySelector("form")!.addEventListener("formdata", ({ formData }) => {
    formData.set("theme", theme);
    formData.set("player", startingPlayer);
    formData.set("cards", String(cardCount));
  });

  renderDialogLabels(dialog, theme);
  document.querySelector(".game-exit")?.addEventListener("click", () => dialog.showModal());
}

/**
 * Shows the final scores for the duration of the score animation.
 * Closing the dialog, either manually or when the timer expires, cancels
 * the timer and opens the winner or draw announcement.
 *
 * @param {Scores} scores - Number of pairs each player found.
 * @returns {void}
 */
export function showGameOver(scores: Scores) {
  const gameOver = document.querySelector<HTMLDialogElement>("#game-over")!;
  renderFinalScores(scores);
  gameOver.style.setProperty("--score-duration", `${scoreDurationMs}ms`);
  gameOver.showModal();

  const timer = window.setTimeout(() => gameOver.close(), scoreDurationMs);
  gameOver.addEventListener("close", () => handleGameOverClose(timer, scores), { once: true });
}

/**
 * Cancels the pending close timer and announces the winner or draw.
 *
 * @param {number} timer - ID of the timeout that closes the final score dialog.
 * @param {Scores} scores - Final scores used to determine the winner.
 * @returns {void}
 */
function handleGameOverClose(timer: number, scores: Scores) {
  window.clearTimeout(timer);
  const winner = document.querySelector<HTMLDialogElement>("#winner")!;
  renderWinner(winner, getWinner(scores));
  winner.showModal();
}

/**
 * Updates the exit confirmation buttons and the winner dialog's home link
 * where the selected theme uses different wording.
 *
 * @param {HTMLDialogElement} dialog - Exit confirmation dialog containing the two buttons.
 * @param {string} theme - Theme identifier used to choose the labels.
 * @returns {void}
 */
function renderDialogLabels(dialog: HTMLDialogElement, theme: string) {
  if (theme === "theme2" || theme === "theme4") {
    dialog.querySelector(".quit-dialog__back")!.textContent = "No, back to game";
  }
  if (theme === "theme2") {
    dialog.querySelector(".quit-dialog__exit")!.textContent = "Yes, quit game";
  }
  if (theme !== "theme1") {
    document.querySelector(".winner__start")!.textContent = "Home";
  }
}

/**
 * Fills in the final scores before the game-over dialog opens.
 *
 * @param {Scores} scores - The final scores for both players.
 * @returns {void}
 */
function renderFinalScores(scores: Scores) {
  document.getElementById("final-blue")!.textContent = String(scores.blue);
  document.getElementById("final-orange")!.textContent = String(scores.orange);
}

/**
 * Sets the result text and the matching winner illustration.
 *
 * @param {HTMLDialogElement} winner - The dialog element for the winner announcement.
 * @param {Player | "draw"} result - The result of the game, either a player color or "draw".
 * @returns {void}
 */
function renderWinner(winner: HTMLDialogElement, result: Player | "draw") {
  winner.dataset.result = result;
  winner.querySelector(".winner__intro")!.textContent =
    result === "draw" ? "It’s a" : "The winner is";
  document.getElementById("winner-name")!.textContent =
    result === "draw" ? "Draw" : `${result} player`;
}
