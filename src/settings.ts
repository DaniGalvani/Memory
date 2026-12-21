/**
 * @file Manages the game settings and their preview. The form passes the settings
 * to the game board via the URL and saves the card count in `localStorage`.
 */
import './styles/pages/settings.scss';
import { renderSettingsSummary } from './templates/settings';

const settingsForm = document.querySelector<HTMLFormElement>('#game-settings')!;
const startButton = document.querySelector<HTMLButtonElement>('.btn-start')!;
const settingsActions = document.getElementById('set-actions')!;

/** Restores the selection, updates the preview, and connects the form events. */
function initializeSettings() {
  restoreSettings();
  updateSettings();

  settingsForm.addEventListener('change', updateSettings);
  settingsForm.addEventListener('submit', saveCardCount);
}

/** Restores matching options when returning from the board. */
function restoreSettings() {
  const parameters = new URLSearchParams(window.location.search);
  for (const option of settingsForm.querySelectorAll<HTMLInputElement>('input[type="radio"]')) {
    if (parameters.get(option.name) === option.value) option.checked = true;
  }
}

/** Keep the compact placeholders until all three groups have a selection. */
function updateSettings() {
  const ready = settingsForm.checkValidity();
  startButton.disabled = !ready;
  settingsActions.classList.toggle('is-selected', ready);
  if (!ready) {
    renderSettingsSummary(null, null, null);
    return;
  }

  const theme = getPreviewOption('theme');
  const size = getPreviewOption('cards');
  const player = getPreviewOption('player');

  renderSettingsSummary(theme, size, player);
}

/** Returns the selected option or null if the group is still empty. */
function getPreviewOption(name: 'theme' | 'cards' | 'player') {
  return settingsForm.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
}

/** Saves the selected card count when the game starts. */
function saveCardCount() {
  const cardCount = new FormData(settingsForm).get('cards');
  if (typeof cardCount === 'string') localStorage.setItem('cardCount', cardCount);
}

document.addEventListener('DOMContentLoaded', initializeSettings);
