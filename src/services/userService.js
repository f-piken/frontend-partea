
import { apiFetch, buildQuery } from "../lib/api";

const endpoint = "/users";
const roleEndpoint = "/roles";
const permissionEndpoint = "/permissions";

export const getUsers = (params = {}) =>
  apiFetch(`${endpoint}${buildQuery(params)}`);

export const getUser = (id) =>
  apiFetch(`${endpoint}/${id}`);

export const createUser = (data) =>
  apiFetch(endpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateUser = (id, data) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteUser = (id) =>
  apiFetch(`${endpoint}/${id}`, {
    method: "DELETE",
  });

// Roles

export const getRoles = (params = {}) =>
  apiFetch(`${roleEndpoint}${buildQuery(params)}`);

export const createRole = (data) =>
  apiFetch(roleEndpoint, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateRole = (id, data) =>
  apiFetch(`${roleEndpoint}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteRole = (id) =>
  apiFetch(`${roleEndpoint}/${id}`, {
    method: "DELETE",
  });

// Permissions

export const getPermissions = () =>
  apiFetch(permissionEndpoint);
