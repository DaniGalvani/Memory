import assert from "node:assert/strict";
import { test } from "node:test";
import { runnerImport } from "vite";

const { createCardPairs, createGame, getWinner } = (await runnerImport("./src/game/game.ts")).module;
const { parseGameSettings } = (await runnerImport("./src/settings/gameSettings.ts")).module;

test("every supported board size has exactly two cards per selected image", () => {
  const images = Object.freeze(Array.from({ length: 18 }, (_, index) => `image-${index}`));
  for (const size of [16, 24, 36]) {
    const deck = createCardPairs(size, images);
    assert.equal(deck.length, size);
    assert.equal(new Set(deck).size, size / 2);
    for (const image of new Set(deck)) {
      assert.ok(images.includes(image));
      assert.equal(deck.filter(card => card === image).length, 2);
    }
  }
});

test("incomplete pairs and requests exceeding the available images are rejected", () => {
  for (const size of [-2, 0, 2.5, 3, 6]) {
    assert.throws(() => createCardPairs(size, ["a", "b"]));
  }
});

test("a match earns one point and the same player continues until the last pair", () => {
  const game = createGame(["a", "b", "b", "a"], "orange");
  assert.deepEqual(game.flipCard(0), { type: "first" });
  assert.equal(game.flipCard(0), null);
  assert.deepEqual(game.flipCard(3), {
    type: "match", first: 0, player: "orange", scores: { blue: 0, orange: 1 }, complete: false,
  });
  assert.equal(game.flipCard(3), null);
  game.flipCard(2);
  assert.deepEqual(game.flipCard(1), {
    type: "match", first: 2, player: "orange", scores: { blue: 0, orange: 2 }, complete: true,
  });
  assert.equal(game.flipCard(1), null);
});

test("a mismatch blocks further flips until both cards are hidden and the turn passes once", () => {
  const game = createGame(["a", "b", "a", "b"], "blue");
  game.flipCard(0);
  assert.deepEqual(game.flipCard(1), { type: "mismatch", first: 0 });
  assert.equal(game.flipCard(2), null);
  assert.equal(game.finishFlipBack(), "orange");
  assert.equal(game.finishFlipBack(), "orange");
  game.flipCard(1);
  game.flipCard(0);
  assert.equal(game.finishFlipBack(), "blue");
  game.flipCard(0);
  assert.deepEqual(game.flipCard(2).scores, { blue: 1, orange: 0 });
});

test("the final scores determine the winner or a draw", () => {
  assert.equal(getWinner({ blue: 5, orange: 3 }), "blue");
  assert.equal(getWinner({ blue: 3, orange: 5 }), "orange");
  assert.equal(getWinner({ blue: 4, orange: 4 }), "draw");
});

test("valid URL settings override the saved board size", () => {
  const params = new URLSearchParams("theme=theme4&player=orange&cards=24");
  assert.deepEqual(parseGameSettings(params, "36"), {
    theme: "theme4", startingPlayer: "orange", cardCount: 24,
  });
});

test("invalid settings fall back to a supported saved size or the defaults", () => {
  const params = new URLSearchParams("theme=constructor&player=red&cards=8");
  assert.deepEqual(parseGameSettings(params, "36"), {
    theme: "theme1", startingPlayer: "blue", cardCount: 36,
  });
  assert.equal(parseGameSettings(params, "17").cardCount, 16);
  assert.equal(parseGameSettings(new URLSearchParams(), null).cardCount, 16);
});
