"use client";
import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../../lib/api";
import "./roles.css";
const blank = { name: "", level: 10, permissions: [] };
export default function RoleManager() {
  const [roles, setRoles] = useState([]),
    [groups, setGroups] = useState({}),
    [actorLevel, setActorLevel] = useState(0),
    [draft, setDraft] = useState(blank),
    [editing, setEditing] = useState(null),
    [query, setQuery] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [selected, setSelected] = useState([]);
  async function load() {
    try {
      const response = await apiFetch("/roles");
      setRoles(response.data || []);
      setGroups(response.permission_groups || {});
      setActorLevel(Number(response.actor_level || 0));
      setSelected([]);
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  const filtered = useMemo(
    () =>
      roles.filter((role) =>
        role.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [roles, query],
  );
  const permissions = Object.entries(groups).flatMap(([group, items]) =>
    Object.entries(items).map(([key, label]) => ({ group, key, label })),
  );
  const manageable = filtered.filter((r) => r.can_manage),
    allSelected =
      manageable.length > 0 && manageable.every((r) => selected.includes(r.id)),
    chosen = roles.filter((r) => selected.includes(r.id) && r.can_manage);
  function toggleOne(id) {
    setSelected((v) =>
      v.includes(id) ? v.filter((x) => x !== id) : [...v, id],
    );
  }
  function toggleAll() {
    setSelected((v) =>
      allSelected
        ? v.filter((id) => !manageable.some((r) => r.id === id))
        : [...new Set([...v, ...manageable.map((r) => r.id)])],
    );
  }
  function beginCreate() {
    setEditing(null);
    setDraft({ ...blank, level: Math.max(1, Math.min(50, actorLevel - 10)) });
    setError("");
    setNotice("");
  }
  function beginEdit(role) {
    if (!role.can_manage) return;
    setEditing(role);
    setDraft({
      name: role.name,
      level: role.level,
      permissions: [...role.permissions],
    });
    setError("");
    setNotice("");
  }
  function close() {
    setEditing(null);
    setDraft(blank);
    setError("");
  }
  function togglePermission(key) {
    setDraft((d) => ({
      ...d,
      permissions: d.permissions.includes(key)
        ? d.permissions.filter((p) => p !== key)
        : [...d.permissions, key],
    }));
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = { ...draft, level: Number(draft.level) };
      if (editing)
        await apiFetch(`/roles/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      else
        await apiFetch("/roles", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      close();
      setNotice(
        editing
          ? "Pengaturan role berhasil diperbarui."
          : "Role baru berhasil dibuat.",
      );
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function bulkDelete() {
    if (!chosen.length) return;
    const assigned = chosen.filter((r) => (r.users_count || 0) > 0);
    const eligible = chosen.filter((r) => (r.users_count || 0) === 0);
    if (!eligible.length) {
      setError(
        "Role terpilih masih digunakan pengguna. Pindahkan pengguna ke role lain terlebih dahulu.",
      );
      return;
    }
    if (
      !confirm(
        `Hapus ${eligible.length} role yang tidak memiliki pengguna?${assigned.length ? ` ${assigned.length} role lain dilewati karena masih digunakan.` : ""}`,
      )
    )
      return;
    setBusy(true);
    try {
      const results = await Promise.allSettled(
        eligible.map((r) => apiFetch(`/roles/${r.id}`, { method: "DELETE" })),
      );
      const failed = results.filter((x) => x.status === "rejected").length;
      setNotice(
        failed
          ? `${eligible.length - failed} role dihapus; ${failed} gagal.`
          : `${eligible.length} role berhasil dihapus.${assigned.length ? ` ${assigned.length} role yang masih digunakan tidak dihapus.` : ""}`,
      );
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="roles-page">
      <header className="roles-header">
        <div>
          <span className="roles-eyebrow">PARTEA POS · PENGATURAN AKSES</span>
          <h1>Role & Hak Akses</h1>
          <p>
            Buat role khusus, atur tingkat otoritas, dan tentukan izin setiap
            menu.
          </p>
        </div>
        <button className="roles-primary" onClick={beginCreate}>
          ＋ Tambah Role
        </button>
      </header>
      {notice && (
        <div className="roles-notice">
          {notice}
          <button onClick={() => setNotice("")}>Tutup</button>
        </div>
      )}
      {error && (
        <div className="roles-error">
          {error}
          <button onClick={() => setError("")}>Tutup</button>
        </div>
      )}
      <section className="roles-info">
        <strong>Otoritas akun Anda: {actorLevel}</strong>
        <span>
          Akun Owner/Pemilik dapat mengelola role bawahan, termasuk role bawaan
          seperti Admin, Manager Outlet, Kasir, dan Staff. Role inti Super Admin
          dan Pemilik tetap dilindungi.
        </span>
      </section>
      <section className="roles-panel">
        <div className="roles-toolbar">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama role..."
          />
          <span>{filtered.length} role</span>
        </div>
        <div className="roles-grid">
          {filtered.map((role) => (
            <article
              className={`roles-card${selected.includes(role.id) ? " is-selected" : ""}`}
              key={role.id}
            >
              <div className="roles-card-top">
                <label className="roles-select">
                  <input
                    type="checkbox"
                    checked={selected.includes(role.id)}
                    disabled={!role.can_manage}
                    onChange={() => toggleOne(role.id)}
                    aria-label={`Pilih role ${role.name}`}
                  />
                </label>
                <div className="roles-card-title">
                  <h2>{role.name}</h2>
                  <span className="roles-level">Level {role.level}</span>
                </div>
                {role.is_system && (
                  <span className="roles-system">Role bawaan</span>
                )}
              </div>
              <p>
                {role.permissions.length} hak akses · {role.users_count ?? 0}{" "}
                pengguna
              </p>
              <div className="roles-permission-preview">
                {role.permissions.slice(0, 4).map((p) => (
                  <span key={p}>{p}</span>
                ))}
                {role.permissions.length > 4 && (
                  <span>+{role.permissions.length - 4} lainnya</span>
                )}
              </div>
            </article>
          ))}
        </div>
        {!filtered.length && (
          <p className="roles-empty">Role tidak ditemukan.</p>
        )}
      </section>
      {selected.length > 0 && (
        <div
          className="roles-dynamic-island"
          role="region"
          aria-label="Aksi role terpilih"
        >
          <div className="roles-island-count">
            <span className="material-symbols-outlined">check_circle</span>
            <strong>{chosen.length}</strong>
            <span>role dipilih</span>
          </div>
          <i />
          <button
            type="button"
            onClick={() => beginEdit(chosen[0])}
            disabled={chosen.length !== 1 || busy}
          >
            <span className="material-symbols-outlined">edit</span>Edit
          </button>
          <button
            type="button"
            className="danger"
            onClick={bulkDelete}
            disabled={!chosen.length || busy}
          >
            <span className="material-symbols-outlined">delete</span>Hapus
          </button>
          <button
            type="button"
            className="roles-island-close"
            onClick={() => setSelected([])}
            aria-label="Batal pilih"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      )}
      {(editing !== null || draft !== blank) && (
        <div
          className="roles-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && close()}
        >
          <form className="roles-modal" onSubmit={save}>
            <div className="roles-modal-head">
              <div>
                <span className="roles-eyebrow">KONFIGURASI AKSES</span>
                <h2>{editing ? `Edit ${editing.name}` : "Tambah Role Baru"}</h2>
              </div>
              <button type="button" onClick={close}>
                ×
              </button>
            </div>
            <div className="roles-form-grid">
              <label>
                Nama role
                <input
                  required
                  maxLength="100"
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, name: e.target.value }))
                  }
                  placeholder="Contoh: Supervisor"
                />
              </label>
              <label>
                Tingkat otoritas
                <input
                  type="number"
                  required
                  min="1"
                  max={Math.max(1, actorLevel - 1)}
                  value={draft.level}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, level: e.target.value }))
                  }
                />
                <small>
                  Harus lebih rendah dari level akun Anda ({actorLevel}).
                </small>
              </label>
            </div>
            <div className="roles-permissions-head">
              <div>
                <h3>Hak akses menu</h3>
                <p>Pilih tindakan yang dapat dilakukan oleh role ini.</p>
              </div>
              <button
                type="button"
                className="roles-light"
                onClick={() =>
                  setDraft((d) => ({
                    ...d,
                    permissions: permissions.map((p) => p.key),
                  }))
                }
              >
                Pilih semua
              </button>
            </div>
            <div className="roles-permission-groups">
              {Object.entries(groups).map(([group, items]) => (
                <section key={group}>
                  <h4>{group}</h4>
                  <div className="roles-check-grid">
                    {Object.entries(items).map(([key, label]) => (
                      <label key={key}>
                        <input
                          type="checkbox"
                          checked={draft.permissions.includes(key)}
                          onChange={() => togglePermission(key)}
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </section>
              ))}
            </div>
            {error && <p className="roles-form-error">{error}</p>}
            <div className="roles-modal-actions">
              <button type="button" onClick={close}>
                Batal
              </button>
              <button className="roles-primary" disabled={busy}>
                {busy ? "Menyimpan..." : "Simpan Role"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
