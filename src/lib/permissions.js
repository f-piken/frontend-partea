// Izin yang dibutuhkan tiap halaman. Halaman yang tidak tercantum boleh dibuka semua petugas.
export const PAGE_PERMISSIONS = {
  "/dashboard": "dashboard.view",
  "/transaction": "transactions.create",
  "/transactions": "transactions.view",
  "/expenses": "expenses.manage",
  "/menu": "menus.manage",
  "/categories": "categories.manage",
  "/units": "units.manage",
  "/inventory": "inventory.manage",
  "/reports": "reports.view",
  "/logs": "logs.view",
  "/outlets": "outlets.manage",
  "/users": "users.manage",
  "/roles": "users.manage",
  "/settings": "settings.manage",
};

export const canOpen = (user, path) => !PAGE_PERMISSIONS[path] || Boolean(user?.permissions?.includes(PAGE_PERMISSIONS[path]));
