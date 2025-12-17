// routes/index.js - Agrupa todas las rutas
const express = require("express");
const router = express.Router();

const usuarioRoutes = require("./usuario.routes");

// Registrar rutas
router.use("/usuarios", usuarioRoutes);

module.exports = router;
