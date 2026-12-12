import { Login, Access, Manager } from "./Manager";
import { useProfile, useLibrary } from "./shop";
import { SeasonPicker, Seasons } from "./Season";
import { persist, recover } from "./persistence";
import { tour, end } from "./tour";
import {
  Assistant,
  Brand,
  Bands,
  Service,
  read,
  key as orderKey,
} from "./Service";
import { example, type Ticket } from "../../backend/src/order";
import { Wheel } from "./Wheel";
import { createRoot } from "react-dom/client";
import { useState, useRef, useEffect } from "react";
import {
  BookOpen,
  Store,
  ShoppingBag,
  Play,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  SlidersHorizontal,
  Plus,
  Minus,
  X,
  Check,
  Trash2,
  Pause,
  RotateCw,
  ChevronRight,
  Pizza,
  Hamburger,
} from "lucide-react";
import "@fontsource/anton/latin.css";
import "@fontsource/lobster/latin.css";
import "@fontsource-variable/dm-sans";
import "./style.css";
import { Scene, img, Food, asset } from "./Scene";
import {
  euros,
  ids as allIds,
  names,
  subtotal,
  menu,
  options,
  price,
  sum,
  line,
  toggle,
  restore,
  type Line,
} from "../../shared/catalog";
import "./integration.css";
import "./portrait.css";
import "./season.css";
import "./manager.css";
const name = (l: Line) => menu[l.id].name;
const description = (l: Line) =>
  l.items
    .map((k) => (k === "beef" ? "Pitta (bœuf ou poulet)" : names[k]))
    .join(", ");

function Thumb({ id }: { id: number }) {
  return (
    <div className="thumb">
      <Scene mini l={line(id)} />
    </div>
  );
}
function App() {
  const [order, setOrder] = useState(read),
    [view, setView] = useState(location.hash.slice(1)),
    [batch, setBatch] = useState<Line[]>(() =>
      restore(sessionStorage.getItem("demoBasket4")),
    );
  function go(v: string) {
    location.hash = v;
    setView(v);
    window.scrollTo(0, 0);
  }
  function update(t: Ticket) {
    localStorage.setItem(orderKey, JSON.stringify(t));
    setOrder(t);
    // Les photos locales ne font pas partie du catalogue distant.
    if (
      !t.lines.some((l) =>
        l.items.some((k) => k.startsWith("u") && k.length === 37),
      )
    )
      persist(t);
  }
  function checkout() {
    const lines = cart.length ? cart : example();
    setBatch(lines);
    sessionStorage.setItem("demoBasket4", JSON.stringify(lines));
    stop();
    go("panier");
  }
  useEffect(() => {
    const sync = () => setOrder(read()),
      route = () => {
        stop();
        setView(location.hash.slice(1));
        window.scrollTo(0, 0);
      };
    let active = true;
    if (!read()) {
      void recover().then((ticket) => {
        if (active && ticket && !read()) {
          localStorage.setItem(orderKey, JSON.stringify(ticket));
          setOrder(ticket);
        }
      });
    }
    window.addEventListener("storage", sync);
    window.addEventListener("hashchange", route);
    return () => {
      active = false;
      window.removeEventListener("storage", sync);
      window.removeEventListener("hashchange", route);
    };
  }, []);
  const origin = useRef(Date.now());
  const [wheelMode, W] = useState(false);
  const [l, L] = useState(line(0)),
    [cart, C] = useState(() => restore(localStorage.getItem("tom4"))),
    [panel, P] = useState(""),
    [run, R] = useState(0),
    [edit, E] = useState(-1),
    [selectedPage, B] = useState(0),
    [time, T] = useState(-1),
    [paused, H] = useState(false),
    [turn, U] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null),
    start = useRef(0),
    wheel = useRef(0),
    disk = useRef<HTMLDivElement>(null);
  const [selectedGroup, G] = useState(0);
  const pizza = menu[l.id].pizza,
    base = pizza ? 0 : 4,
    demo = time >= 0;
  const role = useProfile(),
    data = useLibrary();
  const available = (i: number) =>
    demo || !data.states[i] || data.states[i] === "visible";
  const ids = allIds.filter(available);
  const listed = allIds.filter(
    (i) => available(i) || data.states[i] === "paused",
  );
  const folders = data.folders.filter((f) => f.items.length);
  const snacks = folders.flatMap((f) => f.items);
  const stocked = new Set(snacks);
  const last = Math.ceil(listed.length / 4),
    pages = last + Math.ceil(snacks.length / 4);
  const group = selectedGroup < folders.length ? selectedGroup : 0;
  const page = selectedPage < pages ? selectedPage : 0;
  const missing = (x: Line) =>
    x.id === 4 && x.items.some((k) => !stocked.has(k));
  const first = ids[0] ?? 4;
  useEffect(() => {
    if (demo) return;
    if (!available(l.id)) {
      L(line(first));
      E(-1);
    }
    if (missing(l)) L({ ...l, items: l.items.filter((k) => stocked.has(k)) });
    if (cart.some((x) => !available(x.id) || missing(x))) {
      const remains = (x: Line) =>
        available(x.id) && (x.id !== 4 || x.items.some((k) => stocked.has(k)));
      if (edit >= 0) {
        const edited = cart[edit];
        E(
          edited && remains(edited)
            ? cart.slice(0, edit).filter(remains).length
            : -1,
        );
      }
      C((old) =>
        old
          .filter(remains)
          .map((x) =>
            missing(x)
              ? { ...x, items: x.items.filter((k) => stocked.has(k)) }
              : x,
          ),
      );
    }
  }, [data, demo]);
  const pos = Math.max(0, ids.indexOf(l.id)),
    startPage = Math.floor(pos / 4),
    bookPizza = page < last;
  const pageIds = listed.slice(page * 4, page * 4 + 4);
  const offset = page === last ? 0 : (page - last) * 4;
  function snack(k: string) {
    W(false);
    if (pizza) E(-1);
    L(toggle(pizza ? line(4) : l, k));
    P("");
  }
  const select = (id: number, keep = false) => {
    W(false);
    if (!available(id)) id = first;
    if (id === 4) G(0);
    L(line(id));
    E(-1);
    R((v) => v + 1);
    if (!keep) P("");
  };
  const [previous, remember] = useState<number | null>(null);
  const swiped = useRef(false);
  const gesture = useRef<{ x: number; y: number; id: number } | null>(null);
  const vertical = () =>
    matchMedia(
      "(max-width:760px), (orientation:portrait) and (max-width:1100px)",
    ).matches;
  function renderSheet(page: number) {
    const bookPizza = page < last,
      pageIds = listed.slice(page * 4, page * 4 + 4),
      offset = (page - last) * 4;
    return (
      <div className="sheet">
        <label>
          La carte · {page + 1} / {pages}
        </label>
        <h2>{bookPizza ? "Les pizzas" : "La friterie"}</h2>
        {bookPizza ? (
          pageIds.map((i) => (
            <button key={i} disabled={!available(i)} onClick={() => select(i)}>
              <div>
                {menu[i].name}
                <small>{description(line(i))}</small>
              </div>
              <b>{available(i) ? euros(price(line(i))) : "Indisponible"}</b>
              <ChevronRight />
            </button>
          ))
        ) : (
          <>
            <small>Prix à confirmer</small>
            {snacks.slice(offset, offset + 4).map((k) => (
              <button key={k} onClick={() => snack(k)}>
                <div className="icon">
                  <Food k={k} />
                </div>
                {names[k]}
                {l.items.includes(k) ? <Minus /> : <Plus />}
              </button>
            ))}
          </>
        )}
      </div>
    );
  }
  function flip(n: number) {
    if (n === page) return;
    remember(vertical() ? page : null);
    U(n - page);
    B((n + pages) % pages);
  }
  function openBook() {
    remember(null);
    B(
      pizza
        ? Math.max(0, Math.floor(listed.indexOf(l.id) / 4))
        : last +
            Math.floor(
              folders.slice(0, group).reduce((n, f) => n + f.items.length, 0) /
                4,
            ),
    );
    U(1);
    P("book");
  }
  function move(n: number) {
    if (pizza && ids.length) select(ids[(pos + ids.length + n) % ids.length]);
    else G((group + n + folders.length) % folders.length);
  }
  function add() {
    C((c) => (edit < 0 ? [...c, l] : c.map((v, i) => (i === edit ? l : v))));
    E(-1);
    L({ ...l, q: 1 });
    P("cart");
  }
  function stop() {
    if (time >= 27) window.scrollTo(0, 0);
    W(false);
    T(-1);
    H(false);
    P("");
  }
  useEffect(() => {
    localStorage.setItem("tom4", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  useEffect(() => {
    if (!demo || paused || time >= end) return;
    const sub = time >= 32 && time < 37;
    let t = setTimeout(
      () => T(sub ? Math.round(time * 10 + 1) / 10 : time + 1),
      sub ? 100 : 1000,
    );
    return () => clearTimeout(t);
  }, [time, paused]);
  useEffect(() => {
    switch (time) {
      case 0:
        window.scrollTo(0, 0);
        select(0);
        break;
      case 4:
        openBook();
        break;
      case 6:
        flip(last);
        break;
      case 8:
        select(4);
        break;
      case 9:
        L(toggle(l, "fries"));
        break;
      case 10:
        L(toggle(l, "s7"));
        break;
      case 11:
        L(toggle(l, "mayo"));
        break;
      case 12:
        L(toggle(l, "cola"));
        break;
      case 14:
        select(1);
        L(toggle(line(1), "ham"));
        break;
      case 18:
        L(toggle(l, "ham"));
        break;
      case 21:
        W(true);
        break;
      case 23:
        L(example()[1]);
        break;
      case 25:
        L(line(1));
        break;
      case 27:
        L(line(1));
        W(false);
        P("");
        origin.current = Date.now();
        break;
    }
  }, [time]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && demo) stop();
      if (demo || view || e.target instanceof HTMLSelectElement) return;
      if (
        panel === "book" &&
        vertical() &&
        ["ArrowUp", "ArrowDown"].includes(e.key)
      ) {
        e.preventDefault();
        flip(page + (e.key === "ArrowUp" ? 1 : -1));
        return;
      }
      const n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (n) {
        if (!panel) move(n);
        if (panel === "book") flip(page + n);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const stage = tour(time, origin.current);
  useEffect(() => {
    if (time < 27) return;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [stage.view, time >= 27]);
  useEffect(() => {
    if (time < 27 || !stage.focus) return;
    const el = document.querySelector(".guided ." + stage.focus);
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.bottom > innerHeight - 90 || r.top < 0)
      el.scrollIntoView({
        block: "center",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [stage.focus, stage.who, time >= 27]);
  const transport = (
    <div className="transport">
      <button
        disabled={time >= end}
        aria-label={paused ? "Continuer" : "Pause"}
        onClick={() => H(!paused)}
      >
        {paused ? <Play /> : <Pause />}
      </button>
      <b>
        {time < 8
          ? "Pizzeria"
          : time < 14
            ? "Friterie"
            : time < 21
              ? "Pizzeria"
              : time < 27
                ? "Table"
                : stage.label}{" "}
        · {Math.floor(time)} / {end} s
      </b>
      <button
        aria-label="Recommencer"
        onClick={() => {
          H(false);
          T(0);
          select(0);
        }}
      >
        <RotateCcw />
      </button>
      {time < 27 && (
        <button
          className="skip"
          onClick={() => {
            P("");
            H(false);
            T(27);
          }}
        >
          Panier →
        </button>
      )}
      <button aria-label="Quitter" onClick={stop}>
        <X />
      </button>
      <i style={{ width: (time * 100) / end + "%" }} />
    </div>
  );
  if (time >= 27)
    return (
      <>
        <div inert className={"guided focus-" + stage.focus}>
          <Service
            key={stage.view}
            view={stage.view}
            order={stage.ticket}
            update={() => {}}
            go={() => {}}
            lines={stage.ticket.lines}
            guided={time}
          />
        </div>
        {transport}
      </>
    );
  if (
    view === "connexion" ||
    ((view === "restaurant" || view === "modifier") && !role)
  )
    return <Login go={go} />;
  if (view === "modifier" && role)
    return <Manager key={role} role={role} go={go} />;
  if (
    ["panier", "paiement"].includes(view) &&
    batch.some((x) => !available(x.id) || missing(x))
  )
    return (
      <div className="desk">
        <section className="entry">
          Un produit de cette commande est indisponible.
          <button className="wide red" onClick={() => go("")}>
            Retour à la carte
          </button>
        </section>
      </div>
    );
  const lines = cart;
  if (["panier", "paiement", "restaurant", "suivi"].includes(view))
    return (
      <Service
        key={view}
        order={order}
        view={view}
        go={go}
        update={update}
        lines={batch.length ? batch : example()}
      />
    );
  return (
    <>
      <header inert={demo}>
        <button
          className="brandButton"
          onClick={() => select(pizza ? first : 4)}
        >
          <Brand pizza={pizza} />
        </button>
        <nav>
          {["Pizzeria", "Friterie", "La carte"].map((s, i) => (
            <button
              key={s}
              className={(panel === "book" ? 2 : base / 4) === i ? "on" : ""}
              onClick={() => (i === 2 ? openBook() : select(i ? 4 : first))}
            >
              {i === 0 ? <Pizza /> : i === 1 ? <Hamburger /> : <BookOpen />}
              {s}
            </button>
          ))}
        </nav>
        <div className="actions">
          <button className="demo" onClick={() => T(0)}>
            <Play size={15} fill="currentColor" />
            <span>Parcours </span>démo
          </button>
          <SeasonPicker />
          <Access go={go} />
          <button className="demo switchRole" onClick={() => go("restaurant")}>
            <Store size={17} />
            Restaurant
          </button>
          <button className="red" aria-label="Panier" onClick={() => P("cart")}>
            <ShoppingBag />
            <span>Panier</span>
            <b>
              {demo
                ? Number(time >= 13) + Number(time >= 20)
                : cart.reduce((n, x) => n + x.q, 0)}
            </b>
          </button>
        </div>
      </header>
      <main inert={demo} className={panel === "custom" ? "editing" : ""}>
        <section key={l.id}>
          <label>
            <i /> {pizza ? "Les pizzas" : "La friterie"} <i />
          </label>
          <h1
            className={!pizza ? "trayTitle" : name(l).length > 9 ? "long" : ""}
          >
            {pizza
              ? name(l).startsWith("Pizza") || name(l).startsWith("Calzone")
                ? ""
                : "Pizza"
              : "Mon"}{" "}
            <br />
            <em>{pizza ? name(l) : "plateau"}</em>
          </h1>
          {!pizza && (
            <>
              <div className="tabs">
                {folders
                  .map((f) => f.name)
                  .map((x, i) => (
                    <button
                      key={x}
                      aria-pressed={i === group}
                      onClick={() => G(i)}
                    >
                      {x}
                    </button>
                  ))}
              </div>
              <div className="choices">
                {(folders[group] ?? folders[0]).items.map((k) => (
                  <button
                    key={k}
                    aria-pressed={l.items.includes(k)}
                    onClick={() => snack(k)}
                  >
                    <Food k={k} />
                    <span>
                      {l.items.includes(k) ? "✓ " : "+ "}
                      {names[k]}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
          <Bands l={l} />
          {pizza ? (
            <strong>{euros(price(l))}</strong>
          ) : (
            <small>Tarifs de la friterie à confirmer</small>
          )}
          <div className="buy">
            <button
              className={"red " + (time === 13 || time === 20 ? "adding" : "")}
              disabled={!pizza && !l.items.length}
              onClick={add}
            >
              <ShoppingBag />
              {time === 13 || time === 20
                ? "Ajouté au panier ✓"
                : edit < 0
                  ? "Ajouter au panier"
                  : "Enregistrer"}
            </button>
            {!pizza ? (
              <button className="custom" onClick={() => L({ ...l, items: [] })}>
                Vider
              </button>
            ) : (
              <button
                className="custom"
                onClick={() => {
                  W(false);
                  P("custom");
                }}
              >
                <SlidersHorizontal />
                Personnaliser
              </button>
            )}
          </div>
          {pizza && (
            <small>Prix de la carte photographiée · Visuel illustratif</small>
          )}
        </section>
        <article key={wheelMode ? "wheel" : "stage" + l.id}>
          {wheelMode ? (
            <Wheel
              available={available}
              id={l.id}
              pick={(id) => {
                if (id === 4) G(0);
                L(line(id));
                E(-1);
              }}
            />
          ) : (
            <>
              {(pizza
                ? ["basil", "tomato", "basil", "pep", "basil", "tomato"]
                : ["fry", "fry", "basil", "fry", "fry", "tomato"]
              ).map((k, i) => (
                <img
                  key={i}
                  alt=""
                  className={"deco d" + i}
                  src={img(k, true)}
                />
              ))}
              {Array.from({ length: 42 }, (_, i) => (
                <i
                  key={i}
                  className="crumb"
                  style={{
                    left: 50 + Math.cos(i * 13) * (50 + (i % 10)) + "%",
                    top: 50 + Math.sin(i * 13) * (49 + (i % 10)) + "%",
                    transform: "scale(" + ((i % 4) + 1) / 4 + ")",
                  }}
                />
              ))}
              <div
                ref={disk}
                className="disk"
                onPointerDown={(e) => {
                  start.current = e.clientX;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (e.currentTarget.hasPointerCapture(e.pointerId))
                    e.currentTarget.style.rotate =
                      (e.clientX - start.current) / 3 + "deg";
                }}
                onLostPointerCapture={(e) => {
                  e.currentTarget.style.rotate = "";
                }}
                onPointerUp={(e) => {
                  const dx = e.clientX - start.current;
                  if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1);
                }}
              >
                <Scene key={run} l={l} />
              </div>
              <button
                className="replay"
                aria-label="Rejouer l’animation"
                title="Rejouer l’animation"
                onClick={() => R(run + 1)}
              >
                <RotateCw />
              </button>
            </>
          )}
        </article>
        <footer>
          <button
            title="Table tournante"
            className="tableSwitch"
            aria-label={wheelMode ? "Voir le plat" : "Table tournante"}
            onClick={() => W(!wheelMode)}
          >
            <RotateCw />
            {wheelMode ? "Voir le plat" : "Table tournante"}
          </button>
          <button aria-label="Précédent" onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          {pizza ? (
            Array.from(
              { length: Math.min(4, ids.length) },
              (_, j) => ids[(startPage * 4 + j) % ids.length],
            ).map((i) => (
              <button
                key={i}
                className={l.id === i ? "chosen" : ""}
                aria-label={menu[i].name}
                onClick={() => select(i)}
              >
                <Thumb id={i} />
              </button>
            ))
          ) : (
            <button className="browse" onClick={openBook}>
              La carte · {group + 1}/{folders.length}
            </button>
          )}
          <button aria-label="Suivant" onClick={() => move(1)}>
            <ArrowRight />
          </button>
        </footer>
      </main>
      {demo && !panel && transport}
      {!demo && !panel && (
        <>
          <Assistant
            key={base}
            pizza={pizza}
            status={
              order ? "Consultez le suivi de votre commande sur la carte." : ""
            }
          />
          {order && (
            <button className="resume" onClick={() => go("suivi")}>
              Suivi · nº {String(order.id).slice(-4)}
            </button>
          )}
        </>
      )}
      <dialog
        ref={dialog}
        className={panel}
        onCancel={() => (demo ? stop() : P(""))}
        onClick={(e) => {
          if (e.target === dialog.current && !demo) P("");
        }}
      >
        {panel && (
          <div className="inside">
            {!demo && (
              <button
                className="close"
                aria-label="Fermer"
                onClick={() => P("")}
              >
                <X />
              </button>
            )}
            {panel === "book" ? (
              <div
                inert={demo}
                className={"volume " + (turn < 0 ? "reverse" : "forward")}
                onWheel={(e) => {
                  if (
                    !vertical() &&
                    Math.abs(e.deltaY) > 15 &&
                    Date.now() - wheel.current > 750 &&
                    innerHeight > 660
                  ) {
                    wheel.current = Date.now();
                    flip(page + (e.deltaY > 0 ? 1 : -1));
                  }
                }}
              >
                <div
                  className="spread"
                  onClickCapture={(e) => {
                    if (swiped.current && e.detail) {
                      e.preventDefault();
                      e.stopPropagation();
                    }
                  }}
                  onPointerDown={(e) => {
                    swiped.current = false;
                    if (!e.isPrimary || e.button !== 0) {
                      gesture.current = null;
                      return;
                    }
                    gesture.current = {
                      x: e.clientX,
                      y: e.clientY,
                      id: e.pointerId,
                    };
                    (e.target as Element).setPointerCapture(e.pointerId);
                  }}
                  onPointerCancel={() => (gesture.current = null)}
                  onPointerUp={(e) => {
                    const g = gesture.current;
                    gesture.current = null;
                    if (!g || g.id !== e.pointerId) return;
                    const dx = g.x - e.clientX,
                      dy = g.y - e.clientY;
                    const distance =
                      vertical() && Math.abs(dy) > Math.abs(dx) ? dy : dx;
                    if (Math.abs(distance) > 42) {
                      swiped.current = true;
                      e.preventDefault();
                      flip(page + Math.sign(distance));
                    }
                  }}
                >
                  <div className="cover">
                    <Brand pizza={bookPizza} />
                    {bookPizza ? (
                      <Thumb id={pageIds[0]} />
                    ) : (
                      <div className="sample">
                        <Food k={snacks[offset]} />
                      </div>
                    )}
                    <h2>{bookPizza ? "Pizzeria" : "Friterie"}</h2>
                  </div>
                  <div className="clip" aria-hidden="true">
                    <i />
                  </div>
                  <div className="paperStack" key={"stack-" + page}>
                    {renderSheet(page)}
                    {previous !== null && (
                      <div className="lifting" inert aria-hidden="true">
                        {renderSheet(previous)}
                      </div>
                    )}
                  </div>
                  <div
                    key={page}
                    className={"leaf " + (turn < 0 ? "back" : "")}
                  >
                    <div>Tomasyni</div>
                  </div>
                </div>
                <div className="swipeHint">
                  Glisse vers le haut pour feuilleter ↑
                </div>
                <div className="pages">
                  <button
                    aria-label="Page précédente"
                    onClick={() => flip(page - 1)}
                  >
                    <ArrowLeft />
                  </button>
                  {["Pizzeria", "Friterie"].map((x, i) => (
                    <button
                      key={x}
                      className={i === Number(!bookPizza) ? "red" : ""}
                      onClick={() => flip(i ? last : 0)}
                    >
                      {x}
                    </button>
                  ))}
                  <button
                    aria-label="Page suivante"
                    onClick={() => flip(page + 1)}
                  >
                    <ArrowRight />
                  </button>
                </div>
              </div>
            ) : panel === "custom" ? (
              <>
                <label>Ta recette</label>
                <h2>{name(l)}</h2>
                <p>
                  {name(l).startsWith("Calzone")
                    ? "Garniture à l’intérieur"
                    : "Sélectionne les garnitures à garder."}
                </p>
                {menu[l.id].items
                  .flatMap((k) => (k === "beef" ? ["beef", "chicken"] : [k]))
                  .map((k) => {
                    const fixed =
                      [
                        "cheese",
                        "sauce",
                        "oil",
                        "salt",
                        "edge",
                        "nutella",
                        "bolo",
                      ].includes(k) ||
                      name(l).startsWith("Calzone") ||
                      (["beef", "chicken"].includes(k) && l.items.includes(k));
                    return (
                      <button
                        className="row"
                        key={k}
                        disabled={fixed}
                        aria-pressed={l.items.includes(k)}
                        onClick={() => L(toggle(l, k))}
                      >
                        <img src={img(asset(k), true)} alt="" />
                        {names[k]}
                        <small>{fixed ? "Base" : "Inclus"}</small>
                        {l.items.includes(k) ? <Check /> : <Plus />}
                      </button>
                    );
                  })}
                <button className="wide red" onClick={() => P("")}>
                  Voir ma création · {euros(price(l))}
                </button>
                <button
                  className="reset"
                  onClick={() => L({ ...line(l.id), q: l.q })}
                >
                  Réinitialiser la recette
                </button>
              </>
            ) : panel === "done" ? (
              <>
                <h2>Commande simulée</h2>
                <p>Aucun paiement ni envoi au restaurant.</p>
                <button className="red" onClick={() => select(first)}>
                  Retour aux pizzas
                </button>
              </>
            ) : (
              <>
                <label>Commande simulée</label>
                <h2>Mon panier</h2>
                {lines.map((v, i) => (
                  <div className="item" key={i}>
                    <b>
                      {v.q} × {name(v)} · {euros(v.q * price(v))}
                    </b>
                    <Bands l={v} />
                    {
                      <div className="controls">
                        {[-1, 1].map((n) => (
                          <button
                            key={n}
                            disabled={v.q + n < 1 || v.q + n > 99}
                            aria-label={n < 0 ? "Diminuer" : "Augmenter"}
                            onClick={() =>
                              C(
                                cart.map((x, j) =>
                                  j === i ? { ...x, q: x.q + n } : x,
                                ),
                              )
                            }
                          >
                            {n < 0 ? <Minus /> : <Plus />}
                          </button>
                        ))}
                        <button
                          onClick={() => {
                            select(v.id);
                            L(v);
                            E(i);
                          }}
                        >
                          Modifier
                        </button>
                        <button
                          aria-label="Supprimer"
                          onClick={() => {
                            C(cart.filter((_, j) => j !== i));
                            E(-1);
                            L({ ...l, q: 1 });
                          }}
                        >
                          <Trash2 />
                        </button>
                      </div>
                    }
                  </div>
                ))}
                {lines.length ? (
                  <>
                    <h3>
                      {subtotal(lines)} · {euros(sum(lines))}
                    </h3>
                    <button className="demo wide" onClick={checkout}>
                      Parcours démo · Paiement
                    </button>
                    {
                      <button
                        className="wide red"
                        onClick={() => {
                          C([]);
                          E(-1);
                          L({ ...l, q: 1 });
                          P("done");
                        }}
                      >
                        Terminer sans paiement
                      </button>
                    }
                  </>
                ) : (
                  <p>Ton panier est vide.</p>
                )}
                {!demo && (
                  <button className="reset" onClick={openBook}>
                    Feuilleter la carte
                  </button>
                )}
              </>
            )}
            {demo && transport}
          </div>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Seasons>
    <App />
  </Seasons>,
);
