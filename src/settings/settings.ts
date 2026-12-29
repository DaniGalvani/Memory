/**
 * @file Manages the game settings and their preview. The form passes the settings
 * to the game board via the URL and saves the card count in `localStorage`.
 */
import '../styles/pages/settings.scss';

/** Form that sends the selected options to the board as URL parameters. */
const settingsForm = document.querySelector<HTMLFormElement>('#game-settings')!;
/** Submit button enabled once all required options are selected. */
const startButton = document.querySelector<HTMLButtonElement>('.btn-start')!;
/** Preview of the total card count, if present in the settings bar. */
const boardSizeLabel = document.getElementById('board-size');
/** Preview of the selected theme's display name, if present. */
const themeLabel = document.getElementById('game-theme');
/** Preview of the starting player's color, if present. */
const playerLabel = document.getElementById('player');
/** Container that switches from compact placeholders to the full selection summary. */
const settingsActions = document.getElementById('set-actions')!;

/**
 * Restores the selection, updates the preview, and connects the form events.
 *
 * @returns {void}
 */
function initializeSettings() {
  restoreSettings();
  updateSettings();

  settingsForm.addEventListener('change', updateSettings);
  settingsForm.addEventListener('submit', saveCardCount);
}

/**
 * Checks radio buttons whose names and values match the URL parameters
 * sent back by the board. Unmatched groups keep their current selection.
 *
 * @returns {void}
 */
function restoreSettings() {
  const parameters = new URLSearchParams(window.location.search);
  for (const option of settingsForm.querySelectorAll<HTMLInputElement>('input[type="radio"]')) {
    if (parameters.get(option.name) === option.value) option.checked = true;
  }
}

/**
 * Enables Start and shows the selection summary when all required groups
 * are complete. Otherwise, disables Start and restores the placeholders.
 *
 * @returns {void}
 */
function updateSettings() {
  const ready = settingsForm.checkValidity();
  startButton.disabled = !ready;
  settingsActions.classList.toggle('is-selected', ready);
  if (ready) {
    showSelectedSettings();
  } else {
    renderSettingsSummary(null, null, null);
  }
}

/**
 * Displays the three selected options in the settings bar.
 *
 * @returns {void}
 */
function showSelectedSettings() {
  const theme = getPreviewOption('theme');
  const size = getPreviewOption('cards');
  const player = getPreviewOption('player');

  renderSettingsSummary(theme, size, player);
}

/**
 * Displays each selected option in the settings bar, using the corresponding
 * placeholder for any option passed as `null`.
 *
 * @param {HTMLInputElement | null} theme - Selected theme, or `null` to show "Game theme".
 * @param {HTMLInputElement | null} size - Selected card count, or `null` to show "Board size".
 * @param {HTMLInputElement | null} player - Selected starting player, or `null` to show "Player".
 * @returns {void}
 */
function renderSettingsSummary(
  theme: HTMLInputElement | null,
  size: HTMLInputElement | null,
  player: HTMLInputElement | null,
) {
  if (themeLabel) themeLabel.textContent = theme?.labels?.[0]?.textContent ?? 'Game theme';
  if (boardSizeLabel)
    boardSizeLabel.textContent = size ? `Board-${size.value} Cards` : 'Board size';
  if (playerLabel) {
    const playerName = player?.value === 'orange' ? 'Orange Player' : 'Blue Player';
    playerLabel.textContent = player ? playerName : 'Player';
  }
}

/**
 * Looks up the checked input for one group in the settings preview.
 *
 * @param {'theme' | 'cards' | 'player'} name - Name of the radio button group.
 * @returns {HTMLInputElement | null} The checked input, or `null` if the group has no selection.
 */
function getPreviewOption(name: 'theme' | 'cards' | 'player') {
  return settingsForm.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
}

/**
 * Saves the selected card count in `localStorage` on form submission
 * so the board can use it when the URL has no valid card count.
 *
 * @returns {void}
 * @throws {DOMException} If the browser blocks storage access or the write exceeds the quota.
 */
function saveCardCount() {
  const cardCount = new FormData(settingsForm).get('cards');
  if (typeof cardCount === 'string') localStorage.setItem('cardCount', cardCount);
}

initializeSettings();
