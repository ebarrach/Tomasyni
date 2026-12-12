import { createContext, useContext, useState, type ReactNode } from "react";
import { Sun, Snowflake, MoonStar, ChevronDown } from "lucide-react";

const modes = {
  classic: "Classique",
  christmas: "Noël",
  halloween: "Halloween",
};
type Mode = keyof typeof modes;
const Season = createContext<{ mode: Mode; change: (m: Mode) => void } | null>(
  null,
);
const key = "tomasyni.season";
function initial(): Mode {
  try {
    const saved = localStorage.getItem(key);
    if (saved === "classic" || saved === "halloween" || saved === "christmas")
      return saved;
  } catch {}
  return "christmas";
}
export function Seasons({ children }: { children: ReactNode }) {
  const [mode, set] = useState(initial);
  function change(m: Mode) {
    set(m);
    try {
      localStorage.setItem(key, m);
    } catch {}
  }
  const winter = mode === "christmas";
  return (
    <Season.Provider value={{ mode, change }}>
      {children}
      {mode !== "classic" && (
        <div aria-hidden="true" className={"weather " + mode}>
          {(winter
            ? ["red", "gold", "gold", "red"]
            : ["bat", "bat", "bat", "bat"]
          ).map((name, i) => (
            <div className="pendant" key={i}>
              <img alt="" src={"/images/seasons/" + name + ".webp"} />
            </div>
          ))}
          {Array.from({ length: winter ? 54 : 10 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37.31) % 100) + "%",
                width: (winter ? 2 + (i % 5) : 13 + (i % 4) * 4) + "px",
                animationDuration: 8 + (i % 9) + "s",
                animationDelay: -((i * 3.71) % (8 + (i % 9))) + "s",
                opacity: 0.36 + (i % 5) * 0.1,
              }}
            />
          ))}
        </div>
      )}
    </Season.Provider>
  );
}
export function SeasonPicker() {
  const { mode, change } = useContext(Season)!;
  const Icon = { classic: Sun, christmas: Snowflake, halloween: MoonStar }[
    mode
  ];
  return (
    <div
      className="seasonPicker"
      data-mode={mode}
      title={"Saison · " + modes[mode]}
    >
      <Icon size={18} />
      <span>{modes[mode]}</span>
      <ChevronDown size={14} />
      <select
        aria-label="Saison"
        value={mode}
        onChange={(e) => change(e.target.value as Mode)}
      >
        {Object.entries(modes).map(([m, title]) => (
          <option key={m} value={m}>
            {title}
          </option>
        ))}
      </select>
    </div>
  );
}
