import { setupAdminFeature } from './features/admin.js';
import { setupAuthFeature } from './features/auth.js';

setupAuthFeature({
  form: document.querySelector('#login-form'),
  message: document.querySelector('#mensagem')
});

