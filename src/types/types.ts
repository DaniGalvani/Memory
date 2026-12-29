/** @file Defines the types for game settings, game logic, and the playboard. */
import type { cardImagesByTheme } from "../game/cardImages";
import type { createGame } from "../game/game";

/** Player color used as the key for the player's score. */
export type Player = "blue" | "orange";

/** Number of matched pairs earned by each player, keyed by player color. */
export type Scores = Record<Player, number>;

/** Name of a theme with a registered set of card images. */
export type Theme = keyof typeof cardImagesByTheme;

/** Initial choices used to build the board and restore the settings on exit. */
export type GameSettings = {
  /** Theme key used to select the card images and board styles. */
  theme: Theme;
  /** Player who takes the first turn and is selected again on exit. */
  startingPlayer: Player;
  /** Total cards on the board (16, 24, or 36), counting both cards in each pair. */
  cardCount: number;
};

/** Outcome of a matching pair, including the scores at the time of the match. */
export type MatchResult = {
  type: "match";
  first: number;
  player: Player;
  scores: Scores;
  complete: boolean;
};

/**
 * Result of a valid card selection, distinguished by `type`.
 *
 * - `first` leaves one card face up while the player chooses a second card.
 * - `mismatch` identifies the first card by its zero-based index (`first`).
 * - `match` includes the same index, the scoring `player`, a snapshot of
 *   both `scores`, and a `complete` flag indicating whether all pairs were found.
 */
export type FlipResult = { type: "first" } | { type: "mismatch"; first: number } | MatchResult;

/** Each game owns its deck, selections, and scores. */
export type GameState = {
  cards: readonly string[];
  matched: Set<number>;
  scores: Scores;
  currentPlayer: Player;
  firstCard: number | null;
  waitingForFlipBack: boolean;
};

export type Game = ReturnType<typeof createGame>;
