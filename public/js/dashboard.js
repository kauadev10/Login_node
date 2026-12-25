import { getProfile, logout, refreshAccessToken } from './api.js';
import { setupAdminFeature } from './features/admin.js';
import { animateEntrance } from './motion.js';
import { session } from './state.js';

const profileMessage = document.querySelector('#profile-message');
const logoutButton = document.querySelector('#logout-button');
const adminFeature = setupAdminFeature({
  panel: document.querySelector('#admin-panel'),
  refreshButton: document.querySelector('#refresh-users'),
  searchForm: document.querySelector('#user-search-form'),
  searchInput: document.querySelector('#user-search'),
  roleFilter: document.querySelector('#role-filter'),
  sortField: document.querySelector('#sort-field'),
  sortDirection: document.querySelector('#sort-direction'),
  previousButton: document.querySelector('#previous-page'),
  nextButton: document.querySelector('#next-page'),
  pageLabel: document.querySelector('#page-label'),
  message: document.querySelector('#admin-message'),
  usersList: document.querySelector('#users-list'),
  summary: {
    total: document.querySelector('#summary-total'),
    admins: document.querySelector('#summary-admins'),
    recent: document.querySelector('#summary-recent')
  },
  deleteDialog: document.querySelector('#delete-confirmation')
});

logoutButton.addEventListener('click', async () => {
  try {
    const result = await logout();
    if (!result.response.ok) {
      profileMessage.textContent = result.data.erro || 'Não foi possível encerrar a sessão.';
      return;
    }

    clearSession();
    window.location.replace('/');
  } catch {
    profileMessage.textContent = 'Não foi possível conectar à API para encerrar a sessão.';
  }
});

window.addEventListener('auth:expired', () => {
  clearSession();
  window.location.replace('/');
});

void loadProfile();

async function loadProfile() {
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
    animateEntrance(document.querySelector('.dashboard-header'));

    if (result.data.role === 'admin') {
      adminFeature.show();
    }
  } catch {
    profileMessage.textContent = 'Não foi possível carregar seu perfil.';
  }
}

function clearSession() {
  session.token = null;
  session.tokenExpiresAt = 0;
  session.profile = null;
}
