
import { apiFetch } from "../lib/api";

export const login = async (credentials) => {
  const result = await apiFetch("/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

  if (result.token) {
    localStorage.setItem("partea-token", result.token);
  }

  return result;
};

export const logout = async () => {
  try {
    await apiFetch("/logout", {
      method: "POST",
    });
  } finally {
    localStorage.removeItem("partea-token");
  }
};

export const getCurrentUser = () =>
  apiFetch("/user");
