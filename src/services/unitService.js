
import { apiFetch, buildQuery } from "../lib/api";

const endpoint = "/units";

export const getUnits = (params = {}) =>
  apiFetch(`${endpoint}${buildQuery(params)}`);

export const getUnit = (id) =>
  apiFetch(`${endpoint}/${id}`);

export const createUnit = (data) =>
  apiFetch(endpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateUnit = (id, data) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteUnit = (id) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "DELETE",
  });
