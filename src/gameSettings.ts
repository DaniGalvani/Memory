/** @file Resolves the initial game settings from the URL and saved board size. */
import { cardImagesByTheme } from "./cardImages";
import type { Player } from "./types";

/** Name of a theme with a registered set of card images. */
type Theme = keyof typeof cardImagesByTheme;

/** Initial choices used to build the board and restore the settings on exit. */
export type GameSettings = {
  theme: Theme;
  startingPlayer: Player;
  cardCount: number;
};

/** Supported board sizes, counted in individual cards. */
const validCounts = [16, 24, 36];

/**
 * Checks whether the requested theme is available.
 *
 * @param value - Theme name from the URL.
 * @returns `true` if the name is a key in `cardImagesByTheme`.
 */
function isTheme(value: string): value is Theme {
  return Object.hasOwn(cardImagesByTheme, value);
}

/**
 * Validates the requested settings. The theme defaults to `theme1` and the
 * starting player to `blue`. A missing or invalid card count falls back to
 * the saved size, then to 16 cards.
 *
 * @param parameters - URL query parameters for `theme`, `player`, and `cards`.
 * @param savedCount - Previously saved card count, or `null` if none exists.
 * @returns The validated settings for a new game.
 */
export function parseGameSettings(parameters: URLSearchParams, savedCount: string | null): GameSettings {
  const theme = parameters.get("theme") ?? "";
  const requested = Number(parameters.get("cards"));
  const saved = Number(savedCount);
  const fallback = validCounts.includes(saved) ? saved : 16;

  return {
    theme: isTheme(theme) ? theme : "theme1",
    startingPlayer: parameters.get("player") === "orange" ? "orange" : "blue",
    cardCount: validCounts.includes(requested) ? requested : fallback,
  };
}

/**
 * Reads the current URL and the card count saved in `localStorage`.
 * Updates legacy 32-card links to 36 cards without adding a history entry.
 *
 * @returns The initial settings for the current board.
 */
export function readGameSettings(): GameSettings {
  const parameters = new URLSearchParams(window.location.search);
  if (parameters.get("cards") === "32") {
    parameters.set("cards", "36");
    window.history.replaceState(null, "", `${window.location.pathname}?${parameters}${window.location.hash}`);
  }
  return parseGameSettings(parameters, localStorage.getItem("cardCount"));
}
