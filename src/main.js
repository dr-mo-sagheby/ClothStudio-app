import { Store } from './store.js';
import { mountApp } from './ui/app.js';

const store = new Store();
const app = mountApp(store);
window.__clothstudio = app;
