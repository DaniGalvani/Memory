import './styles/pages/settings.scss';

const settingsOptions = document.querySelectorAll<HTMLInputElement>('.settings-options input[type="radio"]');
const startLink = document.querySelector<HTMLAnchorElement>('.btn-start');
const boardSizeLabel = document.getElementById('board-size');
const themeLabel = document.getElementById('game-theme');
const playerLabel = document.getElementById('player');
const settingsActions = document.getElementById('set-actions');
let selectionVisible = false;

function updateSettings() {
  const selectedTheme = document.querySelector<HTMLInputElement>('input[name="themes"]:checked');
  const selectedSize = document.querySelector<HTMLInputElement>('input[name="board-size"]:checked');
  const selectedPlayer = document.querySelector<HTMLInputElement>('input[name="player"]:checked');
  const cardCount = selectedSize?.value ?? '16';

  if (startLink) {
    const parameters = new URLSearchParams({
      cards: cardCount,
      theme: selectedTheme?.value ?? 'theme1',
      player: selectedPlayer?.value ?? 'blue',
    });
    startLink.href = `./playboard.html?${parameters}`;
  }

  if (themeLabel) {
    themeLabel.textContent = selectionVisible ? selectedTheme?.labels?.[0]?.textContent ?? 'Game theme' : 'Game theme';
  }

  if (boardSizeLabel) {
    boardSizeLabel.textContent = selectionVisible ? `Board-${cardCount} Cards` : 'Board size';
  }

  if (playerLabel) {
    const playerName = selectedPlayer?.id === 'player-orange' ? 'Orange Player' : 'Blue Player';
    playerLabel.textContent = selectionVisible ? playerName : 'Player';
  }
}

settingsActions?.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('.btn-start')) return;

  selectionVisible = true;
  settingsActions.classList.add('is-selected');
  updateSettings();
});

settingsOptions.forEach((option) => {
  option.addEventListener('change', updateSettings);
});

startLink?.addEventListener('click', () => {
  const selectedSize = document.querySelector<HTMLInputElement>('input[name="board-size"]:checked');
  localStorage.setItem('cardCount', selectedSize?.value ?? '16');
});

updateSettings();
window.addEventListener('pageshow', updateSettings);
