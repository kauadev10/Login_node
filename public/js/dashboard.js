import { getProfile, logout, refreshAccessToken } from './api.js';
import { setupAdminFeature } from './features/admin.js';
import { session } from './state.js';

const profileMessage = document.querySelector('#profile-message');
const logoutButton = document.querySelector('#logout-button');
const adminFeature = setupAdminFeature({
  panel: document.querySelector('#admin-panel'),
  refreshButton: document.querySelector('#refresh-users'),
  message: document.querySelector('#admin-message'),
  usersList: document.querySelector('#users-list')
});

logoutButton.addEventListener('click', async () => {
  try {
    const result = await logout();
    if (!result.response.ok) {
      profileMessage.textContent = result.data.erro || 'Não foi possível encerrar a sessão.';
      return;
    }

    limparSessao();
    window.location.replace('/');
  } catch {
    profileMessage.textContent = 'Não foi possível conectar à API para encerrar a sessão.';
  }
});

window.addEventListener('auth:expired', () => {
  limparSessao();
  window.location.replace('/');
});

void carregarPerfil();

async function carregarPerfil() {
  try {
    if (!await refreshAccessToken()) {
      window.location.replace('/');
      return;
    }

    const result = await getProfile();
    if (!result.response.ok) {
      window.location.replace('/');
      return;
    }

    session.profile = result.data;
    profileMessage.textContent = `Olá, ${result.data.nome}! Seu email é ${result.data.email}.`;

    if (result.data.role === 'admin') {
      adminFeature.show();
    }
  } catch {
    profileMessage.textContent = 'Não foi possível carregar seu perfil.';
  }
}

function limparSessao() {
  session.token = null;
  session.tokenExpiresAt = 0;
  session.profile = null;
}
