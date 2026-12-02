export const AUTH_TOKEN_KEY = "accessToken";
export const AUTH_ROLE_KEY = "role";
export const AUTH_USER_KEY = "user";

export const ROLES = Object.freeze({
  MEMBER: "MEMBER",
  LIBRARIAN: "LIBRARIAN",
  ADMIN: "ADMIN",
});

export function normalizeRole(role) {
  if (typeof role !== "string") return "";
  const normalized = role.trim().toUpperCase();
  return normalized.startsWith("ROLE_") ? normalized.substring(5) : normalized;
}

export function getLandingPath(role) {
  const normalizedRole = normalizeRole(role);
  if (normalizedRole === ROLES.ADMIN || normalizedRole === ROLES.LIBRARIAN) {
    return "/dashboard";
  }
  if (normalizedRole === ROLES.MEMBER) {
    return "/home";
  }
  return "/403";
}
