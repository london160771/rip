export const ALLOWED_JUPITER_ROUTES = [
  { method: "GET", pattern: /^\/events$/ },
  { method: "GET", pattern: /^\/markets\/[^/]+$/ },
  { method: "POST", pattern: /^\/orders$/ },
  { method: "POST", pattern: /^\/execute$/ },
  { method: "GET", pattern: /^\/orders\/status\/[^/]+$/ },
  { method: "GET", pattern: /^\/positions$/ },
  { method: "GET", pattern: /^\/history$/ },
  { method: "DELETE", pattern: /^\/positions\/[^/]+$/ },
  { method: "POST", pattern: /^\/positions\/[^/]+\/claim$/ },
];

export function isAllowedRoute(method, path) {
  return ALLOWED_JUPITER_ROUTES.some((route) => route.method === method && route.pattern.test(path));
}
