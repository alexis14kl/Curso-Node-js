// controllers/auth.controller.js - Controlador de autenticación
const authService = require('../services/auth.service');

// POST /auth/registro
const registro = async (req, res) => {
  try {
    const { nombre, correo, clave } = req.body;

    // Validaciones básicas
    if (!nombre || !correo || !clave) {
      return res.status(400).json({
        error: 'Todos los campos son requeridos (nombre, correo, clave)'
      });
    }

    if (clave.length < 4) {
      return res.status(400).json({
        error: 'La clave debe tener al menos 4 caracteres'
      });
    }

    const usuario = await authService.registrar({ nombre, correo, clave });

    res.status(201).json({
      mensaje: 'Usuario registrado exitosamente',
      usuario
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// POST /auth/login
const login = async (req, res) => {
  try {
    const { correo, clave } = req.body;

    // Validaciones
    if (!correo || !clave) {
      return res.status(400).json({
        error: 'Correo y clave son requeridos'
      });
    }

    const resultado = await authService.login(correo, clave);

    res.json({
      mensaje: 'Login exitoso',
      token: resultado.token,
      usuario: resultado.usuario
    });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
};

// GET /auth/perfil (ruta protegida para verificar token)
const perfil = async (req, res) => {
  // req.usuario viene del middleware validarToken
  res.json({
    mensaje: 'Token válido',
    usuario: req.usuario
  });
};

module.exports = {
  registro,
  login,
  perfil
};
