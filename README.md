# Memory

Memory is a browser game for two players sharing one device. Play as Blue or Orange and take turns flipping cards to find matching pairs. The player with the most pairs wins.

| Code vibes | Gaming | DA Project | Foods |
| :---: | :---: | :---: | :---: |
| ![Turquoise card with the Git logo](assets/img/Theme%20Visual.png) | ![Pink card with colorful dice](assets/img/gaming.png) | ![Blue card with a wave](assets/img/DA%20projects.png) | ![Orange card with a wrap](assets/img/foods.png) |

## Run locally

You'll need Git, npm, and Node.js (20.19.0 or later in the 20.x series, or 22.12.0 or later).

```bash
git clone https://github.com/DaniGalvani/Memory.git
cd Memory
npm ci
npm run dev
```

Vite opens the game in your browser. If a tab doesn't open automatically, open the URL shown in your terminal.

## How to play

1. Select **Play**. Keep the **Code vibes** theme or choose another one. Choose whether **Blue** or **Orange** goes first and pick **16, 24, or 36 cards** (8, 12, or 18 pairs).
2. Once the settings bar shows all three choices, select **Start** to begin the game.
3. On your turn, flip two cards.
   - If the cards **match**, they stay face up. You earn one point and take another turn.
   - If the cards **don't match**, they flip back after one second. The other player takes the next turn.
4. After the last pair is found, the game shows the final scores, then announces the winner or a draw.

To end a game early, select **Exit game** and confirm. You'll return to the settings page with the same theme, starting player, and board size selected. To keep playing, select **Back to game** in the confirmation dialog.

## Development

The game uses three HTML pages, TypeScript, and SCSS. Vite runs the development server and builds the game for production.

| File or directory | Purpose |
| --- | --- |
| [index.html](index.html) | Displays the start screen and links to the settings page |
| [src/settings/settings.ts](src/settings/settings.ts) | Validates the selected options and updates the preview |
| [src/playboard/playboard.ts](src/playboard/playboard.ts) | Handles card clicks and displays the current player and scores |
| [src/game/game.ts](src/game/game.ts) | Creates the deck and handles turns, matches, scores, and the winner |
| [src/game/cardImages.ts](src/game/cardImages.ts) | Lists the card images for each theme |
| [src/settings/gameSettings.ts](src/settings/gameSettings.ts) | Reads the board settings from the URL and the saved board size |
| [src/playboard/dialogs.ts](src/playboard/dialogs.ts) | Handles the exit confirmation, final scores, and winner dialogs |
| [src/templates/playboard.ts](src/templates/playboard.ts) | Builds the HTML for a single card |
| [src/styles/](src/styles/) | Contains responsive layouts, animations, and styles for all four themes |
| [assets/img/cards/](assets/img/cards/) | Stores card images by theme |

The settings page passes your choices to the game board as URL query parameters. For example, open `/src/playboard/playboard.html?theme=theme4&player=orange&cards=24` on the running server to start a 24-card game with the Foods theme and Orange going first. The game shuffles the cards each time the page loads.

### Run the tests

Run `npm test` to check deck creation, turns, scoring, and settings without a browser.

### Preview the production build

```bash
npm run build
npm run preview
```

`npm run build` checks the TypeScript types and builds all three pages and their assets in `dist/`. Run `npm run preview` to test that build locally in your browser.
