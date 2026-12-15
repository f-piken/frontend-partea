
import { apiFetch, buildQuery } from "../lib/api";

const endpoint = "/expenses";
const categoryEndpoint = "/expense-categories";

export const getExpenses = (params = {}) =>
  apiFetch(`${endpoint}${buildQuery(params)}`);

export const getExpense = (id) =>
  apiFetch(`${endpoint}/${id}`);

export const createExpense = (data) =>
  apiFetch(endpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateExpense = (id, data) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteExpense = (id) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "DELETE",
  });

// Kategori pengeluaran

export const getExpenseCategories = (params = {}) =>
  apiFetch(`${categoryEndpoint}${buildQuery(params)}`);

export const createExpenseCategory = (data) =>
  apiFetch(categoryEndpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateExpenseCategory = (id, data) =>
  apiFetch(`${categoryEndpoint}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteExpenseCategory = (id) =>
  apiFetch(`${categoryEndpoint}/${id}`, {
    method: "DELETE",
  });
