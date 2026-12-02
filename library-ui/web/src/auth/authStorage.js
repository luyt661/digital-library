import {
  AUTH_TOKEN_KEY,
  AUTH_ROLE_KEY,
  AUTH_USER_KEY,
  normalizeRole,
} from "./authConstants";

export function getAccessToken() {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token || token === "undefined" || token === "null") return null;
    return token;
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw || raw === "undefined" || raw === "null") return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getRole() {
  try {
    const role = localStorage.getItem(AUTH_ROLE_KEY);
    if (!role || role === "undefined" || role === "null") return null;
    return normalizeRole(role) || null;
  } catch {
    return null;
  }
}

export function saveAuth(authResponse) {
  try {
    const role = normalizeRole(authResponse.role ?? authResponse.user?.role);
    const token = authResponse.token || authResponse.accessToken;
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(AUTH_ROLE_KEY, role);
    localStorage.setItem(
      AUTH_USER_KEY,
      JSON.stringify({ ...authResponse.user, role }),
    );
  } catch {
    // storage unavailable
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_ROLE_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // storage unavailable
  }
}
