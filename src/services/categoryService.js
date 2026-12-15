
import { apiFetch, buildQuery } from "../lib/api";

const endpoint = "/categories";

export const getCategories = (params = {}) =>
  apiFetch(`${endpoint}${buildQuery(params)}`);

export const getCategory = (id) =>
  apiFetch(`${endpoint}/${id}`);

export const createCategory = (data) =>
  apiFetch(endpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateCategory = (id, data) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteCategory = (id) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "DELETE",
  });
