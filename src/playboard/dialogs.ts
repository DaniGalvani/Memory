/** @file Manages the exit confirmation, final scores, and winner dialogs. */
import { getWinner } from "../game/game";
import type { GameSettings, Player, Scores } from "../types/types";

/** Duration of both the score animation and the final score display, in milliseconds. */
const scoreDurationMs = 2000;

/**
 * Applies the theme's labels and connects the exit button to the confirmation dialog.
 * Confirming the exit sends the original settings back to the settings page.
 *
 * @param settings - Choices made at the start of the game.
 * @param settings.theme - Theme used for the dialog labels.
 * @param settings.startingPlayer - Player selected to go first, restored on exit.
 * @param settings.cardCount - Total number of cards on the board.
 */
export function setupDialogs({ theme, startingPlayer, cardCount }: GameSettings): void {
  const dialog = document.querySelector<HTMLDialogElement>("#quit-dialog")!;
  dialog.querySelector("form")!.addEventListener("formdata", ({ formData }): void => {
    formData.set("theme", theme);
    formData.set("player", startingPlayer);
    formData.set("cards", String(cardCount));
  });

  renderDialogLabels(dialog, theme);
  document.querySelector(".game-exit")?.addEventListener("click", (): void => dialog.showModal());
}

/**
 * Shows the final scores for the duration of the score animation.
 * Closing the dialog, either manually or when the timer expires, cancels
 * the timer and opens the winner or draw announcement.
 *
 * @param scores - Number of pairs each player found.
 */
export function showGameOver(scores: Scores): void {
  const gameOver = document.querySelector<HTMLDialogElement>("#game-over")!;
  renderFinalScores(scores);
  gameOver.style.setProperty("--score-duration", `${scoreDurationMs}ms`);
  gameOver.showModal();

  const timer = window.setTimeout((): void => gameOver.close(), scoreDurationMs);
  gameOver.addEventListener("close", (): void => handleGameOverClose(timer, scores), { once: true });
}

/**
 * Cancels the pending close timer and announces the winner or draw.
 *
 * @param timer - ID of the timeout that closes the final score dialog.
 * @param scores - Final scores used to determine the winner.
 */
function handleGameOverClose(timer: number, scores: Scores): void {
  window.clearTimeout(timer);
  const winner = document.querySelector<HTMLDialogElement>("#winner")!;
  renderWinner(winner, getWinner(scores));
  winner.showModal();
}

/**
 * Updates the exit confirmation buttons and the winner dialog's home link
 * where the selected theme uses different wording.
 *
 * @param dialog - Exit confirmation dialog containing the two buttons.
 * @param theme - Theme identifier used to choose the labels.
 */
function renderDialogLabels(dialog: HTMLDialogElement, theme: string): void {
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
 * @param scores - The final scores for both players.
 */
function renderFinalScores(scores: Scores): void {
  document.getElementById("final-blue")!.textContent = String(scores.blue);
  document.getElementById("final-orange")!.textContent = String(scores.orange);
}

/**
 * Sets the result text and the matching winner illustration.
 *
 * @param winner - The dialog element for the winner announcement.
 * @param result - The result of the game, either a player color or "draw".
 */
function renderWinner(winner: HTMLDialogElement, result: Player | "draw"): void {
  winner.dataset.result = result;
  winner.querySelector(".winner__intro")!.textContent =
    result === "draw" ? "It’s a" : "The winner is";
  document.getElementById("winner-name")!.textContent =
    result === "draw" ? "Draw" : `${result} player`;
}
