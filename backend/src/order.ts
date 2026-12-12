import { type Line, line, toggle, menu } from "../../shared/catalog.ts";
export const example = () => [
  line(1),
  { ...line(4), items: ["fries", "s7", "mayo", "cola"] },
];
export const kitchens = ["Mani", "Tom"];
export type Ticket = {
  id: number;
  lines: Line[];
  parts: { who: number; status: number; minutes: number; due: number }[];
};
export function create(lines: Line[], id = Date.now()): Ticket {
  return {
    id,
    lines,
    parts: [0, 1]
      .filter((w) => lines.some((l) => Number(!menu[l.id].pizza) === w))
      .map((who) => ({ who, status: 0, minutes: who ? 10 : 15, due: 0 })),
  };
}
export function advance(
  t: Ticket,
  w: number,
  minutes: number,
  now = Date.now(),
): Ticket {
  return {
    ...t,
    parts: t.parts.map((p) =>
      p.who !== w || p.status === 2
        ? p
        : p.status === 1
          ? { ...p, status: 2 }
          : { ...p, status: 1, minutes, due: now + 60000 * minutes },
    ),
  };
}
export function progress(t: Ticket, now = Date.now()) {
  const pending = t.parts.filter((p) => p.status !== 2);
  return {
    ready: !pending.length,
    started: t.parts.some((p) => p.status > 0),
    due: Math.max(0, ...pending.map((p) => p.due || t.id + p.minutes * 60000)),
    late: pending.some((p) => now >= (p.due || t.id + p.minutes * 60000)),
  };
}
export const digits = ["4242424242424242", "1234", "123"];
export function testInput(i: number, raw: string) {
  const s = raw.replace(/\D/g, "");
  return digits[i].startsWith(s) ? s : null;
}
