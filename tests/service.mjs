import { test } from "node:test";
import assert from "node:assert/strict";
import { create, progress, advance, example, testInput } from "../backend/src/order.ts";
import { line } from "../shared/catalog.ts";
test("deux validations obligatoires", () => {
  let t = create(example(), 1000);
  assert.equal(progress(t).ready, false);
  t = advance(t, 0, 20, 1000);
  t = advance(t, 1, 10, 1000);
  assert.equal(progress(t).due, 1201000);
  t = advance(t, 0, 20);
  assert.equal(progress(t).ready, false);
  assert.equal(progress(t).due, 601000);
  t = advance(t, 1, 10);
  assert.equal(progress(t).ready, true);
  assert.deepEqual(advance(t, 1, 10), t);
});
test("un seul poste suffit si la commande est simple", () => {
  for (let i = 0; i < 2; i++) {
    let t = create([line(i * 4)]);
    assert.equal(t.parts.length, 1);
    assert.equal(progress(advance(advance(t, i, 10), i, 10)).ready, true);
  }
});
test("le temps écoulé ne valide rien", () =>
  assert.equal(progress(create(example(), 1), 99999999).ready, false));
test("seuls les chiffres de test sont autorisés", () => {
  assert.equal(testInput(0, "4242 4242 4242 4242"), "4242424242424242");
  assert.equal(testInput(0, "4243"), null);
  assert.equal(testInput(1, "12/34"), "1234");
  assert.equal(testInput(2, "999"), null);
});
import { tour, end } from "../frontend/src/tour.ts";
import { digits } from "../backend/src/order.ts";
test("La démo va du panier au retrait sans modifier le panier local", () => {
  assert.equal(tour(27, 0).view, "panier");
  assert.deepEqual(tour(31, 0).fields, ["", "", ""]);
  assert.deepEqual(tour(37, 0).fields, digits);
  assert.equal(tour(41, 0).focus, "pay");
  assert.equal(tour(42, 0).view, "suivi");
  assert.equal(tour(48, 0).who, 0);
  assert.equal(tour(52, 0).who, 1);
  assert.deepEqual(
    tour(54, 0).ticket.parts.map((p) => p.status),
    [1, 1],
  );
  assert.deepEqual(
    tour(60, 0).ticket.parts.map((p) => p.status),
    [1, 2],
  );
  assert.equal(progress(tour(end, 0).ticket).ready, true);
  assert.equal(tour(end, 0).view, "suivi");
});
