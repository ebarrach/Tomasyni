import type { Ticket } from "../../backend/src/order";

const api = import.meta.env.VITE_API_URL;
const tokenKey = "tomasyni.demo.token";
let writes = Promise.resolve();

function headers() {
  let token = localStorage.getItem(tokenKey);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) {
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
    localStorage.setItem(tokenKey, token);
  }
  return {
    Authorization: "Bearer " + token,
    "Content-Type": "application/json",
  };
}

export function persist(ticket: Ticket) {
  if (!api) return;
  writes = writes
    .catch(() => {})
    .then(async () => {
      const response = await fetch(api + "/api/demo/ticket", {
        method: "PUT",
        headers: headers(),
        body: JSON.stringify(ticket),
        signal: AbortSignal.timeout(90_000),
      });
      if (!response.ok) throw new Error("Sauvegarde distante indisponible");
    });
  void writes.catch(() => console.warn("Ticket de démo conservé localement"));
}

export async function recover(): Promise<Ticket | null> {
  if (!api || !localStorage.getItem(tokenKey)) return null;
  try {
    const response = await fetch(api + "/api/demo/ticket", {
      headers: headers(),
      signal: AbortSignal.timeout(90_000),
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}
