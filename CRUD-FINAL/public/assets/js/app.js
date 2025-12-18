// app.js - Inicialización y utilidades
document.addEventListener('DOMContentLoaded', () => {
  // Verificar autenticación en páginas protegidas
  const isLoginPage = window.location.pathname.includes('login');

  if (!isLoginPage && typeof auth !== 'undefined') {
    auth.requireAuth();
  }

  // Logout button
  const btnLogout = document.getElementById('btn-logout');
  if (btnLogout) {
    btnLogout.addEventListener('click', () => auth.logout());
  }
});

// Toast notifications
const toast = {
  container: null,

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = 'success') {
    this.init();

    const toastEl = document.createElement('div');
    toastEl.className = `toast toast--${type}`;
    toastEl.textContent = message;

    this.container.appendChild(toastEl);

    setTimeout(() => {
      toastEl.remove();
    }, 3000);
  },

  success(message) { this.show(message, 'success'); },
  error(message) { this.show(message, 'error'); },
  warning(message) { this.show(message, 'warning'); }
};

// Modal helper
const modal = {
  open(modalId) {
    document.getElementById(modalId)?.classList.add('active');
  },

  close(modalId) {
    document.getElementById(modalId)?.classList.remove('active');
  }
};

// Loading helper
const loading = {
  show(elementId) {
    document.getElementById(elementId)?.classList.remove('hidden');
  },

  hide(elementId) {
    document.getElementById(elementId)?.classList.add('hidden');
  }
};
