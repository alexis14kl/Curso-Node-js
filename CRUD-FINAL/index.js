// index.js - Servidor principal
require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();
const AppDataSource = require('./data-source');

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS para desarrollo
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// No mostrar la tecnología
app.disable('x-powered-by');

// Archivos estáticos
app.use('/assets', express.static(path.join(__dirname, 'public/assets')));
app.use('/views', express.static(path.join(__dirname, 'views')));

// Rutas de la API
const authRoutes = require('./routes/auth.routes');
const apiRoutes = require('./routes');
const jkanimeRoutes = require('./routes/jkanime.routes');

app.use('/auth', authRoutes);      // /auth/login, /auth/registro
app.use('/api', apiRoutes);        // /api/usuarios
app.use('/jkanime', jkanimeRoutes); // /jkanime/catalogo, /jkanime/anime/:slug, /jkanime/episodio/:slug/:numero

// Redirigir raíz al login
app.get('/', (req, res) => {
  res.redirect('/views/login.html');
});

// Inicializar BD y servidor
AppDataSource.initialize()
  .then(() => {
    console.log('DB conectada');

    const PORT = process.env.PORT ?? 1234;
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
      console.log(`Login: http://localhost:${PORT}/views/login.html`);
    });
  })
  .catch(err => console.error('Error al conectar DB:', err));
