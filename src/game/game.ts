/**
 * @file Creates shuffled decks and manages turns, matching, and scoring
 * independently of the user interface.
 */
import type { FlipResult, GameState, MatchResult, Player, Scores } from "../types/types";

/**
 * Shuffles a copy of the array using the Fisher-Yates algorithm.
 *
 * @template T - Type of the array elements.
 * @param {readonly T[]} items - Array to shuffle. The original array remains unchanged.
 * @returns {T[]} A new array with the elements in random order.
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
 * @param {number} cardCount - Total number of cards on the board.
 * @param {readonly string[]} images - URLs of the distinct images in the selected theme.
 * @returns {string[]} A shuffled list in which each selected image URL appears twice.
 * @throws {Error} If the card count is not a positive even integer
 * or there are too few images to create all the pairs.
 */
export function createCardPairs(cardCount: number, images: readonly string[]): string[] {
  if (
    !Number.isInteger(cardCount) ||
    cardCount < 2 ||
    cardCount % 2 !== 0 ||
    cardCount > images.length * 2
  ) {
    throw new Error(
      "Die Kartenanzahl muss gerade sein und es müssen genügend Motive vorhanden sein."
    );
  }
  const selected = shuffle(images).slice(0, cardCount / 2);
  return shuffle([...selected, ...selected]);
}

/**
 * Starts a two-player game with no cards revealed and both scores at zero.
 * Each card has a unique position. Two cards match if they share an image URL.
 *
 * @param {readonly string[]} cards - Shuffled image URLs, one per card, in board order.
 * @param {Player} startingPlayer - Color of the player who takes the first turn.
 * @returns {import("../types/types").Game} An object with `flipCard` to select a card and `finishFlipBack`
 * to pass the turn once a mismatched pair is hidden.
 */
export function createGame(cards: readonly string[], startingPlayer: Player) {
  const state: GameState = {
    cards,
    matched: new Set(),
    scores: { blue: 0, orange: 0 },
    currentPlayer: startingPlayer,
    firstCard: null,
    waitingForFlipBack: false,
  };
  return {
    /**
     * Selects a card in this game.
     *
     * @param {number} index - Zero-based position of the card in the deck.
     * @returns {FlipResult | null} The selection outcome, or `null` if the move is invalid.
     */
    flipCard: (index: number) => flipCard(state, index),
    /**
     * Resumes play once a mismatched pair is hidden.
     *
     * @returns {Player} The player whose turn it is now.
     */
    finishFlipBack: () => finishFlipBack(state),
  };
}

/**
 * Checks whether the player can reveal the selected card.
 *
 * @param {GameState} state - Current game.
 * @param {number} index - Zero-based position of the card in the deck.
 * @returns {boolean} `true` if the board is unlocked and the card exists and is face down.
 */
function canFlipCard(state: GameState, index: number): boolean {
  return (
    !state.waitingForFlipBack &&
    index !== state.firstCard &&
    !state.matched.has(index) &&
    state.cards[index] !== undefined
  );
}

/**
 * Records the first selection or checks the pair on the second selection.
 * A match earns one point and another turn. A mismatch blocks further
 * selections until the caller invokes `finishFlipBack()`.
 *
 * @param {GameState} state - Current game.
 * @param {number} index - Zero-based position of the selected card in the deck.
 * @returns {FlipResult | null} The selection outcome, or `null` if the card cannot be flipped.
 */
function flipCard(state: GameState, index: number): FlipResult | null {
  if (!canFlipCard(state, index)) return null;

  if (state.firstCard === null) {
    state.firstCard = index;
    return { type: "first" };
  }

  return resolvePair(state, state.firstCard, index);
}

/**
 * Clears the first selection and compares the two cards. A mismatch
 * blocks further selections until both cards have been hidden.
 *
 * @param {GameState} state - Current game.
 * @param {number} first - Zero-based index of the first card revealed this turn.
 * @param {number} second - Zero-based index of the newly revealed card.
 * @returns {FlipResult} A mismatch identifying the first card, or the recorded match.
 */
function resolvePair(state: GameState, first: number, second: number): FlipResult {
  state.firstCard = null;
  if (state.cards[first] !== state.cards[second]) {
    state.waitingForFlipBack = true;
    return { type: "mismatch", first };
  }
  return recordMatch(state, first, second);
}

/**
 * Marks both cards as matched and awards the current player one point.
 *
 * @param {GameState} state - Current game.
 * @param {number} first - Zero-based index of the first card in the pair.
 * @param {number} second - Zero-based index of the second card in the pair.
 * @returns {MatchResult} The first card's index, the scoring player, a snapshot of the
 * updated scores, and whether this pair completes the board.
 */
function recordMatch(state: GameState, first: number, second: number): MatchResult {
  const { matched, scores, currentPlayer } = state;
  matched.add(first);
  matched.add(second);
  scores[currentPlayer]++;
  return {
    type: "match",
    first,
    player: currentPlayer,
    scores: { ...scores },
    complete: matched.size === state.cards.length,
  };
}

/**
 * Passes the turn and allows new selections after the caller hides a
 * mismatched pair. Repeated calls have no effect until the next mismatch.
 *
 * @param {GameState} state - Current game.
 * @returns {Player} The player whose turn it is now.
 */
function finishFlipBack(state: GameState): Player {
  if (state.waitingForFlipBack) {
    state.currentPlayer = state.currentPlayer === "blue" ? "orange" : "blue";
    state.waitingForFlipBack = false;
  }
  return state.currentPlayer;
}

/**
 * Determines the outcome by comparing the number of pairs each player found.
 *
 * @param {Scores} scores - Final scores for both players.
 * @returns {Player | "draw"} The winning player's color, or `"draw"` if the scores are equal.
 */
export function getWinner(scores: Scores): Player | "draw" {
  if (scores.blue === scores.orange) return "draw";
  return scores.blue > scores.orange ? "blue" : "orange";
}
