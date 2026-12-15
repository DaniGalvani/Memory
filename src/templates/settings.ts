const boardSizeLabel = document.getElementById('board-size');
const themeLabel = document.getElementById('game-theme');
const playerLabel = document.getElementById('player');

/** Displays the selected options or the initial placeholders. */
export function renderSettingsSummary(
  theme: HTMLInputElement | null,
  size: HTMLInputElement | null,
  player: HTMLInputElement | null,
) {
  if (themeLabel) themeLabel.textContent = theme?.labels?.[0]?.textContent ?? 'Game theme';
  if (boardSizeLabel) boardSizeLabel.textContent = size ? `Board-${size.value} Cards` : 'Board size';
  if (playerLabel) {
    const playerName = player?.value === 'orange' ? 'Orange Player' : 'Blue Player';
    playerLabel.textContent = player ? playerName : 'Player';
  }
}
