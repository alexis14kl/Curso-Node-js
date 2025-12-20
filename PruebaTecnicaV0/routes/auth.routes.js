// routes/auth.routes.js - Rutas de autenticación
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const validarToken = require('../validToken');

// Rutas públicas
router.post('/registro', authController.registro);
router.post('/login', authController.login);

// Ruta protegida (para verificar token)
router.get('/perfil', validarToken, authController.perfil);

module.exports = router;
