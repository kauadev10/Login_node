import { login, refreshAccessToken } from '../api.js';

export function setupAuthFeature({ form, message }) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    message.textContent = 'Entrando...';

    try {
      const result = await login(data.get('email'), data.get('password'));
      if (!result.response.ok) {
        message.textContent = result.data.erro || 'Não foi possível entrar.';
        return;
      }

      window.location.assign('/dashboard');
    } catch {
      message.textContent = 'Não foi possível conectar à API.';
    }
  });

  void restoreSession();

  async function restoreSession() {
    try {
      if (await refreshAccessToken()) window.location.replace('/dashboard');
    } catch {
      message.textContent = 'Não foi possível verificar sua sessão.';
    }
  }
}

