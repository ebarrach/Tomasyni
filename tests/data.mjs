import test from "node:test";
import assert from "node:assert/strict";
import pizzas from "../shared/data/pizzas.json" with { type: "json" };
import snacks from "../shared/data/friterie.json" with { type: "json" };
import { menu } from "../shared/catalog.ts";
test("Chaque clé JSON retrouve la recette affichée", () => {
  for (const p of pizzas) {
    assert.equal(menu[p.id].name, p.name);
    assert.deepEqual(menu[p.id].items, p.ingredients);
    assert.equal(menu[p.id].base, p.priceCents);
  }
  assert.equal(new Set(pizzas.map((p) => p.id)).size, pizzas.length);
  assert.equal(menu[4].pizza, false);
  assert.ok(snacks.every((s) => s.priceCents === null));
});
