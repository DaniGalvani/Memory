import type { Player, Scores } from "../types";

/** Builds the markup for a single face-down card. */
export function renderCard(image: string, index: number) {
  return `
    <button class="card" type="button" aria-label="Karte ${index + 1} umdrehen">
      <div class="card__inner">
        <div class="card__face card__cover"></div>
        <div class="card__face card__face--back"><img class="card__image" src="${image}" alt="" draggable="false"></div>
      </div>
    </button>
  `;
}

/**
 * Updates the current player indicator and its screen reader label.
 *
 * @param player - Color of the player whose turn it is.
 */
export function showCurrentPlayer(player: Player) {
  document.body.classList.toggle("player-blue", player === "blue");
  document.body.classList.toggle("player-orange", player === "orange");
  document.querySelector(".player-marker")?.setAttribute("aria-label", player === "orange" ? "Orange player" : "Blue player");
}

/** Updates the number of pairs shown for one player. */
export function renderScore(player: Player, points: number) {
  document.querySelector(`.points-${player}`)!.textContent = String(points);
}

/** Fills in the final scores before the game-over dialog opens. */
export function renderFinalScores(scores: Scores) {
  document.getElementById("final-blue")!.textContent = String(scores.blue);
  document.getElementById("final-orange")!.textContent = String(scores.orange);
}

/** Sets the result text and the matching winner illustration. */
export function renderWinner(winner: HTMLDialogElement, result: Player | "draw") {
  winner.dataset.result = result;
  winner.querySelector(".winner__intro")!.textContent = result === "draw" ? "It’s a" : "The winner is";
  document.getElementById("winner-name")!.textContent = result === "draw" ? "Draw" : `${result} player`;
}

/** Applies the button labels for the selected theme. */
export function renderDialogLabels(dialog: HTMLDialogElement, theme: string) {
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
