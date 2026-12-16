/**
 * @file Creates shuffled decks and manages turns, matching, and scoring
 * independently of the user interface.
 */
import type { Player, Scores } from "./types";

/**
 * Shuffles a copy of the array using the Fisher-Yates algorithm.
 *
 * @template T - Type of the array elements.
 * @param items - Array to shuffle. The original array remains unchanged.
 * @returns A new array with the elements in random order.
 */
function shuffle<T>(items: readonly T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex]!, shuffled[index]!];
  }
  return shuffled;
}

/**
 * Randomly selects one image per pair and shuffles all the cards.
 *
 * @param cardCount - Total number of cards on the board.
 * @param images - URLs of the distinct images in the selected theme.
 * @returns A shuffled list in which each selected image URL appears twice.
 * @throws {Error} If the card count is not a positive even integer
 * or there are too few images to create all the pairs.
 */
export function createCardPairs(cardCount: number, images: readonly string[]): string[] {
  if (!Number.isInteger(cardCount) || cardCount < 2 || cardCount % 2 !== 0 || cardCount > images.length * 2) {
    throw new Error("Die Kartenanzahl muss gerade sein und es müssen genügend Motive vorhanden sein.");
  }
  const selected = shuffle(images).slice(0, cardCount / 2);
  return shuffle([...selected, ...selected]);
}

/**
 * Outcome of a valid card selection. The second selection identifies the
 * first card by index. A match also includes a snapshot of both scores
 * and indicates whether all pairs have been found.
 */
type FlipResult =
  | { type: "first" }
  | { type: "mismatch"; first: number }
  | { type: "match"; first: number; player: Player; scores: Scores; complete: boolean };

/**
 * Starts a two-player game with no cards revealed and both scores at zero.
 * Each card has a unique position. Two cards match if they share an image URL.
 *
 * @param cards - Shuffled image URLs, one per card, in board order.
 * @param startingPlayer - Color of the player who takes the first turn.
 * @returns The functions that select a card and finish a pending flip-back.
 */
export function createGame(cards: readonly string[], startingPlayer: Player) {
  const matched = new Set<number>();
  const scores: Scores = { blue: 0, orange: 0 };
  let currentPlayer = startingPlayer;
  let firstCard: number | null = null;
  let waitingForFlipBack = false;

  /**
   * Records the first selection or checks the pair on the second selection.
   * A match earns one point and another turn. A mismatch blocks further
   * selections until the caller invokes `finishFlipBack()`.
   *
   * @param index - Zero-based position of the selected card in the deck.
   * @returns The selection outcome, or `null` for an invalid index, an already
   * revealed card, or any selection during the flip-back delay.
   */
  function flipCard(index: number): FlipResult | null {
    if (waitingForFlipBack || index === firstCard || matched.has(index) || cards[index] === undefined) {
      return null;
    }

    if (firstCard === null) {
      firstCard = index;
      return { type: "first" };
    }

    return resolvePair(firstCard, index);
  }

  /** Clears the selection and blocks further flips if the cards differ. */
  function resolvePair(first: number, second: number): FlipResult {
    firstCard = null;
    if (cards[first] !== cards[second]) {
      waitingForFlipBack = true;
      return { type: "mismatch", first };
    }
    return recordMatch(first, second);
  }

  /** Marks both cards as matched and awards the current player one point. */
  function recordMatch(first: number, second: number): FlipResult {
    matched.add(first);
    matched.add(second);
    scores[currentPlayer]++;
    return {
      type: "match",
      first,
      player: currentPlayer,
      scores: { ...scores },
      complete: matched.size === cards.length,
    };
  }

  /**
   * Passes the turn and allows new selections after the caller hides a
   * mismatched pair. Repeated calls have no effect until the next mismatch.
   *
   * @returns The player whose turn it is now.
   */
  function finishFlipBack(): Player {
    if (waitingForFlipBack) {
      currentPlayer = currentPlayer === "blue" ? "orange" : "blue";
      waitingForFlipBack = false;
    }
    return currentPlayer;
  }

  return { flipCard, finishFlipBack };
}

/**
 * Determines the outcome by comparing the number of pairs each player found.
 *
 * @param scores - Final scores for both players.
 * @returns The winning player's color, or `"draw"` if the scores are equal.
 */
export function getWinner(scores: Scores): Player | "draw" {
  if (scores.blue === scores.orange) return "draw";
  return scores.blue > scores.orange ? "blue" : "orange";
}
