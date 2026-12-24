import { session } from './state.js';

let refreshInProgress;

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

async function performAccessTokenRefresh() {
  const hadSession = Boolean(session.token || session.profile);
  const result = await parseResponse(await fetch('/user/auth/refresh', {
    method: 'POST',
    credentials: 'same-origin'
  }));

  if (!result.response.ok) {
    session.token = null;
    session.tokenExpiresAt = 0;
    session.profile = null;
    if (hadSession) window.dispatchEvent(new Event('auth:expired'));
    return false;
  }

  session.token = result.data.token;
  session.tokenExpiresAt = Date.now() + result.data.expiresIn * 1000;
  return true;
}

export function refreshAccessToken() {
  if (!refreshInProgress) {
    refreshInProgress = performAccessTokenRefresh().finally(() => {
      refreshInProgress = null;
    });
  }

  return refreshInProgress;
}

async function authorizedRequest(url, options = {}) {
  if (!session.token || session.tokenExpiresAt <= Date.now() + 30_000) {
    await refreshAccessToken();
  }

  const send = () => fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      ...(session.token ? { Authorization: `Bearer ${session.token}` } : {})
    }
  });

  const tokenUsed = session.token;
  let response = await send();
  const tokenExpired = tokenUsed && session.tokenExpiresAt <= Date.now();
  if (
    tokenUsed &&
    (response.status === 401 || (response.status === 404 && tokenExpired)) &&
    await refreshAccessToken()
  ) {
    response = await send();
  }

  return parseResponse(response);
}

export async function login(email, password) {
  const response = await fetch('/user/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ email, senha: password })
  });
  return parseResponse(response);
}

export async function getProfile() {
  return authorizedRequest('/user/me');
}

export async function getAdminSummary() {
  return authorizedRequest('/admin/summary');
}

export async function getUsers(filters) {
  const query = new URLSearchParams({
    q: filters.query,
    role: filters.role,
    page: String(filters.page),
    limit: String(filters.limit),
    sort: filters.sort,
    direction: filters.direction
  });
  return authorizedRequest(`/admin/users?${query}`);
}

export async function deleteUser(userId) {
  return authorizedRequest(`/admin/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE'
  });
}

export async function logout() {
  return parseResponse(await fetch('/user/auth/logout', {
    method: 'POST',
    credentials: 'same-origin'
  }));
}

