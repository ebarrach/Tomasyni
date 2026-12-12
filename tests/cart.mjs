import test from "node:test";
import assert from "node:assert/strict";
import { price, line, sum, toggle, restore, menu } from "../shared/catalog.ts";
test("session", () =>
  assert.deepEqual(restore(JSON.stringify([line(0), line(4)])), [
    line(0),
    line(4),
  ]));
test("session corrompue", () => {
  for (const r of [
    "error",
    "[{}]",
    JSON.stringify([{ ...line(4), q: -1 }]),
    JSON.stringify([{ ...line(0), items: ["__proto__"] }]),
  ])
    assert.deepEqual(restore(r), []);
});
import { ids, snacks, names } from "../shared/catalog.ts";
test("41 recettes de la carte et 24 snacks photographiés", () => {
  assert.equal(ids.length, 41);
  assert.equal(snacks.filter((k) => /^s\d/.test(k)).length, 24);
  for (const i of ids) assert.ok(menu[i].items.every((k) => names[k]));
  assert.deepEqual(
    ids.map((i) => price(line(i))),
    [
      11, 12, 10, 16, 7, 9, 13, 11, 11, 12, 12, 12.5, 13.5, 13, 13, 13, 12, 14,
      13, 13.5, 14, 14, 15, 16, 15, 15, 15, 13, 11, 11, 14, 14, 13.5, 15, 16,
      16, 15, 16, 13, 14, 10,
    ].map((n) => n * 100),
  );
});
test("plateau vierge puis ajouts indépendants", () => {
  assert.deepEqual(line(4).items, []);
  const tray = snacks.reduce(toggle, line(4));
  assert.deepEqual(tray.items, snacks);
  assert.equal(toggle(tray, "s7").items.length, 26);
  assert.equal(sum([tray, { ...line(3), q: 2 }]), 3200);
});
test("Pitta au choix", () =>
  assert.deepEqual(
    toggle(line(menu.findIndex((v) => v.name === "Pitta")), "chicken").items,
    ["sauce", "cheese", "dip", "chicken"],
  ));
