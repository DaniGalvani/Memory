import './styles/pages/settings.scss';

const settingsForm = document.querySelector<HTMLFormElement>('#game-settings')!;
const startButton = document.querySelector<HTMLButtonElement>('.btn-start')!;
const boardSizeLabel = document.getElementById('board-size');
const themeLabel = document.getElementById('game-theme');
const playerLabel = document.getElementById('player');
const settingsActions = document.getElementById('set-actions');
let selectionVisible = false;

function updateSettings() {
  startButton.disabled = !settingsForm.checkValidity();
  const selectedTheme = settingsForm.querySelector<HTMLInputElement>('input[name="theme"]:checked');
  const selectedSize = settingsForm.querySelector<HTMLInputElement>('input[name="cards"]:checked');
  const selectedPlayer = settingsForm.querySelector<HTMLInputElement>('input[name="player"]:checked');

  if (themeLabel) {
    themeLabel.textContent = selectionVisible ? selectedTheme?.labels?.[0]?.textContent ?? 'Game theme' : 'Game theme';
  }

  if (boardSizeLabel) {
    boardSizeLabel.textContent = selectionVisible && selectedSize ? `Board-${selectedSize.value} Cards` : 'Board size';
  }

  if (playerLabel) {
    const playerName = selectedPlayer?.value === 'orange' ? 'Orange Player' : 'Blue Player';
    playerLabel.textContent = selectionVisible && selectedPlayer ? playerName : 'Player';
  }
}

function getSummaryItemSize(item: Element) {
  const { width, height } = getComputedStyle(item);
  return { width, height };
}

settingsActions?.addEventListener('click', (event) => {
  if (selectionVisible || (event.target instanceof Element && event.target.closest('.btn-start'))) return;

  const items = Array.from(settingsActions.querySelectorAll('.settings-summary > *'), item => ({
    item,
    previousSize: getSummaryItemSize(item),
  }));

  selectionVisible = true;
  settingsActions.classList.add('is-selected');
  updateSettings();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  for (const { item, previousSize } of items) {
    item.animate([previousSize, getSummaryItemSize(item)], {
      duration: 300,
      easing: 'cubic-bezier(0.16, 0.9, 0.3, 1.25)',
    });
  }
});

settingsForm.addEventListener('change', updateSettings);

settingsForm.addEventListener('submit', () => {
  const cardCount = new FormData(settingsForm).get('cards');
  if (typeof cardCount === 'string') localStorage.setItem('cardCount', cardCount);
});

updateSettings();
window.addEventListener('pageshow', updateSettings);
