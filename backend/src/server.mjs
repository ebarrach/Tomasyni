import { createHash } from "node:crypto";
import { createServer } from "node:http";
import pg from "pg";
import { z } from "zod";
import { menu, snacks } from "../../shared/catalog.ts";
import { create } from "./order.ts";
import { setup } from "../../database/setup.mjs";

if (!process.env.DATABASE_URL || !process.env.FRONTEND_ORIGIN) {
  throw new Error("DATABASE_URL et FRONTEND_ORIGIN sont requises");
}
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 4,
  connectionTimeoutMillis: 10000,
  statement_timeout: 10000,
});
pool.on("error", () => console.error("Connexion inactive interrompue"));
await setup(pool);

const ticketSchema = z
  .object({
    id: z.number().int().positive().max(9_000_000_000_000),
    lines: z
      .array(
        z.object({
          id: z
            .number()
            .int()
            .min(0)
            .max(menu.length - 1),
          q: z.number().int().min(1).max(99),
          items: z.array(z.string().max(40)).max(35),
        }),
      )
      .min(1)
      .max(50),
    parts: z
      .array(
        z.object({
          who: z.number().int().min(0).max(1),
          status: z.number().int().min(0).max(2),
          minutes: z.number().int().min(1).max(120),
          due: z.number().int().min(0).max(9_000_000_000_000),
        }),
      )
      .min(1)
      .max(2),
  })
  .refine((ticket) => {
    const expected = create(ticket.lines, ticket.id);
    return (
      ticket.parts.map((part) => part.who).join() ===
        expected.parts.map((part) => part.who).join() &&
      ticket.lines.every(({ id, items }) => {
        const allowed = id === 4 ? snacks : [...menu[id].items];
        if (allowed.includes("beef")) allowed.push("chicken");
        return items.every((item) => allowed.includes(item));
      })
    );
  });

async function readTicket(key) {
  const { rows } = await pool.query(
    `SELECT o.ticket_id, o.stations, json_agg(json_build_object(
      'id', l.product_id::int, 'q', l.quantity, 'items', l.selection
    ) ORDER BY l.position) AS lines
    FROM demo_orders o JOIN demo_order_lines l USING (session_hash)
    WHERE o.session_hash=$1 GROUP BY o.session_hash`,
    [key],
  );
  const row = rows[0];
  return row
    ? { id: Number(row.ticket_id), parts: row.stations, lines: row.lines }
    : null;
}

async function saveTicket(key, ticket) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    await db.query(
      "DELETE FROM demo_orders WHERE updated_at < now() - interval '7 days'",
    );
    const { rowCount } = await db.query(
      `INSERT INTO demo_orders (session_hash,ticket_id,stations)
      VALUES ($1,$2,$3) ON CONFLICT (session_hash) DO UPDATE SET
      ticket_id=excluded.ticket_id, stations=excluded.stations, updated_at=now()
      WHERE demo_orders.ticket_id <= excluded.ticket_id`,
      [key, ticket.id, JSON.stringify(ticket.parts)],
    );
    if (!rowCount) {
      await db.query("ROLLBACK");
      return false;
    }
    await db.query("DELETE FROM demo_order_lines WHERE session_hash=$1", [key]);
    for (const [i, line] of ticket.lines.entries()) {
      await db.query(
        "INSERT INTO demo_order_lines VALUES ($1,$2,$3,$4,$5,$6)",
        [
          key,
          i,
          String(line.id),
          line.q,
          line.items,
          line.id === 4 ? null : menu[line.id].base,
        ],
      );
    }
    await db.query("COMMIT");
    return true;
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  } finally {
    db.release();
  }
}

async function readJson(request) {
  let size = 0;
  let input = "";
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 32000) return null;
    input += chunk;
  }
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(JSON.stringify(body));
  };
  if (req.headers.origin && req.headers.origin !== process.env.FRONTEND_ORIGIN)
    return send(403, { error: "origin" });
  if (req.headers.origin)
    res.setHeader("Access-Control-Allow-Origin", process.env.FRONTEND_ORIGIN);
  res.setHeader("Vary", "Origin");
  try {
    if (req.url === "/healthz" && req.method === "GET") {
      await pool.query("SELECT 1 FROM schema_versions WHERE version=1");
      return send(200, { ok: true });
    }
    if (req.url !== "/api/demo/ticket")
      return send(404, { error: "not_found" });
    if (req.method === "OPTIONS") {
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Authorization, Content-Type",
      );
      res.setHeader("Access-Control-Allow-Methods", "GET, PUT");
      res.writeHead(204).end();
      return;
    }
    const token = /^Bearer ([a-f0-9]{64})$/.exec(
      req.headers.authorization ?? "",
    )?.[1];
    if (!token) return send(401, { error: "session_required" });
    const key = createHash("sha256").update(token).digest("hex");
    if (req.method === "GET") return send(200, await readTicket(key));
    if (req.method !== "PUT") return send(405, { error: "method" });
    const result = ticketSchema.safeParse(await readJson(req));
    if (!result.success) return send(400, { error: "invalid_ticket" });
    const stored = await saveTicket(key, result.data);
    return send(stored ? 200 : 409, { ok: stored });
  } catch {
    return send(503, { error: "unavailable" });
  }
}).listen(Number(process.env.PORT ?? 3000), "0.0.0.0");
