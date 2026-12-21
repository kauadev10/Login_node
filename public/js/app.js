import { setupAdminFeature } from './features/admin.js';
import { setupAuthFeature } from './features/auth.js';

const adminFeature = setupAdminFeature({
  panel: document.querySelector('#admin-panel'),
  refreshButton: document.querySelector('#refresh-users'),
  message: document.querySelector('#admin-message'),
  usersList: document.querySelector('#users-list')
});

setupAuthFeature({
  form: document.querySelector('#login-form'),
  loginView: document.querySelector('#login-view'),
  authenticatedView: document.querySelector('#authenticated-view'),
  message: document.querySelector('#mensagem'),
  logoutButton: document.querySelector('#logout-button'),
  onAdmin: adminFeature.show,
  onLogout: adminFeature.hide
});

