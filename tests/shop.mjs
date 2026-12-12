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
  removal,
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

test("Suppression des ajouts et protection du catalogue initial", async () => {
  signIn("tom");
  const data = catalog();
  const base = data.folders[0];
  assert.throws(() => removal(data, base.id, "folder"));
  assert.throws(() => removal(data, base.id, "clear"));
  assert.throws(() => removal(data, base.id, "product", base.items[0]));
  const custom = { name: "Essai", id: "custom", items: ["a", "b"] };
  save(data, {
    folders: [...data.folders, custom],
    photos: {
      ...data.photos,
      a: { name: "A", src: "a" },
      b: { name: "B", src: "b" },
    },
  });
  save(catalog(), removal(catalog(), custom.id, "product", "a"));
  assert.deepEqual(catalog().folders.at(-1).items, ["b"]);
  assert.equal(photo("a"), undefined);
  save(catalog(), removal(catalog(), custom.id, "clear"));
  assert.deepEqual(catalog().folders.at(-1).items, []);
  save(catalog(), removal(catalog(), custom.id, "folder"));
  assert.deepEqual(catalog().folders, data.folders);
  signIn("mani");
  assert.throws(() => save(catalog(), { retired: {} }));
});

test("Une photo supprimée libère son image et garde le nom des tickets", async () => {
  const id = "u" + crypto.randomUUID();
  const data = catalog();
  const base = data.folders[0];
  const custom = { id: "shared", name: "Essai", items: [id] };
  signIn("tom");
  save(data, {
    folders: [
      ...data.folders.map((f) =>
        f === base ? { ...f, items: [...f.items, id] } : f,
      ),
      custom,
    ],
    photos: { ...data.photos, [id]: { name: "Photo locale", src: "image" } },
  });
  save(catalog(), removal(catalog(), custom.id, "folder"));
  assert.equal(photo(id), "image");
  save(catalog(), removal(catalog(), base.id, "product", id));
  const reloaded = await import("../frontend/src/shop.ts?deletedPhoto");
  assert.deepEqual(reloaded.catalogSnapshot().folders, data.folders);
  assert.equal(reloaded.photo(id), undefined);
  assert.equal(reloaded.isRetired(id), true);
  assert.equal(names[id], "Photo locale");
  const oldLine = { id: 4, q: 1, items: [base.items[0], id] };
  assert.deepEqual(restore(JSON.stringify([oldLine])), [oldLine]);
});
