// routes/usuario.routes.js
const express = require("express");
const router = express.Router();
const controller = require("../controllers/usuario.controller");
const validarToken = require("../validToken");

// Todas las rutas de usuarios requieren autenticación
router.use(validarToken);

// CRUD de usuarios
router.get("/", controller.listar);
router.get("/:id", controller.obtener);
router.post("/", controller.crear);
router.put("/:id", controller.actualizar);
router.delete("/:id", controller.eliminar);

module.exports = router;
