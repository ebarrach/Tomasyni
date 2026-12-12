import { Access, Tools } from "./Manager";
import { useProfile } from "./shop";
import { SeasonPicker } from "./Season";
import { tour } from "./tour";
import { useEffect, useState, useRef } from "react";
import {
  Mic,
  Volume2,
  X,
  Send,
  Phone,
  MapPin,
  ArrowUpRight,
  ShoppingBag,
  ChefHat,
  Check,
  LockKeyhole,
  Clock,
  Store,
  ArrowLeft,
} from "lucide-react";
import {
  subtotal,
  euros,
  price,
  sum,
  options,
  menu,
  type Line,
} from "../../shared/catalog";
import {
  type Ticket,
  create,
  example,
  advance,
  progress,
  kitchens,
  digits,
  testInput,
} from "../../backend/src/order";
import "./service.css";
const url = "https://maps.app.goo.gl/MuRpCtMdiBxguPL1A";
const phone = "071 11 61 16";
export function Brand({
  pizza,
  face = false,
}: {
  pizza: boolean;
  face?: boolean;
}) {
  return (
    <span className={(pizza ? "mani" : "tom") + (face ? " face" : " brand")}>
      <img
        alt={pizza ? "Tomasyni" : "Frit’ St-Roch"}
        src={
          !face
            ? "/images/identite/logo.webp"
            : pizza
              ? "/images/identite/mani.webp"
              : "/images/identite/tom.webp"
        }
      />
    </span>
  );
}
export function Bands({ l }: { l: Line }) {
  const pizza = menu[l.id].pizza;
  const possible = [
    ...(pizza ? ["blé"] : []),
    ...(l.items.includes("cheese") || l.items.includes("buffalo")
      ? ["lait"]
      : []),
    ...(l.items.includes("egg") || l.items.includes("hard") ? ["œuf"] : []),
    ...(l.items.includes("shrimp") ? ["crustacés"] : []),
    ...(l.items.includes("nut") || l.items.includes("pistachio")
      ? ["fruits à coque"]
      : []),
  ];
  return (
    <div className="bands">
      <div>
        {l.items.map((k) => (
          <span key={k}>{options[k]?.[0] ?? "Produit local"}</span>
        ))}
      </div>
      <details>
        <summary>
          Allergènes à vérifier{" "}
          {possible.length ? "· " + possible.join(", ") : ""}
        </summary>
        Visuel indicatif. La liste est incomplète et les traces possibles
        restent à vérifier. En cas d’allergie, appelez le{" "}
        <a href="tel:+3271116116">{phone}</a> avant de commander.
      </details>
    </div>
  );
}
type Recognition = {
  lang: string;
  start: () => void;
  abort: () => void;
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onerror: () => void;
  onend: () => void;
};
export function Assistant({
  pizza,
  status = "",
}: {
  pizza: boolean;
  status?: string;
}) {
  const [open, O] = useState(false),
    [q, Q] = useState(""),
    [msg, M] = useState(""),
    [listen, L] = useState(false),
    [voice, V] = useState(false);
  const mic = useRef<Recognition | null>(null);
  const name = pizza ? "Mani" : "Tom";
  const intro = "Vous avez une question ? Appelez-nous au " + phone + ".";
  function speak(s: string) {
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
      let u = new SpeechSynthesisUtterance(s);
      u.lang = "fr-BE";
      speechSynthesis.speak(u);
    }
  }
  function ask(s: string) {
    const a = /allerg|gluten|lait|œuf/i.test(s)
      ? "Pour vérifier un allergène ou une trace, appelez la cuisine au " +
        phone +
        "."
      : /adresse|où|retrait|venir/i.test(s)
        ? "Retrait place Saint-Roch 45, à Châtelet."
        : /commande|prêt|temps|suivi/i.test(s)
          ? status ||
            "Après le paiement de démonstration, ouvrez le suivi de commande."
          : intro;
    M(a);
    Q("");
    if (voice) speak(a);
  }
  function record() {
    if (listen) {
      mic.current?.abort();
      return;
    }
    const R =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!R) {
      M("Le micro est indisponible ici. Écrivez votre question.");
      return;
    }
    const r: Recognition = new R();
    mic.current = r;
    r.lang = "fr-BE";
    r.onresult = (e) => ask(e.results[0][0].transcript);
    r.onerror = () => M("Micro indisponible. Vous pouvez écrire ici.");
    r.onend = () => L(false);
    L(true);
    try {
      r.start();
    } catch {
      L(false);
    }
  }
  useEffect(
    () => () => {
      mic.current?.abort();
      window.speechSynthesis?.cancel();
    },
    [],
  );
  return (
    <div className="helper" onKeyDown={(e) => e.stopPropagation()}>
      {open && (
        <div className="talk">
          <div className="between">
            <div className="portrait">
              <Brand pizza={pizza} face />
            </div>
            <b>
              {name} · {pizza ? "Pizzeria" : "Friterie"}
            </b>
            <button
              aria-label="Lire la réponse"
              onClick={() => {
                V(!voice);
                if (!voice) speak(msg || intro);
                else window.speechSynthesis?.cancel();
              }}
              aria-pressed={voice}
            >
              <Volume2 />
            </button>
          </div>
          <p>{intro}</p>
          <a href="tel:+3271116116">
            <Phone />
            {phone}
          </a>
          <div className="shortcuts">
            {["Adresse", "Allergènes", "Suivi"].map((s) => (
              <button key={s} onClick={() => ask(s)}>
                {s}
              </button>
            ))}
          </div>
          <div aria-live="polite">{listen ? "Je vous écoute…" : msg}</div>
          {msg.includes("place Saint") && (
            <a href={url} target="_blank" rel="noreferrer">
              Google Maps ↗
            </a>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(q);
            }}
          >
            <button type="button" aria-label="Microphone" onClick={record}>
              <Mic />
            </button>
            <input
              value={q}
              placeholder="Votre question"
              onChange={(e) => Q(e.target.value)}
            />
            <button aria-label="Envoyer">
              <Send />
            </button>
          </form>
        </div>
      )}
      <button
        className="bubble"
        aria-label={open ? "Fermer le chat" : "Parler à " + name}
        onClick={() => {
          O(!open);
          if (open) {
            mic.current?.abort();
            window.speechSynthesis?.cancel();
          }
        }}
      >
        {open ? <X /> : <Brand pizza={pizza} face />}
        <b>{name}</b>
      </button>
    </div>
  );
}
export const key = "tomasyni.demo.v4";
export const read = (): Ticket | null => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
};
const time = (n: number) =>
  new Date(n).toLocaleTimeString("fr-BE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Brussels",
  });
const labels = ["À accepter", "En préparation", "Prêt"];
function Lines({ lines }: { lines: Line[] }) {
  return (
    <>
      {lines.map((l, i) => (
        <div className="line" key={i}>
          <div className="between">
            <b>
              {l.q} × {menu[l.id].pizza ? menu[l.id].name : "Plateau friterie"}
            </b>
            <b>{euros(price(l) * l.q)}</b>
          </div>
          <Bands l={l} />
        </div>
      ))}
    </>
  );
}
function Card({
  total,
  pay,
  guided,
}: {
  total: number;
  pay: () => void;
  guided?: number;
}) {
  const [stored, S] = useState(localStorage.getItem("test-card") === "yes"),
    [manualFields, F] = useState(stored ? digits : ["", "", ""]),
    [loading, B] = useState(false),
    [error, E] = useState(false);
  const fields = guided === undefined ? manualFields : tour(guided, 0).fields,
    saved = guided === undefined && stored,
    busy = guided === undefined ? loading : guided >= 40;
  const complete = fields.every((v, i) => v === digits[i]);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  function submit() {
    if (!complete || busy) return;
    B(true);
    timer.current = window.setTimeout(() => {
      if (saved) localStorage.setItem("test-card", "yes");
      else localStorage.removeItem("test-card");
      pay();
    }, 1450);
  }
  return (
    <div className="payment">
      <div className="plastic">
        <div className="between">
          <b>Tomasyni</b>CARTE TEST
        </div>
        <div className="chip" />
        <code>{fields[0].padEnd(16, "•").match(/.{4}/g)?.join(" ")}</code>
        <div className="between">
          CLIENTE DÉMO{" "}
          <span>
            {fields[1].slice(0, 2) || "MM"} / {fields[1].slice(2) || "AA"}
          </span>
        </div>
      </div>
      <p>
        Simulation uniquement. Utilisez les chiffres affichés. Ne saisissez
        aucune donnée réelle.
      </p>
      <button
        className="fill"
        disabled={busy}
        onClick={() => {
          F(digits);
          E(false);
        }}
      >
        Remplir avec la carte de test
      </button>
      <div className="fields">
        {["Numéro de test", "Expiration", "Code test"].map((s, i) => (
          <label key={s}>
            {s}
            <input
              disabled={busy}
              inputMode="numeric"
              autoComplete="off"
              placeholder={["4242 4242 4242 4242", "12/34", "123"][i]}
              value={
                i === 0
                  ? fields[i].match(/.{1,4}/g)?.join(" ") || ""
                  : i === 1
                    ? fields[i].replace(/^(..)(.+)/, "$1/$2")
                    : fields[i]
              }
              onChange={(e) => {
                const v = testInput(i, e.target.value);
                E(v === null);
                if (v !== null) F(fields.map((x, j) => (i === j ? v : x)));
              }}
            />
          </label>
        ))}
      </div>
      {error && (
        <p role="alert">Seule la carte de test affichée est acceptée.</p>
      )}
      <label className="remember">
        <input
          type="checkbox"
          checked={saved}
          disabled={busy}
          onChange={(e) => {
            S(e.target.checked);
            if (!e.target.checked) localStorage.removeItem("test-card");
          }}
        />
        Garder cette carte fictive sur cet appareil
      </label>
      <button
        className="wide red pay"
        disabled={!complete || busy}
        onClick={submit}
      >
        <LockKeyhole />
        {busy
          ? "Paiement simulé en cours…"
          : total
            ? "Payer " + euros(total) + " · Simulation"
            : "Simuler le paiement"}
      </button>
    </div>
  );
}
function Location() {
  return (
    <div className="location">
      <a href={url} target="_blank" rel="noreferrer">
        <iframe
          title="Plan du restaurant"
          loading="lazy"
          tabIndex={-1}
          src="https://maps.google.com/maps?q=50.4009826,4.5292512&z=16&output=embed"
        />
        <div>
          <MapPin />
          Place Saint-Roch 45, 6200 Châtelet <ArrowUpRight />
        </div>
        <small>Ouvrir dans Google Maps</small>
      </a>
    </div>
  );
}
export function Service({
  view,
  lines,
  go,
  order,
  update,
  guided,
}: {
  guided?: number;
  view: string;
  lines: Line[];
  go: (s: string) => void;
  order: Ticket | null;
  update: (t: Ticket) => void;
}) {
  const [station, W] = useState(order?.parts[0]?.who || 0),
    [tick, N] = useState(Date.now()),
    [minutes, D] = useState([15, 10]);
  useEffect(() => {
    const t = setInterval(() => N(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);
  const role = useProfile();
  const who =
    guided !== undefined
      ? tour(guided, 0).who
      : view === "restaurant" && role
        ? role === "tom"
          ? 1
          : 0
        : station;
  const shop = view === "restaurant",
    checkout = view === "panier" || view === "paiement";
  const now = Math.max(tick, Date.now());
  const p = order && progress(order, now);
  const title = !p
    ? "Aucune commande"
    : p.ready
      ? "Votre commande est prête !"
      : p.started
        ? "En préparation"
        : "Commande envoyée";
  const eta = p?.ready
    ? "Vous pouvez venir la chercher."
    : p && p.due > now
      ? "Retrait estimé à " +
        time(p.due) +
        " · environ " +
        Math.ceil((p.due - now) / 60000) +
        " min"
      : "Délai à confirmer. Attendez le message de retrait.";
  const part = order?.parts.find((x) => x.who === who);
  if (shop && guided === undefined && !role) return null;
  return (
    <div className="service">
      <div className="top">
        <button onClick={() => go("")}>
          <ArrowLeft /> Carte
        </button>
        <b>Démo · {shop ? "Restaurant" : "Client"}</b>
        <SeasonPicker />
        {!checkout && !shop && guided === undefined && <Access go={go} />}
        {!checkout && (
          <button
            onClick={() => go(shop ? (order ? "suivi" : "") : "restaurant")}
          >
            {shop ? <ShoppingBag /> : <Store />}
            {shop ? "Client" : "Restaurant"}
          </button>
        )}
      </div>
      <div className="work">
        {shop && role && guided === undefined && <Tools go={go} role={role} />}
        <label>
          {checkout
            ? "À emporter"
            : order
              ? "Commande nº " + String(order.id).slice(-4)
              : "Service"}
        </label>
        <h2>
          {checkout
            ? view === "panier"
              ? "Mon panier"
              : "Paiement"
            : shop
              ? "En cuisine"
              : title}
        </h2>
        {checkout ? (
          <div className="columns">
            <div className="box">
              <h3>Retrait à Châtelet</h3>
              <Lines lines={lines} />
              <h3 className="between">
                {subtotal(lines)} <span>{euros(sum(lines))}</span>
              </h3>
              {view === "paiement" && (
                <button onClick={() => go("panier")}>Retour au panier</button>
              )}
            </div>
            <div className="box">
              {view === "panier" ? (
                <>
                  <h3>Une commande à emporter</h3>
                  <p>
                    Mani prépare les pizzas. Tom s’occupe de la friterie. Vous
                    pourrez tout retirer en une fois.
                  </p>
                  <p>
                    Ce parcours est fictif. Aucun débit ni envoi au restaurant.
                  </p>
                  <button
                    className="red wide validate"
                    onClick={() => go("paiement")}
                  >
                    Valider mon panier
                  </button>
                </>
              ) : (
                <Card
                  guided={guided}
                  total={sum(lines)}
                  pay={() => {
                    update(create(lines));
                    go("suivi");
                  }}
                />
              )}
            </div>
          </div>
        ) : !order ? (
          <div className="box">
            <h3>Aucune commande en attente</h3>
            <p>
              Pour suivre tout le parcours, ajoute un plat au panier côté client
              et choisis le paiement démo.
            </p>
            {shop && (
              <button
                className="red wide"
                onClick={() => update(create(example()))}
              >
                Créer un ticket d’essai pour Mani et Tom
              </button>
            )}
            <button className="wide" onClick={() => go("")}>
              Retour à la carte
            </button>
          </div>
        ) : shop ? (
          <>
            <div className="stations">
              {kitchens.map((k, i) =>
                guided === undefined && i !== who ? null : (
                  <button key={k} aria-pressed={who === i} onClick={() => W(i)}>
                    <Brand pizza={!i} />
                    <div>
                      {k} · {i ? "Friterie" : "Pizzeria"}
                      <small>
                        {labels[
                          order.parts.find((x) => x.who === i)?.status ?? -1
                        ] || "Aucun plat"}
                      </small>
                    </div>
                  </button>
                ),
              )}
            </div>
            <div className="columns">
              <div className="box">
                <h3>Ticket de {kitchens[who]}</h3>
                {part ? (
                  <>
                    <Lines
                      lines={order.lines.filter(
                        (l) => menu[l.id].pizza === !who,
                      )}
                    />
                    {part.status === 0 && (
                      <label className="remember">
                        <Clock />
                        Préparation
                        <select
                          value={minutes[who]}
                          onChange={(e) =>
                            D(
                              minutes.map((n, i) =>
                                i === who ? Number(e.target.value) : n,
                              ),
                            )
                          }
                        >
                          {[5, 10, 15, 20, 25, 30, 45].map((n) => (
                            <option key={n} value={n}>
                              {n} min
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {part.status < 2 ? (
                      <button
                        className="red wide accept"
                        onClick={() => {
                          const latest = read();
                          if (
                            latest?.id === order.id &&
                            latest.parts.find((x) => x.who === who)?.status ===
                              part.status
                          )
                            update(advance(latest, who, minutes[who]));
                        }}
                      >
                        {part.status
                          ? "Marquer comme prêt"
                          : "Accepter la commande"}
                      </button>
                    ) : (
                      <p>Préparation terminée.</p>
                    )}
                  </>
                ) : (
                  <p>Rien à préparer pour ce poste.</p>
                )}
              </div>
              <div className="box">
                <h3>Suivi côté client</h3>
                <p>{title}</p>
                <b>{eta}</b>
                {order.parts.map((x) => (
                  <div className="line between" key={x.who}>
                    {kitchens[x.who]} <b>{labels[x.status]}</b>
                  </div>
                ))}
                <button className="wide red" onClick={() => go("suivi")}>
                  Voir le suivi client
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="columns">
            <div className="box" aria-live="polite">
              <div className="notice">{eta}</div>
              {[
                "Paiement simulé accepté",
                "Commande transmise",
                "En préparation",
                "Prête à retirer",
              ].map((s, i) => (
                <div
                  className={
                    "milestone " +
                    (i < 2 || p?.ready || (i === 2 && p?.started)
                      ? "passed"
                      : "")
                  }
                  key={s}
                >
                  <i>{i === 2 ? <ChefHat /> : <Check />}</i>
                  {s}
                </div>
              ))}
              {order.parts.map((x) => (
                <div key={x.who} className="line between">
                  {kitchens[x.who]} · {x.who ? "Friterie" : "Pizzeria"}
                  <b>{x.status === 0 ? "Envoyée" : labels[x.status]}</b>
                </div>
              ))}
              {!p?.ready && (
                <button className="red wide" onClick={() => go("restaurant")}>
                  Passer côté restaurant
                </button>
              )}
            </div>
            <div className="box">
              <h3>Point de retrait</h3>
              <Location />
              <Lines lines={order.lines} />
              <h3>
                {subtotal(order.lines)} en démo · {euros(sum(order.lines))}
              </h3>
            </div>
          </div>
        )}
      </div>
      {!checkout && guided === undefined && (
        <Assistant key={who} pizza={!who} status={title + ". " + eta} />
      )}
    </div>
  );
}
