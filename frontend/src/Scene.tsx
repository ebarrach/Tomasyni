import { isRetired, photo } from "./shop";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { menu, type Line } from "../../shared/catalog.ts";
export const img = (k: string, small = false) =>
  "/images/" +
  (["fries", "fric", "cerv", "burger", "mayo", "cola", "fry"].includes(k)
    ? "friterie"
    : [
          "sauce",
          "cheese",
          "pizza",
          "white",
          "nutella",
          "calzone",
          "star",
          "dough",
          "focaccia",
        ].includes(k)
      ? "pizzas/bases"
      : "pizzas/garnitures") +
  "/" +
  k +
  (small ? "-s" : "") +
  ".webp";
const rand = (i: number) => Math.abs(Math.sin(i * 76 + 43) * 487) % 1;
const style = (o: object) => o as CSSProperties;
// Ballistic descent with a damped rebound, sampled once per piece.
function Piece({
  k,
  x,
  y,
  w,
  a,
  d,
  i,
}: {
  k: string;
  x: number;
  y: number;
  w: number;
  a: number;
  d: number;
  i: number;
}) {
  const el = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (el.current?.closest(".mini")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const portrait = matchMedia("(orientation: portrait)").matches;
    const scale = portrait
      ? Math.min(1, innerWidth / 580, innerHeight / 930)
      : 1;
    const side = rand(i) * 2 - 1;
    const frames = Array.from({ length: 51 }, (_, j) => {
      const t = j / 35,
        u = Math.max(0, 1 - t),
        b = (t - 1) * 3;
      const z = t < 1 ? 1 - t * t : Math.max(0, 4 * b * (1 - b)) * 0.072;
      return {
        transform:
          "translate(-50%,-50%) translate(" +
          side * u * (portrait ? 110 : 220) * scale +
          "px," +
          -z * 240 * scale +
          "px) rotate(" +
          (a + u * side * 235) +
          "deg) scale(" +
          (1 + z * 0.65) +
          ")",
        opacity: Math.min(1, j / 6),
        filter:
          "drop-shadow(2px " +
          (3 + z * 38 * scale) +
          "px " +
          (2 + z * 12) +
          "px #33110055)",
      };
    });
    const anim = el.current!.animate(frames, {
      duration: k === "basil" ? 1050 : 760,
      delay: d,
      fill: "backwards",
    });
    return () => anim.cancel();
  }, []);
  return (
    <img
      ref={el}
      className="piece"
      src={img(k, w < 20)}
      alt=""
      style={{
        left: x + "%",
        top: y + "%",
        width: w + "%",
        transform: "translate(-50%,-50%) rotate(" + a + "deg)",
      }}
    />
  );
}
export function Scene({ l, mini = false }: { l: Line; mini?: boolean }) {
  const pizza = menu[l.id].pizza;
  const [active, set] = useState(l.items);
  const initial = useRef(l.items);
  const [step, S] = useState(0);
  useEffect(() => {
    const timers = [450, 1000, 1650, 3200].map((t, i) =>
      setTimeout(() => S(i + 1), t),
    );
    return () => timers.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    set((old) => [...new Set([...old, ...l.items])]);
    const t = setTimeout(() => set(l.items), 300);
    return () => clearTimeout(t);
  }, [l.items]);
  const title = menu[l.id].name,
    folded = title.startsWith("Calzone");
  const bottom =
    title === "Nutella"
      ? "nutella"
      : title === "Foccacia"
        ? "focaccia"
        : title === "La Star"
          ? "star"
          : l.items.includes("cheese")
            ? l.items.includes("sauce")
              ? "cheese"
              : "white"
            : l.items.includes("sauce")
              ? "sauce"
              : "dough";
  const toppings = active.filter(
    (k) => !["sauce", "cheese", "nutella", "edge"].includes(k),
  );
  return (
    <>
      <div
        className={"dish " + (pizza ? "pie" : "tray") + (mini ? " mini" : "")}
      >
        {pizza ? (
          <>
            <img className="dough" src={img("dough", mini)} alt="" />
            {l.items.includes("sauce") && (
              <img className="sauce" src={img("sauce", mini)} alt="" />
            )}
            {bottom !== "sauce" && bottom !== "dough" && (
              <img className="cheese" src={img(bottom, mini)} alt="" />
            )}
            {toppings.map((k, j) => {
              const delay = initial.current.includes(k) ? 1280 + j * 110 : 0;
              const n =
                k === "egg" || k === "ball"
                  ? 1
                  : k === "fry"
                    ? 25
                    : k === "pep"
                      ? 14
                      : Math.max(
                          4,
                          Math.ceil(19 / (1 + toppings.length * 0.65)),
                        );
              const w =
                (
                  {
                    garlic: 5,
                    fresh: 5,
                    olive: 6,
                    caper: 7,
                    egg: 24,
                    ball: 26,
                    pep: 14,
                    onion: 10,
                    fry: 17,
                    parm: 9,
                    pistachio: 7,
                    oregano: 5,
                    rocket: 10,
                    truffle: 7,
                  } as Record<string, number>
                )[k] || 13;
              const color = (
                {
                  honey: "#eb9109",
                  black: "#331413",
                  dip: "#fff5cc",
                  cream: "#fffbe8",
                  paste: "#829638",
                  oil: "#f7cd37aa",
                } as Record<string, string>
              )[k];
              return (
                <div
                  key={k}
                  className={"layer " + (l.items.includes(k) ? "" : "gone")}
                  style={{ zIndex: n === 1 ? 6 : 2 }}
                >
                  {color ? (
                    <svg viewBox="0 0 100 100" className="drizzle">
                      <path
                        pathLength="1"
                        style={{
                          stroke: color,
                          strokeWidth: k === "black" ? 0.63 : 1.15,
                          opacity: 0.85,
                          animationDelay: delay + 320 + "ms",
                        }}
                        d="M37 24 Q91 14 51 27 L24 39 Q1 49 67 31 Q93 26 53 44 L24 56 Q6 66 64 48 Q97 37 63 55 L34 70 Q23 77 66 64 Q83 60 49 77"
                      />
                    </svg>
                  ) : (
                    Array.from({ length: n }, (_, i) => {
                      const theta = i * 2.4 + j * 1.26 + 1.5 * l.id,
                        r =
                          n === 1
                            ? 0
                            : 34 * Math.sqrt((i + 0.23 + j * 0.11) / n);
                      return k === "salt" ? (
                        <i
                          key={i}
                          style={{
                            position: "absolute",
                            left: 50 + r * Math.cos(theta) + "%",
                            top: 50 + r * Math.sin(theta) + "%",
                            background: "white",
                            width: "1%",
                            height: "1%",
                          }}
                        />
                      ) : (
                        <Piece
                          key={i}
                          k={asset(k)}
                          x={50 + r * Math.cos(theta)}
                          y={50 + r * Math.sin(theta)}
                          w={w * (0.87 + 0.2 * rand(i))}
                          a={rand(i + j * 9) * 360}
                          d={delay + i * 42}
                          i={i + j * 7}
                        />
                      );
                    })
                  )}
                </div>
              );
            })}
            {folded && (
              <div className="fold">
                <img src={img("calzone", mini)} alt="" />
              </div>
            )}
          </>
        ) : (
          <>
            <div className="paper" />
            <div
              className="spreadFood"
              style={{
                gridTemplateColumns:
                  "repeat(" +
                  (l.items.length <= 1
                    ? 1
                    : Math.ceil(Math.sqrt(l.items.length))) +
                  ",1fr)",
              }}
            >
              {l.items.map((k, i) => (
                <div
                  className="portion"
                  key={k}
                  style={style({
                    animationDelay:
                      (initial.current.includes(k) ? i * 155 : 0) + "ms",
                    rotate: (i % 2 ? 7 : -5) + "deg",
                  })}
                >
                  {k === "fries" ? (
                    <div className="cone">
                      {Array.from({ length: 26 }, (_, j) => (
                        <Piece
                          key={j}
                          k="fry"
                          x={27 + rand(j) * 45}
                          y={28 + rand(j + 6) * 22}
                          w={42 + rand(j + 3) * 17}
                          a={90 + (rand(j) - 0.5) * 53}
                          i={j}
                          d={150 + j * 27}
                        />
                      ))}
                      <div>
                        <img
                          className="seal"
                          src="/images/identite/logo.webp"
                          alt=""
                        />
                      </div>
                    </div>
                  ) : (
                    <Food k={k} />
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      {!mini && (
        <div className="steps">
          {(pizza
            ? ["Pâte", "Base", "Garniture", folded ? "Pliage" : "Finition"]
            : [
                "Plateau",
                l.items.length
                  ? l.items.length +
                    " produit" +
                    (l.items.length > 1 ? "s" : "")
                  : "Ajoute un produit",
              ]
          ).map((s, i) => (
            <span key={s} className={i <= step ? "lit" : ""}>
              {s}
            </span>
          ))}
        </div>
      )}
    </>
  );
}
export function asset(k: string) {
  return (
    (
      {
        fresh: "garlic",
        ball: "buffalo",
        meat: "sausage",
        edge: "ricotta",
        dip: "mayo",
        cream: "strac",
        paste: "pistachio",
        oil: "focaccia",
        black: "cola",
        honey: "focaccia",
        salt: "focaccia",
      } as Record<string, string>
    )[k] || k
  );
}
// Contours in the supplied photographs, in native coordinates
const outlines = [
  "125,368 394,139 474,99 509,113 525,146 502,185 335,292 207,421 161,424 125,402",
  "666,277 690,230 827,205 1005,170 1153,115 1153,235 969,311 757,334 686,321",
  "176,846 190,791 230,758 298,747 379,754 424,783 443,814 473,825 450,878 398,906 305,916 208,890",
  "716,864 737,785 807,717 872,702 950,710 1020,760 1051,855 1030,935 967,997 860,1010 760,964",
  "137,1536 155,1511 502,1376 528,1385 537,1425 512,1444 175,1574 144,1563",
  "636,1427 785,1380 1032,1309 1095,1305 1134,1368 1080,1423 956,1456 800,1504 706,1525",
  "55,110 67,68 112,58 543,235 569,292 542,333 488,330 83,150",
  "637,252 663,160 730,97 837,71 970,78 1050,124 1091,197 1113,259 1078,346 1005,398 822,407 698,375",
  "141,840 197,742 305,686 409,699 485,768 507,857 478,964 410,1034 254,1029 185,970",
  "841,874 863,819 919,784 974,805 1010,856 990,918 935,953 870,936",
  "71,1533 155,1503 215,1459 439,1300 494,1285 582,1244 582,1251 510,1304 502,1351 149,1572 84,1564",
  "652,1385 747,1376 762,1348 1004,1320 1078,1339 1114,1347 1083,1357 1070,1393 698,1445 651,1438",
  "122,294 190,252 196,197 377,121 473,107 519,100 524,107 475,148 441,203 237,300 183,270",
  "670,224 702,208 742,204 990,127 1138,101 1090,120 1066,166 728,273 677,264",
  "93,845 168,786 276,674 428,608 506,647 530,715 482,803 375,845 172,882 115,874",
  "641,775 666,720 1122,938 1102,997 1056,991",
  "54,1478 427,1389 510,1326 560,1348 578,1402 545,1449 457,1464 114,1534 62,1521",
  "748,1389 923,1181 1104,1190 1143,1297 1115,1444 1039,1502 916,1554 860,1512 787,1520",
  "99,205 249,154 327,152 386,201 489,214 531,248 528,300 428,348 272,321 260,287 184,299 103,261",
  "694,236 875,63 959,72 948,211 1057,171 1093,201 932,465 839,467 723,408 826,303",
  "177,831 260,798 441,803 480,832 452,885 342,913 184,891",
  "716,718 749,689 777,736 770,628 917,624 950,670 959,797 1042,696 1085,738 1008,989 776,964",
  "104,1526 188,1404 284,1392 339,1459 412,1441 512,1483 542,1599 443,1657 244,1628 120,1599",
  "623,1580 648,1549 1122,1304 1153,1341 709,1610 641,1627",
];
export function Food({ k }: { k: string }) {
  if (isRetired(k)) return null;
  const src = photo(k);
  if (src) return <img className="sideFood uploadFood" src={src} alt="" />;
  if (!/^s\d/.test(k)) return <img className="sideFood" src={img(k)} alt="" />;
  const i = +k.slice(1),
    pts = outlines[i].split(" ").map((p) => p.split(",").map(Number)),
    xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]),
    x = Math.min(...xs),
    y = Math.min(...ys),
    w = Math.max(...xs) - x,
    h = Math.max(...ys) - y;
  return (
    <div className="boat">
      <svg viewBox={[x, y, w, h].join(" ")}>
        <image
          href={"/images/friterie/snack" + (5 + Math.floor(i / 6)) + ".webp"}
          width="1206"
          height={[1833, 1843, 1720, 1854][Math.floor(i / 6)]}
          style={{
            clipPath:
              "polygon(" + pts.map((p) => p.join("px ") + "px").join(",") + ")",
          }}
        />
      </svg>
    </div>
  );
}
