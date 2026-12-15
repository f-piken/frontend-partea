"use client";
import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../../lib/api";
import "./users.css";
const empty = {
  name: "",
  username: "",
  email: "",
  password: "",
  password_confirmation: "",
  role: "",
  outlet: "",
  is_active: true,
};
export default function UserManager() {
  const [rows, setRows] = useState([]),
    [roles, setRoles] = useState([]),
    [outlets, setOutlets] = useState([]),
    [draft, setDraft] = useState(empty),
    [editing, setEditing] = useState(null),
    [query, setQuery] = useState(""),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [selected, setSelected] = useState([]);
  async function load() {
    try {
      const r = await apiFetch("/users");
      setRows(r.data || []);
      setRoles(r.roles || []);
      setOutlets(r.outlets || []);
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
      rows.filter((u) =>
        [u.name, u.username, u.email, u.role, u.outlet, u.status]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [rows, query],
  );
  const manageable = filtered.filter((u) => u.can_manage),
    allSelected =
      manageable.length > 0 && manageable.every((u) => selected.includes(u.id));
  function toggleOne(id) {
    setSelected((v) =>
      v.includes(id) ? v.filter((x) => x !== id) : [...v, id],
    );
  }
  function toggleAll() {
    setSelected((v) =>
      allSelected
        ? v.filter((id) => !manageable.some((u) => u.id === id))
        : [...new Set([...v, ...manageable.map((u) => u.id)])],
    );
  }
  function startCreate() {
    setEditing(null);
    setDraft({ ...empty, role: roles[0] || "", outlet: outlets[0] || "" });
    setError("");
    setNotice("");
  }
  function startEdit(u) {
    if (!u.can_manage) return;
    setEditing(u);
    setDraft({ ...empty, ...u, password: "", password_confirmation: "" });
    setError("");
    setNotice("");
  }
  function close() {
    setEditing(null);
    setDraft(empty);
    setError("");
  }
  function change(k, v) {
    setDraft((d) => ({ ...d, [k]: v }));
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = { ...draft };
      if (!payload.password) {
        delete payload.password;
        delete payload.password_confirmation;
      }
      if (editing) {
        await apiFetch(`/users/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/users", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      close();
      setNotice(
        editing
          ? "Data pengguna diperbarui."
          : "Pengguna baru berhasil dibuat.",
      );
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function toggle(u) {
    if (!u.can_manage) return;
    setBusy(true);
    try {
      await apiFetch(`/users/${u.id}`, {
        method: "PUT",
        body: JSON.stringify({ is_active: !u.is_active }),
      });
      setNotice(`Akun ${u.is_active ? "dinonaktifkan" : "diaktifkan"}.`);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function bulkDelete() {
    const targets = rows.filter((u) => selected.includes(u.id) && u.can_manage);
    if (!targets.length) return;
    if (!confirm(`Hapus ${targets.length} pengguna terpilih?`)) return;
    setBusy(true);
    try {
      const results = await Promise.allSettled(
        targets.map((u) => apiFetch(`/users/${u.id}`, { method: "DELETE" })),
      );
      const failed = results.filter((x) => x.status === "rejected").length;
      setNotice(
        failed
          ? `${targets.length - failed} pengguna dihapus; ${failed} gagal karena batasan akses.`
          : `${targets.length} pengguna berhasil dihapus.`,
      );
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function bulkToggle(active) {
    const targets = rows.filter(
      (u) => selected.includes(u.id) && u.can_manage && u.is_active !== active,
    );
    if (!targets.length) return;
    setBusy(true);
    try {
      const results = await Promise.allSettled(
        targets.map((u) =>
          apiFetch(`/users/${u.id}`, {
            method: "PUT",
            body: JSON.stringify({ is_active: active }),
          }),
        ),
      );
      const failed = results.filter((x) => x.status === "rejected").length;
      setNotice(
        failed
          ? `${targets.length - failed} akun diperbarui; ${failed} gagal.`
          : `${targets.length} akun berhasil ${active ? "diaktifkan" : "dinonaktifkan"}.`,
      );
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const chosen = rows.filter((u) => selected.includes(u.id) && u.can_manage);
  return (
    <main className="users-page">
      <header className="users-header">
        <div>
          <span className="users-eyebrow">PARTEA POS · PENGATURAN</span>
          <h1>Pengguna & Hak Akses</h1>
          <p>Kelola akun, kata sandi, role, dan status akses pengguna.</p>
        </div>
        <button
          className="users-primary"
          onClick={startCreate}
          disabled={!roles.length}
        >
          ＋ Tambah Pengguna
        </button>
      </header>
      {notice && (
        <div className="users-notice">
          {notice}
          <button onClick={() => setNotice("")}>Tutup</button>
        </div>
      )}
      {error && (
        <div className="users-error">
          {error}
          <button onClick={() => setError("")}>Tutup</button>
        </div>
      )}
      <section className="users-panel">
        <div className="users-toolbar">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, username, role..."
          />
          <span>{filtered.length} pengguna</span>
        </div>
        <div className="users-table-wrap">
          <table>
            <thead>
              <tr>
                <th className="users-select-cell">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    aria-label="Pilih semua pengguna yang dapat dikelola"
                  />
                </th>
                <th>Pengguna</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Outlet</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr
                  key={u.id}
                  className={selected.includes(u.id) ? "is-selected" : ""}
                >
                  <td className="users-select-cell">
                    <input
                      type="checkbox"
                      checked={selected.includes(u.id)}
                      disabled={!u.can_manage}
                      onChange={() => toggleOne(u.id)}
                      aria-label={`Pilih ${u.name}`}
                    />
                  </td>
                  <td>
                    <strong>{u.name}</strong>
                  </td>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="users-role">{u.role}</span>
                  </td>
                  <td>{u.outlet}</td>
                  <td>
                    <span
                      className={`users-status ${u.is_active ? "active" : "inactive"}`}
                    >
                      {u.status}
                    </span>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan="8" className="users-empty">
                    Tidak ada pengguna ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="users-hint">
          Akun dengan otoritas setara atau lebih tinggi tidak dapat dikelola.
          Pilih beberapa akun untuk menjalankan aksi massal.
        </p>
      </section>
      {selected.length > 0 && (
        <div
          className="users-dynamic-island"
          role="region"
          aria-label="Aksi pengguna terpilih"
        >
          <div className="users-island-count">
            <span className="material-symbols-outlined">check_circle</span>
            <strong>{chosen.length}</strong>
            <span>pengguna dipilih</span>
          </div>
          <i />
          <button
            type="button"
            onClick={() => startEdit(chosen[0])}
            disabled={chosen.length !== 1 || busy}
          >
            <span className="material-symbols-outlined">edit</span>Edit
          </button>
          <button
            type="button"
            onClick={() => bulkToggle(true)}
            disabled={!chosen.some((u) => !u.is_active) || busy}
          >
            <span className="material-symbols-outlined">toggle_on</span>Aktifkan
          </button>
          <button
            type="button"
            onClick={() => bulkToggle(false)}
            disabled={!chosen.some((u) => u.is_active) || busy}
          >
            <span className="material-symbols-outlined">toggle_off</span>
            Nonaktifkan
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
            className="users-island-close"
            onClick={() => setSelected([])}
            aria-label="Batal pilih"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      )}
      {(editing !== null || draft !== empty) && (
        <div
          className="users-modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && close()}
        >
          <form className="users-modal" onSubmit={save}>
            <div className="users-modal-head">
              <div>
                <span className="users-eyebrow">MANAJEMEN AKUN</span>
                <h2>{editing ? "Edit Pengguna" : "Tambah Pengguna"}</h2>
              </div>
              <button type="button" onClick={close}>
                ×
              </button>
            </div>
            <div className="users-form-grid">
              <label>
                Nama lengkap
                <input
                  required
                  value={draft.name}
                  onChange={(e) => change("name", e.target.value)}
                />
              </label>
              <label>
                Username
                <input
                  required
                  autoComplete="username"
                  value={draft.username}
                  onChange={(e) => change("username", e.target.value)}
                />
              </label>
              <label>
                Email
                <input
                  required
                  type="email"
                  value={draft.email}
                  onChange={(e) => change("email", e.target.value)}
                />
              </label>
              <label>
                Outlet
                <select
                  required
                  value={draft.outlet}
                  onChange={(e) => change("outlet", e.target.value)}
                >
                  {outlets.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
              <label>
                Role
                <select
                  required
                  value={draft.role}
                  onChange={(e) => change("role", e.target.value)}
                >
                  {roles.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
              <label className="users-check-label">
                <input
                  type="checkbox"
                  checked={!!draft.is_active}
                  onChange={(e) => change("is_active", e.target.checked)}
                />{" "}
                Akun aktif
              </label>
              <label>
                {editing ? "Password baru (opsional)" : "Password"}
                <input
                  required={!editing}
                  type="password"
                  minLength="8"
                  autoComplete="new-password"
                  value={draft.password}
                  onChange={(e) => change("password", e.target.value)}
                  placeholder={
                    editing
                      ? "Kosongkan jika tidak diubah"
                      : "Minimal 8 karakter"
                  }
                />
              </label>
              <label>
                Konfirmasi password
                <input
                  required={!editing && !!draft.password}
                  type="password"
                  autoComplete="new-password"
                  value={draft.password_confirmation}
                  onChange={(e) =>
                    change("password_confirmation", e.target.value)
                  }
                />
              </label>
            </div>
            {error && <p className="users-form-error">{error}</p>}
            <div className="users-modal-actions">
              <button type="button" onClick={close}>
                Batal
              </button>
              <button className="users-primary" disabled={busy}>
                {busy ? "Menyimpan..." : "Simpan Pengguna"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
