"use client";
import { useEffect, useRef } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "https://api.partea.shop/api";

export function currentUser() {
  try { return JSON.parse(localStorage.getItem("partea-user")); } catch { return null; }
}

export async function api(path, method = "GET", body) {
  const res = await fetch(`${API}/sync/${path}`, {
    method,
    headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("partea-token")}` },
    body: body && JSON.stringify(body),
  });
  if (res.status === 401) {
    localStorage.removeItem("partea-token");
    localStorage.removeItem("partea-user");
    window.location.href = "/login";
    return new Promise(() => {});
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || `API error ${res.status}`);
  return json;
}

const snapshot = (rows) => new Map(rows.map((r) => [String(r.id), JSON.stringify(r)]));

// Muat data dari server, lalu kirim setiap perubahan (tambah/ubah/hapus).
export function useSync(resource, rows, setRows) {
  const saved = useRef(null);
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    if (!resource) return;
    api(resource)
      .then(({ data }) => { saved.current = snapshot(data); setRows(data); })
      .catch((e) => alert(`Gagal memuat data: ${e.message}`));
  }, [resource, setRows]);

  useEffect(() => {
    if (!saved.current) return;
    const before = saved.current;
    const after = (saved.current = snapshot(rows));
    const send = (id, method, body) => {
      queue.current = queue.current
        .then(() => api(`${resource}/${encodeURIComponent(id)}`, method, body))
        .catch((e) => { alert(`Gagal menyimpan: ${e.message}`); window.location.reload(); });
    };
    after.forEach((json, id) => { if (before.get(id) !== json) send(id, "PUT", JSON.parse(json)); });
    before.forEach((_, id) => { if (!after.has(id)) send(id, "DELETE"); });
  }, [rows, resource]);
}
