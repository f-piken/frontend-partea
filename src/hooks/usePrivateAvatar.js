"use client";
import { useEffect, useState } from "react";
import { apiFetch, API_BASE_URL } from "../lib/api";

export function usePrivateAvatar(user) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let objectUrl = "";
    let active = true;
    if (!user?.avatar_url && !user?.avatar_path) { setSrc(""); return; }
    const token = localStorage.getItem("partea-token");
    fetch(`${API_BASE_URL}/profile/avatar`, { headers: { Accept: "image/*", Authorization: `Bearer ${token || ""}` }, cache: "no-store" })
      .then((response) => { if (!response.ok) throw new Error("Foto profil tidak tersedia"); return response.blob(); })
      .then((blob) => { if (active) { objectUrl = URL.createObjectURL(blob); setSrc(objectUrl); } })
      .catch(() => { if (active) setSrc(""); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [user?.avatar_url, user?.avatar_path, user?.avatar_version]);
  return src;
}
