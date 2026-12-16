/** @file Manages the exit confirmation, final scores, and winner dialogs. */
import { getWinner } from "./game";
import type { GameSettings } from "./gameSettings";
import type { Scores } from "./types";
import { renderDialogLabels, renderFinalScores, renderWinner } from "./templates/playboard";

/** Duration of both the score animation and the final score display, in milliseconds. */
const scoreDurationMs = 2000;

/**
 * Applies theme-specific dialog labels and connects the exit button to the
 * confirmation dialog. Confirming sends the original choices back to the
 * settings page, even if the current player has changed.
 *
 * @param settings - Initial theme, starting player, and card count.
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
 * Displays the final scores until the animation ends or the dialog closes
 * early. When the score dialog closes, announces the winner or a draw.
 *
 * @param scores - Number of pairs each player found.
 */
export function showGameOver(scores: Scores) {
  const gameOver = document.querySelector<HTMLDialogElement>("#game-over")!;
  renderFinalScores(scores);
  gameOver.style.setProperty("--score-duration", `${scoreDurationMs}ms`);
  gameOver.showModal();

  const timer = window.setTimeout(() => gameOver.close(), scoreDurationMs);
  gameOver.addEventListener("close", () => {
    window.clearTimeout(timer);
    const winner = document.querySelector<HTMLDialogElement>("#winner")!;
    renderWinner(winner, getWinner(scores));
    winner.showModal();
  }, { once: true });
}
