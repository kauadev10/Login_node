import { getProfile, login } from '../api.js';
import { session } from '../state.js';

export function setupAuthFeature({ form, loginView, authenticatedView, message, logoutButton, onAdmin, onLogout }) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    message.textContent = 'Entrando...';

    try {
      const result = await login(data.get('email'), data.get('senha'));
      if (!result.response.ok) {
        message.textContent = result.data.erro || 'Não foi possível entrar.';
        return;
      }

      session.token = result.data.token;
      const profileResult = await getProfile(session.token);
      if (!profileResult.response.ok) {
        logout();
        message.textContent = profileResult.data.erro || 'Não foi possível carregar o perfil.';
        return;
      }

      session.profile = profileResult.data;
      loginView.hidden = true;
      authenticatedView.hidden = false;
      message.textContent = `Olá, ${session.profile.nome}! Seu email é ${session.profile.email}.`;
      if (session.profile.role === 'admin') onAdmin();
    } catch {
      message.textContent = 'Não foi possível conectar à API.';
    }
  });

  logoutButton.addEventListener('click', () => {
    logout();
    form.reset();
    loginView.hidden = false;
    authenticatedView.hidden = true;
    message.textContent = '';
    onLogout();
  });
}

function logout() {
  session.token = null;
  session.profile = null;
}

