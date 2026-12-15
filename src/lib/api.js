
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.partea.shop/api";
const API_URL = API_BASE_URL;

export async function apiFetch(endpoint, options = {}) {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL belum dikonfigurasi.");
  }

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("partea-token")
      : null;

  const headers = {
    Accept: "application/json",
    ...options.headers,
  };

  if (!(options.body instanceof FormData) && options.body) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      result.message || `Request gagal (${response.status})`
    );

    error.status = response.status;
    error.errors = result.errors || null;

    throw error;
  }

  return result;
}

export function buildQuery(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });

  const result = query.toString();
  return result ? `?${result}` : "";
}
