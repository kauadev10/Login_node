import { setupAuthFeature } from './features/auth.js';
import { animateEntrance } from './motion.js';

animateEntrance(document.querySelector('#login-view'));
setupAuthFeature({
  form: document.querySelector('#login-form'),
  message: document.querySelector('#message')
});

