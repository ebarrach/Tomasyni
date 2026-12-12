import test from "node:test";
import assert from "node:assert/strict";
import { restore, names, snacks } from "../shared/catalog.ts";
function storage() {
  const map = new Map();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, v),
    removeItem: (k) => map.delete(k),
  };
}
for (const k of ["localStorage", "sessionStorage"])
  Object.defineProperty(globalThis, k, {
    value: storage(),
    configurable: true,
  });
globalThis.window = new EventTarget();
const {
  signIn,
  profile,
  save,
  catalogSnapshot: catalog,
  photo,
  thumbnail,
} = await import("../frontend/src/shop.ts");
test("Accès démo et préférence locale", () => {
  assert.equal(profile(), null);
  assert.throws(() => save(catalog(), { states: {} }));
  signIn("mani");
  assert.equal(profile(), "mani");
  assert.equal(localStorage.getItem("tomasyni.profile"), null);
  assert.throws(() => save(catalog(), { folders: [] }));
  save(catalog(), { states: { 0: "archive" } });
  signIn(null);
  assert.equal(profile(), null);
});
test("Tom conserve les catégories et les photos du plateau après reconnexion", async () => {
  signIn("tom", true);
  assert.equal(localStorage.getItem("tomasyni.profile"), "tom");
  assert.throws(() => save(catalog(), { states: {} }));
  assert.deepEqual(
    catalog().folders.flatMap((f) => f.items),
    snacks,
  );
  const id = "u" + crypto.randomUUID();
  const src = "data:image/webp;base64,AAAA";
  save(catalog(), {
    folders: [
      ...catalog().folders,
      { id: "viande", name: "Viandes", items: [id] },
    ],
    photos: { [id]: { name: "Test", src } },
  });
  signIn(null);
  const reloaded = await import("../frontend/src/shop.ts?reload");
  assert.equal(reloaded.photo(id), src);
  assert.equal(names[id], "Test");
  assert.equal(reloaded.catalogSnapshot().states[0], "archive");
  assert.equal(reloaded.catalogSnapshot().folders.at(-1).name, "Viandes");
  const line = { id: 4, q: 1, items: [id] };
  assert.deepEqual(restore(JSON.stringify([line])), [line]);
  await assert.rejects(thumbnail({ type: "image/svg+xml", size: 5 }));
  await assert.rejects(thumbnail({ type: "image/jpeg", size: 10000001 }));
});

test("Une bibliothèque illisible laisse la carte publique accessible", async () => {
  localStorage.setItem("tomasyni.library.1", "{");
  try {
    const reloaded = await import("../frontend/src/shop.ts?invalidLibrary");
    assert.deepEqual(
      reloaded.catalogSnapshot().folders.flatMap((f) => f.items),
      snacks,
    );
  } finally {
    localStorage.removeItem("tomasyni.library.1");
  }
});
