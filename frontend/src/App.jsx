import { useEffect, useState } from "react";
import {
  Heart,
  ThumbsDown,
  ShoppingBasket,
  ChefHat,
  Clock,
  ShoppingCart,
  History,
  Home,
  Sparkles,
  Pencil,
  Trash2,
  UserPlus,
} from "lucide-react";

const API_URL = "http://localhost:4000/api/family";
const DECIDE_URL = "http://localhost:4000/api/decide";
const HISTORY_URL = "http://localhost:4000/api/history";

function avatarStyle(nombre) {
  const map = {
    Martina: { bg: "#FF7A30", color: "#FFFFFF" },
    Thomas: { bg: "#D01F00", color: "#FFFFFF" },
    Noah: { bg: "#FFB088", color: "#7A1F00" },
  };
  return map[nombre] || { bg: "#FFE1C7", color: "#7A2E00" };
}

export default function App() {
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [decision, setDecision] = useState(null);
  const [deciding, setDeciding] = useState(false);
  const [decideError, setDecideError] = useState(null);
  const [comprados, setComprados] = useState({});

  const [view, setView] = useState("inicio");
  const [history, setHistory] = useState([]);

  const [editingMemberId, setEditingMemberId] = useState(null);
  const [newLike, setNewLike] = useState({});
  const [newDislike, setNewDislike] = useState({});

  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberNombre, setNewMemberNombre] = useState("");
  const [newMemberEsNino, setNewMemberEsNino] = useState(false);
  const [newMemberPorcion, setNewMemberPorcion] = useState("1.0");

  function loadHistory() {
    fetch(HISTORY_URL)
      .then((r) => r.json())
      .then((data) => setHistory(data))
      .catch(() => {});
  }

  function loadFamilies() {
    fetch(API_URL)
      .then((r) => r.json())
      .then((data) => setFamilies(data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    loadFamilies();
  }, []);

  async function handleAdd(memberId, tipo) {
    const draft =
      tipo === "like"
        ? (newLike[memberId] || "").trim()
        : (newDislike[memberId] || "").trim();
    if (!draft) return;
    await fetch(`http://localhost:4000/api/members/${memberId}/preferences`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo, alimento: draft }),
    });
    if (tipo === "like") setNewLike((p) => ({ ...p, [memberId]: "" }));
    else setNewDislike((p) => ({ ...p, [memberId]: "" }));
    loadFamilies();
  }

  async function handleDelete(prefId) {
    await fetch(`http://localhost:4000/api/preferences/${prefId}`, {
      method: "DELETE",
    });
    loadFamilies();
  }

  async function handleAddMember() {
    const nombre = newMemberNombre.trim();
    if (!nombre) return;
    const porcion = Number(newMemberPorcion);
    const familyId = families[0]?.id;
    await fetch("http://localhost:4000/api/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre,
        es_nino: newMemberEsNino,
        portion_scale: Number.isFinite(porcion) && porcion > 0 ? porcion : newMemberEsNino ? 0.75 : 1.0,
        family_id: familyId,
      }),
    });
    setNewMemberNombre("");
    setNewMemberEsNino(false);
    setNewMemberPorcion("1.0");
    setShowAddMember(false);
    loadFamilies();
  }

  async function handleDeleteMember(memberId, nombre) {
    if (!window.confirm(`¿Seguro que querés eliminar a ${nombre}?`)) return;
    await fetch(`http://localhost:4000/api/members/${memberId}`, {
      method: "DELETE",
    });
    if (editingMemberId === memberId) setEditingMemberId(null);
    loadFamilies();
  }

  async function decidir() {
    setDeciding(true);
    setDecideError(null);
    try {
      const r = await fetch(DECIDE_URL, { method: "POST" });
      const data = await r.json();
      if (data.error) throw new Error(data.error);
      setDecision(data);
      setComprados({});
      loadHistory();
    } catch (e) {
      setDecideError(e.message);
    } finally {
      setDeciding(false);
    }
  }

  const familiaNombre = families[0]?.nombre || "";

  return (
    <div className="min-h-screen bg-[#F5EDE0] text-stone-800 antialiased">
      <header className="sticky top-0 z-20 border-b border-[#E9DDC8] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-8 py-5">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-[#FF7A30]">
              Chefcito
            </h1>
            {familiaNombre && (
              <p className="mt-1 text-sm font-semibold tracking-wide text-stone-500">
                {familiaNombre}
              </p>
            )}
          </div>
          <nav className="flex items-center gap-2">
            <button
              onClick={() => setView("inicio")}
              className={
                "inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition " +
                (view === "inicio"
                  ? "bg-[#FF7A30] text-white shadow-md"
                  : "border border-[#E9DDC8] bg-white text-stone-600 hover:bg-[#F5EDE0]")
              }
            >
              <Home size={16} />
              Inicio
            </button>
            <button
              onClick={() => {
                setView("historial");
                loadHistory();
              }}
              className={
                "inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition " +
                (view === "historial"
                  ? "bg-[#FF7A30] text-white shadow-md"
                  : "border border-[#E9DDC8] bg-white text-stone-600 hover:bg-[#F5EDE0]")
              }
            >
              <History size={16} />
              Historial
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-8 py-10">
        {view === "historial" ? (
          <section className="mx-auto max-w-3xl rounded-[28px] border border-[#E9DDC8] bg-white p-8 shadow-sm">
            <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900">
              <History size={22} className="text-[#FF7A30]" />
              Historial
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Comidas decididas, de más reciente a más antigua.
            </p>
            <div className="mt-6">
              {history.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[#E9DDC8] bg-[#F5EDE0]/60 px-4 py-8 text-center text-sm text-stone-500">
                  Todavía no hay comidas guardadas.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {history.map((h) => (
                    <li
                      key={h.id}
                      className="flex items-center justify-between rounded-2xl border border-[#E9DDC8] bg-[#F5EDE0]/40 px-5 py-4"
                    >
                      <span className="text-sm font-semibold text-stone-800">{h.plato}</span>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-stone-500 shadow-sm">
                        {h.fecha}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ) : (
          <>
            {loading && (
              <p className="text-center text-sm text-stone-500">Cargando…</p>
            )}
            {error && (
              <p className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-[#D01F00]">
                No se pudo cargar: {error}
              </p>
            )}

            <div className="mx-auto flex max-w-3xl flex-col gap-8">
              {families.map((f) => (
                <section
                  key={f.id}
                  className="rounded-[28px] border border-[#E9DDC8] bg-white p-8 shadow-sm"
                >
                  <div className="border-b border-[#F5EDE0] pb-5">
                    <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900">
                      {f.nombre}
                    </h2>
                    <p className="mt-1 text-sm text-stone-500">
                      {f.members.length} integrantes · porciones y preferencias
                    </p>
                  </div>
                  <div className="mt-6 flex flex-col gap-5">
                    {f.members.map((m) => {
                      const gustos = m.preferences.filter((p) => p.tipo === "like");
                      const disgustos = m.preferences.filter(
                        (p) => p.tipo === "dislike"
                      );
                      const isEditing = editingMemberId === m.id;
                      const av = avatarStyle(m.nombre);
                      return (
                        <div key={m.id} className="rounded-2xl border border-[#E9DDC8] bg-[#FFFBF5] p-6 shadow-sm">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold shadow-sm"
                                style={{ backgroundColor: av.bg, color: av.color }}
                              >
                                {m.nombre.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="text-base font-bold text-stone-900">{m.nombre}</h3>
                                  {m.es_nino === 1 && (
                                    <span className="rounded-full bg-[#FF7A30]/15 px-2.5 py-0.5 text-xs font-semibold text-[#FF7A30]">
                                      niño
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-medium text-stone-500">
                                  Porción: {m.portion_scale}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() =>
                                  setEditingMemberId(isEditing ? null : m.id)
                                }
                                className={
                                  "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition " +
                                  (isEditing
                                    ? "bg-stone-900 text-white shadow-sm"
                                    : "border border-[#E9DDC8] bg-white text-stone-700 hover:bg-[#F5EDE0]")
                                }
                              >
                                <Pencil size={14} />
                                {isEditing ? "Listo" : "Editar"}
                              </button>
                              <button
                                onClick={() => handleDeleteMember(m.id, m.nombre)}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#FFB3B3] bg-white px-4 py-2 text-xs font-semibold text-[#D01F00] transition hover:bg-red-50"
                              >
                                <Trash2 size={14} />
                                Eliminar
                              </button>
                            </div>
                          </div>

                          <div className="mt-5 grid grid-cols-2 gap-6">
                            <div>
                              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700">
                                <Heart size={14} className="text-emerald-600" />
                                Gustos
                              </p>
                              <ul className="mt-3 flex flex-col gap-2 text-sm text-stone-700">
                                {gustos.length ? (
                                  gustos.map((p) => (
                                    <li
                                      key={p.id}
                                      className="flex items-center justify-between rounded-xl bg-white px-3 py-2 shadow-sm"
                                    >
                                      <span className="text-sm text-stone-800">{p.alimento}</span>
                                      {isEditing && (
                                        <button
                                          onClick={() => handleDelete(p.id)}
                                          className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-[#D01F00] transition hover:bg-red-100"
                                          title="Eliminar gusto"
                                        >
                                          ×
                                        </button>
                                      )}
                                    </li>
                                  ))
                                ) : (
                                  <li className="rounded-xl bg-white px-3 py-2 text-sm text-stone-400 shadow-sm">
                                    —
                                  </li>
                                )}
                              </ul>
                              {isEditing && (
                                <div className="mt-3 flex gap-2">
                                  <input
                                    value={newLike[m.id] || ""}
                                    onChange={(e) =>
                                      setNewLike((prev) => ({
                                        ...prev,
                                        [m.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Nuevo gusto"
                                    className="flex-1 rounded-full border border-[#E9DDC8] bg-white px-3 py-2 text-sm outline-none placeholder:text-stone-400 focus:border-[#FF7A30] focus:ring-2 focus:ring-[#FF7A30]/20"
                                  />
                                  <button
                                    onClick={() => handleAdd(m.id, "like")}
                                    className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                                  >
                                    Agregar
                                  </button>
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#D01F00]">
                                <ThumbsDown size={14} />
                                Disgustos
                              </p>
                              <ul className="mt-3 flex flex-col gap-2 text-sm text-stone-700">
                                {disgustos.length ? (
                                  disgustos.map((p) => (
                                    <li
                                      key={p.id}
                                      className="flex items-center justify-between rounded-xl bg-white px-3 py-2 shadow-sm"
                                    >
                                      <span className="text-sm text-stone-800">{p.alimento}</span>
                                      {isEditing && (
                                        <button
                                          onClick={() => handleDelete(p.id)}
                                          className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-[#D01F00] transition hover:bg-red-100"
                                          title="Eliminar disgusto"
                                        >
                                          ×
                                        </button>
                                      )}
                                    </li>
                                  ))
                                ) : (
                                  <li className="rounded-xl bg-white px-3 py-2 text-sm text-stone-400 shadow-sm">
                                    —
                                  </li>
                                )}
                              </ul>
                              {isEditing && (
                                <div className="mt-3 flex gap-2">
                                  <input
                                    value={newDislike[m.id] || ""}
                                    onChange={(e) =>
                                      setNewDislike((prev) => ({
                                        ...prev,
                                        [m.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Nuevo disgusto"
                                    className="flex-1 rounded-full border border-[#E9DDC8] bg-white px-3 py-2 text-sm outline-none placeholder:text-stone-400 focus:border-[#FF7A30] focus:ring-2 focus:ring-[#FF7A30]/20"
                                  />
                                  <button
                                    onClick={() => handleAdd(m.id, "dislike")}
                                    className="rounded-full bg-[#D01F00] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#B81B00]"
                                  >
                                    Agregar
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}

              <div className="rounded-[28px] border border-dashed border-[#E9DDC8] bg-white p-6 shadow-sm">
                {!showAddMember ? (
                  <button
                    onClick={() => setShowAddMember(true)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E9DDC8] bg-[#F5EDE0]/50 px-4 py-3.5 text-sm font-semibold text-stone-700 transition hover:bg-[#F5EDE0]"
                  >
                    <UserPlus size={18} className="text-[#FF7A30]" />
                    Agregar integrante
                  </button>
                ) : (
                  <div className="flex flex-col gap-4">
                    <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
                      <UserPlus size={16} className="text-[#FF7A30]" />
                      Nuevo integrante
                    </p>
                    <input
                      value={newMemberNombre}
                      onChange={(e) => setNewMemberNombre(e.target.value)}
                      placeholder="Nombre"
                      className="rounded-2xl border border-[#E9DDC8] bg-white px-4 py-3 text-sm outline-none placeholder:text-stone-400 focus:border-[#FF7A30] focus:ring-2 focus:ring-[#FF7A30]/20"
                    />
                    <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
                      <input
                        type="checkbox"
                        checked={newMemberEsNino}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setNewMemberEsNino(checked);
                          setNewMemberPorcion(checked ? "0.75" : "1.0");
                        }}
                        className="h-4 w-4 accent-[#FF7A30]"
                      />
                      Es niño
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-widest text-stone-500">
                      Porción
                      <input
                        type="number"
                        step="0.25"
                        min="0.25"
                        value={newMemberPorcion}
                        onChange={(e) => setNewMemberPorcion(e.target.value)}
                        className="rounded-2xl border border-[#E9DDC8] bg-white px-4 py-3 text-sm font-normal normal-case tracking-normal text-stone-800 outline-none focus:border-[#FF7A30] focus:ring-2 focus:ring-[#FF7A30]/20"
                      />
                    </label>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={handleAddMember}
                        className="rounded-full bg-[#FF7A30] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#E66A2A]"
                      >
                        Guardar
                      </button>
                      <button
                        onClick={() => {
                          setShowAddMember(false);
                          setNewMemberNombre("");
                          setNewMemberEsNino(false);
                          setNewMemberPorcion("1.0");
                        }}
                        className="rounded-full border border-[#E9DDC8] bg-white px-6 py-2.5 text-sm font-semibold text-stone-600 transition hover:bg-[#F5EDE0]"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={decidir}
                disabled={deciding}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[28px] bg-[#FF7A30] px-8 py-5 text-lg font-extrabold tracking-tight text-white shadow-lg transition hover:bg-[#E66A2A] hover:shadow-xl active:scale-[0.98] disabled:opacity-60"
              >
                <Sparkles size={22} />
                {deciding ? "Decidiendo…" : "Decidir por nosotros"}
              </button>

              {decideError && (
                <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-[#D01F00]">
                  Error: {decideError}
                </p>
              )}

              {decision && (
                <section className="rounded-[28px] border border-[#E9DDC8] bg-white p-8 shadow-sm">
                  <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900">
                    <ChefHat size={24} className="text-[#FF7A30]" />
                    {decision.plato}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-stone-600">{decision.explicacion}</p>

                  <div className="mt-6 flex flex-col gap-4">
                    {Object.entries(decision.adaptaciones).map(([nombre, texto]) => (
                      <div key={nombre} className="rounded-2xl border border-[#F5EDE0] bg-[#FFFBF5] px-5 py-4">
                        <h3 className="text-sm font-bold text-stone-900">{nombre}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{texto}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 border-t border-[#F5EDE0] pt-6">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-500">
                      <ShoppingBasket size={14} className="text-[#FF7A30]" />
                      Ingredientes
                    </h3>
                    <ul className="mt-3 flex flex-col gap-2 text-sm text-stone-700">
                      {decision.ingredientes.map((ing) => (
                        <li key={ing.nombre} className="flex items-center justify-between rounded-xl bg-[#F5EDE0]/50 px-4 py-2.5">
                          <span className="text-sm font-medium text-stone-800">{ing.nombre}</span>
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-600 shadow-sm">
                            {ing.cantidad} {ing.unidad}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-500">
                      <ChefHat size={14} className="text-[#FF7A30]" />
                      Preparación
                    </h3>
                    <ol className="mt-3 flex flex-col gap-2.5">
                      {decision.pasos.map((paso, i) => (
                        <li key={i} className="flex gap-3 text-sm leading-relaxed text-stone-700">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FF7A30] text-xs font-bold text-white">
                            {i + 1}
                          </span>
                          <span className="pt-0.5">{paso}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="mt-6 flex items-center gap-2 rounded-2xl bg-[#F5EDE0]/60 px-4 py-3 text-sm text-stone-600">
                    <Clock size={16} className="text-[#FF7A30]" />
                    <span className="font-semibold text-stone-800">Tiempo</span>
                    <span className="text-stone-400">·</span>
                    <span>Preparación: {decision.tiempos.preparacion} min</span>
                    <span className="text-stone-300">|</span>
                    <span>Cocción: {decision.tiempos.coccion} min</span>
                    <span className="text-stone-300">|</span>
                    <span className="font-semibold text-stone-800">Total: {decision.tiempos.total} min</span>
                  </div>

                  <div className="mt-8 rounded-[24px] border border-[#E9DDC8] bg-[#F5EDE0]/30 p-6">
                    <h3 className="flex items-center gap-2 text-sm font-bold tracking-tight text-stone-900">
                      <ShoppingCart size={16} className="text-[#FF7A30]" />
                      Lista de compras
                    </h3>
                    <div className="mt-5 flex flex-col gap-6">
                      {Object.entries(
                        decision.ingredientes.reduce((groups, ing) => {
                          const key = ing.categoria || "otros";
                          (groups[key] ||= []).push(ing);
                          return groups;
                        }, {})
                      ).map(([categoria, items]) => (
                        <div key={categoria}>
                          <p className="text-xs font-bold uppercase tracking-widest text-stone-500">
                            {categoria}
                          </p>
                          <ul className="mt-3 flex flex-col gap-2">
                            {items.map((ing) => {
                              const comprado = Boolean(comprados[ing.nombre]);
                              return (
                                <li key={ing.nombre} className="flex items-center gap-3 rounded-xl bg-white px-4 py-2.5 shadow-sm">
                                  <input
                                    type="checkbox"
                                    checked={comprado}
                                    onChange={() =>
                                      setComprados((prev) => ({
                                        ...prev,
                                        [ing.nombre]: !prev[ing.nombre],
                                      }))
                                    }
                                    className="h-4 w-4 accent-[#FF7A30]"
                                  />
                                  <span
                                    className={
                                      comprado
                                        ? "text-sm text-stone-400 line-through"
                                        : "text-sm font-medium text-stone-700"
                                    }
                                  >
                                    {ing.nombre} - {ing.cantidad} {ing.unidad}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  {decision.fallback && (
                    <p className="mt-6 text-center text-xs text-stone-400">
                      Decidido con motor de respaldo (sin Gemini).
                    </p>
                  )}
                </section>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
