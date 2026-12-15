
import { apiFetch, buildQuery } from "../lib/api";

export const getSalesReport = (params = {}) =>
  apiFetch(`/reports/sales${buildQuery(params)}`);

export const getExpenseReport = (params = {}) =>
  apiFetch(`/reports/expenses${buildQuery(params)}`);

export const getInventoryReport = (params = {}) =>
  apiFetch(`/reports/inventory${buildQuery(params)}`);

export const getDashboardReport = (params = {}) =>
  apiFetch(`/reports/dashboard${buildQuery(params)}`);
