const BASE = import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1";
const ACCESS = "roommate_access";
const REFRESH = "roommate_refresh";

export function saveTokens({ accessToken, refreshToken }) {
  localStorage.setItem(ACCESS, accessToken);
  localStorage.setItem(REFRESH, refreshToken);
  localStorage.setItem("roommate_session", "1");
}

export function clearSession() {
  [ACCESS, REFRESH, "roommate_session"].forEach((k) => localStorage.removeItem(k));
}

async function send(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = localStorage.getItem(ACCESS); 
    if (token && !/^\/auth\/(login|register|refresh|logout|verify-email|resend-verification|forgot-password|reset-password)$/.test(path)) {
    headers.Authorization = `Bearer ${token}`;
  }
  const isForm = body instanceof FormData;
  if (body && !isForm) headers["Content-Type"] = "application/json";

  try {
    return await fetch(BASE + path, {
      method,
      headers,
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }
}

let refreshing = null; 

function refreshTokens() {
  refreshing ??= (async () => {
    const refreshToken = localStorage.getItem(REFRESH);
    if (!refreshToken) return false;
    const res = await send("/auth/refresh", { method: "POST", body: { refreshToken } });
    if (!res.ok) return false;
    saveTokens((await res.json()).data);
    return true;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

export async function api(path, options) {
  let res = await send(path, options);

  if (res.status === 401 && !path.startsWith("/auth/login")) {
    if (await refreshTokens()) {
      res = await send(path, options);
    } else {
      clearSession();
      window.location.assign("/login");
    }
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const fieldError = json?.data && Object.values(json.data)[0];
    throw new Error(fieldError || json?.message || `Request failed (${res.status})`);
  }
  return json?.data;
}