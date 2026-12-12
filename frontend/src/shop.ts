import { useSyncExternalStore } from "react";
import { names, options, snacks } from "../../shared/catalog.ts";
export type Role = "mani" | "tom";
export type Status = "visible" | "paused" | "hidden" | "archive";
export type Folder = { id: string; name: string; items: string[] };
export type Library = {
  retired?: Record<string, string>;
  folders: Folder[];
  photos: Record<string, { name: string; src: string }>;
  states: Record<number, Status>;
};
const key = "tomasyni.library.1",
  login = "tomasyni.profile";
function load(): Library {
  let stored: Library | undefined;
  try {
    const raw = localStorage.getItem(key);
    const parsed: Library | null = raw ? JSON.parse(raw) : null;
    if (
      parsed &&
      Array.isArray(parsed.folders) &&
      parsed.folders.length &&
      parsed.folders.every(
        (folder) =>
          typeof folder?.id === "string" &&
          typeof folder.name === "string" &&
          Array.isArray(folder.items) &&
          folder.items.every((item) => typeof item === "string"),
      ) &&
      parsed.folders.some((folder) => folder.items.length) &&
      parsed.photos &&
      parsed.states
    ) {
      stored = parsed;
    }
  } catch {
    // Une bibliothèque locale illisible ne bloque pas la carte publique.
  }
  const data: Library = stored ?? {
    folders: ["Comptoir", "Snacks", "Brochettes", "Panés", "Spécialités"].map(
      (name, i) => ({
        name,
        id: String(i),
        items: snacks.slice(i * 6, i * 6 + 6),
      }),
    ),
    photos: {},
    states: {},
  };
  for (const [id, title] of Object.entries(data.retired ?? {})) {
    if (typeof title !== "string" || snacks.includes(id)) continue;
    names[id] = title;
    options[id] = [title, 0];
  }
  for (const [id, item] of Object.entries(data.photos)) {
    names[id] = item.name;
    options[id] = [item.name, 0];
  }
  return data;
}
let library = load();
export const catalogSnapshot = () => library;
const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((f) => f());
}
function subscribe(f: () => void) {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
}
export function useLibrary() {
  return useSyncExternalStore(subscribe, () => library);
}
export function photo(k: string) {
  return library.photos[k]?.src;
}
export function isRetired(k: string) {
  return Object.hasOwn(library.retired ?? {}, k) && !snacks.includes(k);
}
export function profile() {
  const role = sessionStorage.getItem(login) ?? localStorage.getItem(login);
  return role === "mani" || role === "tom" ? role : null;
}
export function useProfile() {
  return useSyncExternalStore(subscribe, profile);
}
export function signIn(role: Role | null, remember = false) {
  sessionStorage.removeItem(login);
  localStorage.removeItem(login);
  if (role) (remember ? localStorage : sessionStorage).setItem(login, role);
  notify();
}
window.addEventListener("storage", (e) => {
  if (e.key === key || !e.key) library = load();
  if (e.key === key || e.key === login || !e.key) notify();
});
export function save(prev: Library, change: Partial<Library>) {
  if (prev !== library) throw Error("La carte a changé. Réessaie.");
  const role = profile();
  if (
    !role ||
    Object.keys(change).some((k) =>
      role === "mani" ? k !== "states" : k === "states",
    )
  )
    throw Error("Accès refusé.");
  try {
    localStorage.setItem(key, JSON.stringify({ ...library, ...change }));
  } catch {
    throw Error(
      "Espace du navigateur insuffisant. La modification n’a pas été enregistrée.",
    );
  }
  library = load();
  notify();
}
export async function thumbnail(file: File) {
  if (
    !["image/jpeg", "image/webp", "image/png"].includes(file.type) ||
    file.size > 10000000
  )
    throw Error("Choisis un JPEG, PNG ou WebP de moins de 10 Mo.");
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas"),
    s = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * s));
  canvas.height = Math.max(1, Math.round(bitmap.height * s));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/webp", 0.84);
}

export function isDefaultFolder(id: string) {
  return /^[0-4]$/.test(id);
}
export function removal(
  data: Library,
  folderId: string,
  action: "folder" | "clear" | "product",
  item?: string,
) {
  const folder = data.folders.find((f) => f.id === folderId);
  if (!folder) throw Error("Catégorie introuvable.");
  if (
    (isDefaultFolder(folderId) && action !== "product") ||
    (action === "folder" && folder.items.some((k) => snacks.includes(k)))
  )
    throw Error("Catégorie protégée.");

  const removed = folder.items.filter(
    (k) =>
      !snacks.includes(k) &&
      Object.hasOwn(data.photos, k) &&
      (action !== "product" || item === k),
  );
  if (action === "product" && !removed.length)
    throw Error("Ce produit ne peut pas être supprimé.");

  const folders = data.folders
    .filter((f) => action !== "folder" || f.id !== folderId)
    .map((f) =>
      f.id === folderId
        ? { ...f, items: f.items.filter((k) => !removed.includes(k)) }
        : f,
    );
  const photos = { ...data.photos };
  const retired = { ...data.retired };
  for (const k of removed) {
    if (folders.some((f) => f.items.includes(k))) continue;
    retired[k] = photos[k].name;
    delete photos[k];
  }
  return { folders, photos, retired };
}
