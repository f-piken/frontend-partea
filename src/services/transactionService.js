
import { apiFetch, buildQuery } from "../lib/api";

const endpoint = "/transactions";

export const getTransactions = (params = {}) =>
  apiFetch(`${endpoint}${buildQuery(params)}`);

export const getTransaction = (id) =>
  apiFetch(`${endpoint}/${id}`);

export const createTransaction = (data) =>
  apiFetch(endpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateTransaction = (id, data) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const cancelTransaction = (id, data = {}) =>
  apiFetch(`${endpoint}/${id}/cancel`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const getTransactionReceipt = (id) =>
  apiFetch(`${endpoint}/${id}/receipt`);
