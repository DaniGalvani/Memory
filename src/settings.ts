/**
 * @file Manages the game settings and their preview. The form passes the settings
 * to the game board via the URL and saves the card count in `localStorage`.
 */
import './styles/pages/settings.scss';

const settingsForm = document.querySelector<HTMLFormElement>('#game-settings')!;
const startButton = document.querySelector<HTMLButtonElement>('.btn-start')!;
const boardSizeLabel = document.getElementById('board-size');
const themeLabel = document.getElementById('game-theme');
const playerLabel = document.getElementById('player');
const settingsActions = document.getElementById('set-actions');
let selectionVisible = restoreSettings();

/** Restores matching options when returning from the board. */
function restoreSettings() {
  const parameters = new URLSearchParams(window.location.search);
  for (const option of settingsForm.querySelectorAll<HTMLInputElement>('input[type="radio"]')) {
    if (parameters.get(option.name) === option.value) option.checked = true;
  }
  return settingsForm.checkValidity();
}

/**
 * Updates the preview and enables the start button once the user has selected
 * a theme, a starting player, and a card count.
 */
function updateSettings() {
  startButton.disabled = !settingsForm.checkValidity();
  settingsActions?.classList.toggle('is-selected', selectionVisible);
  const theme = getPreviewOption('theme');
  const size = getPreviewOption('cards');
  const player = getPreviewOption('player');

  if (themeLabel) themeLabel.textContent = theme?.labels?.[0]?.textContent ?? 'Game theme';
  if (boardSizeLabel) boardSizeLabel.textContent = size ? `Board-${size.value} Cards` : 'Board size';
  if (playerLabel) {
    const playerName = player?.value === 'orange' ? 'Orange Player' : 'Blue Player';
    playerLabel.textContent = player ? playerName : 'Player';
  }
}

/** Returns the checked option only when the preview is visible. */
function getPreviewOption(name: 'theme' | 'cards' | 'player') {
  if (!selectionVisible) return null;
  return settingsForm.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`);
}

/**
 * Measures a preview item before or after its text changes.
 *
 * @param item - Settings summary item whose size is animated.
 * @returns The computed width and height as CSS values for the animation.
 */
function getSummaryItemSize(item: Element) {
  const { width, height } = getComputedStyle(item);
  return { width, height };
}

/** Animates the preview from its previous dimensions to the updated size. */
function animateSummaryItem(item: Element, previousSize: ReturnType<typeof getSummaryItemSize>) {
  item.animate([previousSize, getSummaryItemSize(item)], {
    duration: 300,
    easing: 'cubic-bezier(0.16, 0.9, 0.3, 1.25)',
  });
}

settingsActions?.addEventListener('click', (event) => {
  if (selectionVisible || (event.target instanceof Element && event.target.closest('.btn-start'))) return;

  const items = settingsActions.querySelectorAll('.settings-summary > *');
  const measurements = Array.from(items, item => ({ item, previousSize: getSummaryItemSize(item) }));
  selectionVisible = true;
  updateSettings();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const { item, previousSize } of measurements) {
    animateSummaryItem(item, previousSize);
  }
});

settingsForm.addEventListener('change', updateSettings);

settingsForm.addEventListener('submit', () => {
  const cardCount = new FormData(settingsForm).get('cards');
  if (typeof cardCount === 'string') localStorage.setItem('cardCount', cardCount);
});

updateSettings();
window.addEventListener('pageshow', updateSettings);
