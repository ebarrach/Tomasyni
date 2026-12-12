import { useState } from "react";
import {
  FolderOpen,
  Trash2,
  X,
  ImagePlus,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  ArrowLeft,
  Check,
} from "lucide-react";
import { ids, menu, names, line } from "../../shared/catalog";
import { Food, Scene } from "./Scene";
import {
  type Role,
  isDefaultFolder,
  removal,
  type Status,
  signIn,
  useLibrary,
  useProfile,
  save,
  thumbnail,
} from "./shop";
type Go = { go: (v: string) => void };
export function Access({ go }: Go) {
  const role = useProfile();
  return (
    <button
      className="demo access"
      aria-label={role ? "Compte " + role : "Connexion"}
      onClick={() => go("connexion")}
    >
      <LogIn size={16} />
      <span>{role ? (role === "mani" ? "Mani" : "Tom") : "Connexion"}</span>
    </button>
  );
}
export function Login({ go }: Go) {
  const role = useProfile();
  const [remember, setRemember] = useState(false);
  return (
    <div className="desk">
      <section className="entry">
        <button onClick={() => go("")}>
          <ArrowLeft size={17} /> Carte
        </button>
        <img src="/images/identite/logo.webp" alt="Tomasyni" />
        <small>ÉQUIPE · DÉMO</small>
        {role ? (
          <>
            <h2>{role === "mani" ? "Mani · Pizzeria" : "Tom · Friterie"}</h2>
            <button className="red wide" onClick={() => go("restaurant")}>
              Ouvrir le restaurant
            </button>
            <button className="wide" onClick={() => signIn(null)}>
              <LogOut size={17} />
              Se déconnecter
            </button>
          </>
        ) : (
          <>
            <h2>Connexion</h2>
            <p>Choisis un profil pour simuler un poste du restaurant.</p>
            <label className="keep">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Garder ce profil sur ce navigateur
            </label>
            <button
              className="red wide"
              onClick={() => {
                signIn("mani", remember);
                go("restaurant");
              }}
            >
              Mani · Pizzeria
            </button>
            <button
              className="red wide"
              onClick={() => {
                signIn("tom", remember);
                go("restaurant");
              }}
            >
              Tom · Friterie
            </button>
          </>
        )}
      </section>
    </div>
  );
}
export function Tools({ go, role }: Go & { role: Role }) {
  return (
    <div className="manageBar">
      <b>{role === "tom" ? "Tom · Friterie" : "Mani · Pizzeria"}</b>
      <button className="red" onClick={() => go("modifier")}>
        <Pencil size={16} />
        Modifier la carte
      </button>
      <button
        onClick={() => {
          signIn(null);
          go("");
        }}
      >
        <LogOut size={16} />
        Déconnexion
      </button>
    </div>
  );
}
const states = {
  visible: "En vente",
  paused: "Grisée",
  hidden: "Masquée",
  archive: "Archivée",
};
export function Manager({ go, role }: Go & { role: Role }) {
  const data = useLibrary();
  const [folder, F] = useState("0"),
    [edit, E] = useState(""),
    [msg, M] = useState(""),
    [photo, P] = useState(""),
    [busy, B] = useState(false),
    [search, Q] = useState(""),
    [archives, A] = useState(false);
  const current = data.folders.find((f) => f.id === folder) ?? data.folders[0];
  const tom = role === "tom";
  function commit(change: () => Parameters<typeof save>[1], message: string) {
    try {
      save(data, change());
      M(message);
      E("");
      P("");
      return true;
    } catch (err) {
      M(String(err));
      return false;
    }
  }
  function removeButton(action: "folder" | "clear" | "product", item?: string) {
    const label = item
      ? "Supprimer " + names[item]
      : action === "clear"
        ? "Vider la catégorie"
        : "Supprimer la catégorie";
    const target = item
      ? names[item]
      : current.name + " (" + current.items.length + " produits)";
    return (
      <button
        className="removeEntry"
        title={label}
        aria-label={label}
        disabled={busy}
        onClick={() => {
          const question =
            action === "folder"
              ? "Supprimer la catégorie et son contenu"
              : action === "clear"
                ? "Vider la catégorie"
                : "Supprimer le produit";
          if (!window.confirm(question + " « " + target + " » ?")) return;
          if (
            commit(
              () => removal(data, current.id, action, item),
              item
                ? "Produit supprimé."
                : action === "clear"
                  ? "Catégorie vidée."
                  : "Catégorie supprimée.",
            ) &&
            action === "folder"
          )
            F("0");
        }}
      >
        <Trash2 />
        <X />
        {!item && label}
      </button>
    );
  }
  function open(mode: string) {
    M("");
    E(mode);
    P("");
  }
  const rows = ids.filter(
    (i) =>
      (data.states[i] === "archive") === archives &&
      menu[i].name.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="desk">
      <section className="editor">
        <div className="manageBar">
          <button onClick={() => go("restaurant")}>
            <ArrowLeft size={17} /> Restaurant
          </button>
          <button onClick={() => go("")}>Voir la carte →</button>
        </div>
        <small>{tom ? "TOM · FRITERIE" : "MANI · PIZZERIA"}</small>
        <h2>{tom ? "Mes catégories" : "Mes pizzas"}</h2>
        <p>
          {tom
            ? "Ouvre un dossier pour voir ses produits. Les photos et les changements restent dans ce navigateur."
            : "Une pizza grisée reste visible dans la carte sans pouvoir être commandée. Les pizzas masquées et archivées disparaissent côté client."}
        </p>
        {tom ? (
          <>
            <div className="folders">
              {data.folders.map((f) => (
                <button
                  key={f.id}
                  aria-pressed={current.id === f.id}
                  onClick={() => {
                    F(f.id);
                    open("");
                  }}
                >
                  <div>
                    <FolderOpen size={23} />
                    {f.items.slice(0, 2).map((k) => (
                      <div key={k}>
                        <Food k={k} />
                      </div>
                    ))}
                  </div>
                  {f.name}
                  <small>
                    {f.items.length} produit{f.items.length !== 1 ? "s" : ""}
                  </small>
                </button>
              ))}
              <button onClick={() => open("new")}>
                <Plus />
                Nouvelle catégorie
              </button>
            </div>
            <div className="manageBar">
              <h3>{current.name}</h3>
              <button onClick={() => open("rename")}>
                <Pencil size={16} />
                Renommer
              </button>
              <button className="red" onClick={() => open("item")}>
                <ImagePlus size={18} />
                Ajouter un produit
              </button>
              {!isDefaultFolder(current.id) && (
                <>
                  {current.items.length > 0 && removeButton("clear")}
                  {removeButton("folder")}
                </>
              )}
            </div>
            {edit && (
              <form
                key={edit + folder}
                className="editBox"
                onSubmit={(e) => {
                  e.preventDefault();
                  const name = String(
                    new FormData(e.currentTarget).get("name"),
                  ).trim();
                  if (!name) return M("Entre un nom.");
                  const same = (s: string) =>
                    s.toLowerCase() === name.toLowerCase();
                  if (edit === "item") {
                    if (current.items.some((k) => same(names[k])))
                      return M("Ce produit existe déjà dans cette catégorie.");
                    if (!photo) return M("Choisis une photo.");
                    const id = "u" + crypto.randomUUID();
                    commit(
                      () => ({
                        photos: { ...data.photos, [id]: { name, src: photo } },
                        folders: data.folders.map((f) =>
                          f === current ? { ...f, items: [id, ...f.items] } : f,
                        ),
                      }),
                      name + " ajouté à " + current.name + ".",
                    );
                  } else {
                    if (
                      data.folders.some(
                        (f) =>
                          (edit === "new" || f !== current) && same(f.name),
                      )
                    )
                      return M("Ce nom existe déjà.");
                    const id = crypto.randomUUID();
                    if (
                      commit(
                        () => ({
                          folders:
                            edit === "new"
                              ? [...data.folders, { id, name, items: [] }]
                              : data.folders.map((f) =>
                                  f === current ? { ...f, name } : f,
                                ),
                        }),
                        "Catégorie enregistrée.",
                      ) &&
                      edit === "new"
                    )
                      F(id);
                  }
                }}
              >
                <label>
                  {edit === "item" ? "Nom du produit" : "Nom de la catégorie"}
                  <input
                    autoFocus
                    required
                    maxLength={edit === "item" ? 36 : 22}
                    name="name"
                    defaultValue={edit === "rename" ? current.name : ""}
                  />
                </label>
                {edit === "item" && (
                  <>
                    <label>
                      Photo · JPEG, PNG ou WebP
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={busy}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          P("");
                          if (!file) return;
                          B(true);
                          M("");
                          try {
                            P(await thumbnail(file));
                          } catch {
                            M(
                              "Photo illisible. Choisis un JPEG, PNG ou WebP de moins de 10 Mo.",
                            );
                          } finally {
                            B(false);
                          }
                        }}
                      />
                    </label>
                    {photo && <img src={photo} alt="Aperçu du produit" />}
                    <p>
                      Pour un rendu naturel sur le plateau, importe une photo
                      détourée sur fond transparent.
                    </p>
                  </>
                )}
                <div className="manageBar">
                  <button type="button" onClick={() => open("")}>
                    Annuler
                  </button>
                  <button disabled={busy} className="red">
                    <Check size={16} />
                    Enregistrer
                  </button>
                </div>
              </form>
            )}
            <p role="status">{msg}</p>
            <div className="inventory">
              {current.items.map((k) => (
                <div key={k}>
                  <div>
                    <Food k={k} />
                  </div>
                  {names[k]}
                  {data.photos[k] && removeButton("product", k)}
                </div>
              ))}
            </div>
            {!current.items.length && (
              <p>Ce dossier apparaîtra sur la carte dès le premier ajout.</p>
            )}
          </>
        ) : (
          <>
            <div className="manageBar">
              <input
                aria-label="Rechercher une pizza"
                placeholder="Rechercher une pizza"
                value={search}
                onChange={(e) => Q(e.target.value)}
              />
              <button
                className="red"
                onClick={() => {
                  A(!archives);
                  Q("");
                  M("");
                }}
              >
                {archives
                  ? "Retour aux pizzas"
                  : "Archives (" +
                    ids.filter((i) => data.states[i] === "archive").length +
                    ")"}
              </button>
            </div>
            <p role="status">{msg}</p>
            {rows.map((i) => (
              <div className="recipeRow" key={i}>
                <div className="recipeThumb">
                  <Scene mini l={line(i)} />
                </div>
                <b>{menu[i].name}</b>
                <select
                  aria-label={"État de " + menu[i].name}
                  value={data.states[i] || "visible"}
                  onChange={(e) => {
                    const state = e.target.value as Status;
                    commit(
                      () => ({ states: { ...data.states, [i]: state } }),
                      menu[i].name + " · " + states[state],
                    );
                  }}
                >
                  {Object.entries(states).map(([v, n]) => (
                    <option key={v} value={v}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            {!rows.length && <p>Aucune pizza dans cette liste.</p>}
          </>
        )}
      </section>
    </div>
  );
}
