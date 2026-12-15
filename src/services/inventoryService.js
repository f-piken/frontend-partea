
import { apiFetch, buildQuery } from "../lib/api";

const endpoint = "/inventories";

export const getInventories = (params = {}) =>
  apiFetch(`${endpoint}${buildQuery(params)}`);

export const getInventory = (id) =>
  apiFetch(`${endpoint}/${id}`);

export const createInventory = (data) =>
  apiFetch(endpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateInventory = (id, data) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteInventory = (id) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "DELETE",
  });

export const adjustStock = (data) =>
  apiFetch(`${endpoint}/adjust`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getStockMovements = (params = {}) =>
  apiFetch(`/stock-movements${buildQuery(params)}`);
