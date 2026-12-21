async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

export async function login(email, senha) {
  const response = await fetch('/user/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, senha })
  });
  return parseResponse(response);
}

export async function getProfile(token) {
  const response = await fetch('/user/me', { headers: { Authorization: `Bearer ${token}` } });
  return parseResponse(response);
}

export async function getUsers(token) {
  const response = await fetch('/admin/users', { headers: { Authorization: `Bearer ${token}` } });
  return parseResponse(response);
}

export async function deleteUser(token, userId) {
  const response = await fetch(`/admin/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  return parseResponse(response);
}

