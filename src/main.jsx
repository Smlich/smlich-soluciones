import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

const el = document.getElementById('root');
const tree = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (el.firstElementChild) {
  hydrateRoot(el, tree);
} else {
  createRoot(el).render(tree);
}
