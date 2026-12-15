
import { apiFetch, buildQuery } from "../lib/api";

const endpoint = "/outlets";

export const getOutlets = (params = {}) =>
  apiFetch(`${endpoint}${buildQuery(params)}`);

export const getOutlet = (id) =>
  apiFetch(`${endpoint}/${id}`);

export const createOutlet = (data) =>
  apiFetch(endpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateOutlet = (id, data) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteOutlet = (id) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "DELETE",
  });
