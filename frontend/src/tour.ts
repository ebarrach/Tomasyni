import { advance, create, digits, example } from "../../backend/src/order.ts";
export const end = 69;
export function tour(s: number, start: number) {
  const view =
    s < 31
      ? "panier"
      : s < 42
        ? "paiement"
        : s < 46
          ? "suivi"
          : s < 54
            ? "restaurant"
            : s < 58
              ? "suivi"
              : s < 64
                ? "restaurant"
                : "suivi";
  const who = (s >= 50 && s < 54) || (s >= 58 && s < 61) ? 1 : 0;
  let ticket = create(example(), start);
  for (const [at, w] of [
    [48, 0],
    [52, 1],
    [59, 1],
    [62, 0],
  ])
    if (s >= at)
      ticket = advance(ticket, w, w ? 10 : 15, start + (at - 42) * 1000);
  const fields = digits.map((v, i) =>
    v.slice(0, Math.max(0, Math.floor((s - [32, 35, 36][i]) * [6, 4, 3][i]))),
  );
  const focus =
    s < 29
      ? ""
      : s < 31
        ? "validate"
        : s < 32
          ? "plastic"
          : s < 37
            ? "fields"
            : s < 39
              ? "remember"
              : s < 42
                ? "pay"
                : view === "restaurant"
                  ? ticket.parts[who].status === 2
                    ? "stations"
                    : "accept"
                  : s >= 67
                    ? "location"
                    : "notice";
  const label =
    s < 31
      ? "Panier"
      : s < 37
        ? "Carte test"
        : s < 39
          ? "Sans sauvegarde"
          : s < 42
            ? "Paiement"
            : view === "restaurant"
              ? who
                ? "Tom"
                : "Mani"
              : s < 46
                ? "Commande"
                : s < 64
                  ? "Préparation"
                  : "Retrait";
  return { view, who, ticket, fields, focus, label };
}
