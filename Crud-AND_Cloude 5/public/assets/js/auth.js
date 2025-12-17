// auth.js - Módulo de autenticación
const auth = {
  // Login
  async login(credentials) {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });

    const data = await response.json();

    if (data.token) {
      localStorage.setItem('token', data.token);
      return true;
    }

    throw new Error(data.error || 'Error al iniciar sesión');
  },

  // Login simple (GET para tu API actual)
  async loginSimple() {
    const response = await fetch(`${API_URL}/login`);
    const data = await response.json();

    if (data.token) {
      localStorage.setItem('token', data.token);
      return true;
    }

    throw new Error('Error al obtener token');
  },

  // Logout
  logout() {
    localStorage.removeItem('token');
    window.location.href = '/views/login.html';
  },

  // Verificar si está autenticado
  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  // Proteger página
  requireAuth() {
    if (!this.isAuthenticated()) {
      window.location.href = '/views/login.html';
    }
  },

  // Obtener datos del token decodificado
  getUser() {
    const token = getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload;
    } catch {
      return null;
    }
  }
};
