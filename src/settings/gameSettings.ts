/** @file Resolves the initial game settings from the URL and saved board size. */
import { cardImagesByTheme } from "../game/cardImages";
import type { GameSettings, Theme } from "../types/types";

/** Supported board sizes, counted in individual cards. */
const validCounts = [16, 24, 36];

/**
 * Checks whether the requested theme is available.
 *
 * @param {string} value - Theme name from the URL.
 * @returns {value is Theme} `true` if the name is a key in `cardImagesByTheme`.
 */
function isTheme(value: string): value is Theme {
  return Object.hasOwn(cardImagesByTheme, value);
}

/**
 * Validates the requested settings. The theme defaults to `theme1` and the
 * starting player to `blue`. A missing or invalid card count falls back to
 * the saved size, then to 16 cards.
 *
 * @param {URLSearchParams} parameters - URL query parameters for `theme`, `player`, and `cards`.
 * @param {string | null} savedCount - Previously saved card count, or `null` if none exists.
 * @returns {GameSettings} The validated settings for a new game.
 */
export function parseGameSettings(
  parameters: URLSearchParams,
  savedCount: string | null
): GameSettings {
  const theme = parameters.get("theme") ?? "";
  return {
    theme: isTheme(theme) ? theme : "theme1",
    startingPlayer: parameters.get("player") === "orange" ? "orange" : "blue",
    cardCount: resolveCardCount(parameters.get("cards"), savedCount),
  };
}

/**
 * Uses the requested board size if valid, then tries the saved size.
 *
 * @param {string | null} requestedCount - Card count from the URL, or `null` if absent.
 * @param {string | null} savedCount - Previously saved card count, or `null` if none exists.
 * @returns {number} The first supported card count, defaulting to 16.
 */
function resolveCardCount(requestedCount: string | null, savedCount: string | null): number {
  const requested = Number(requestedCount);
  if (validCounts.includes(requested)) return requested;

  const saved = Number(savedCount);
  return validCounts.includes(saved) ? saved : 16;
}

/**
 * Reads the current URL and the card count saved in `localStorage`.
 * Updates legacy 32-card links to 36 cards without adding a history entry.
 *
 * @returns {GameSettings} The initial settings for the current board.
 * @throws {DOMException} If the browser blocks storage access or the history update.
 */
export function readGameSettings(): GameSettings {
  const parameters = new URLSearchParams(window.location.search);
  if (parameters.get("cards") === "32") {
    parameters.set("cards", "36");
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${parameters}${window.location.hash}`
    );
  }
  return parseGameSettings(parameters, localStorage.getItem("cardCount"));
}
