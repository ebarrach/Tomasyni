import { z } from "zod";
import recipes from "./data/pizzas.json" with { type: "json" };
import ingredients from "./data/ingredients.json" with { type: "json" };
import counter from "./data/friterie.json" with { type: "json" };
export const snacks = counter.map((x) => x.id);
export const names: Record<string, string> = {
  ...ingredients,
  ...Object.fromEntries(counter.map((x) => [x.id, x.name])),
};
export const options: Record<string, [string, number]> = Object.fromEntries(
  Object.entries(names).map(([k, n]) => [k, [n, 0]]),
);
export const menu = [...recipes]
  .sort((a, b) => a.id - b.id)
  .map(({ name, priceCents, ingredients }) => ({
    name,
    base: priceCents,
    items: ingredients,
    pizza: true,
  }));
menu.splice(4, 0, { name: "À composer", base: 0, items: [], pizza: false });
export const ids = menu.flatMap((m, i) => (m.pizza ? [i] : []));
export const line = (id: number) => ({ id, items: menu[id].items, q: 1 });
export type Line = ReturnType<typeof line>;
export const price = (l: Line) => menu[l.id].base;
export const sum = (c: Line[]) => c.reduce((s, l) => s + price(l) * l.q, 0);
export const euros = (n: number) =>
  n
    ? (n / 100).toLocaleString("fr-BE", { style: "currency", currency: "EUR" })
    : "Prix à confirmer";
export const subtotal = (c: Line[]) =>
  !sum(c)
    ? "Friterie"
    : c.some((l) => l.id === 4)
      ? "Friterie hors total · pizzas uniquement"
      : "Total";
export function toggle(l: Line, k: string) {
  const items = l.items.includes(k)
    ? l.items.filter((x) => x !== k)
    : [
        ...l.items.filter(
          (x) =>
            !(
              ["beef", "chicken"].includes(k) && ["beef", "chicken"].includes(x)
            ),
        ),
        k,
      ];
  return { ...l, items };
}
export function restore(raw: string | null): Line[] {
  try {
    return z
      .array(
        z.object({
          id: z
            .number()
            .int()
            .min(0)
            .max(menu.length - 1),
          items: z.array(z.string().refine((x) => Object.hasOwn(options, x))),
          q: z.number().int().min(1).max(99),
        }),
      )
      .parse(JSON.parse(raw || "[]"));
  } catch {
    return [];
  }
}
