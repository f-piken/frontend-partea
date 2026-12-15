
import { apiFetch, buildQuery } from "../lib/api";

const endpoint = "/products";

export const getProducts = (params = {}) =>
  apiFetch(`${endpoint}${buildQuery(params)}`);

export const getProduct = (id) =>
  apiFetch(`${endpoint}/${id}`);

export const createProduct = (data) =>
  apiFetch(endpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateProduct = (id, data) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteProduct = (id) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "DELETE",
  });

export const uploadProductImage = (id, file) => {
  const formData = new FormData();
  formData.append("image", file);

  return apiFetch(`${endpoint}/${id}/image`, {
    method: "POST",
    body: formData,
  });
};
