/** @file Renders the card buttons used on the game board. */

/**
 * Builds a face-down card with a one-based card number in its accessible label.
 *
 * @param {string} image - URL of the image revealed when the card is flipped.
 * @param {number} index - Zero-based position of the card in the shuffled deck.
 * @returns {string} HTML for a single card button with its cover and image.
 */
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
