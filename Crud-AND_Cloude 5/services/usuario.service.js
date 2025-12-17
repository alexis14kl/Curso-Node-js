// services/usuario.service.js
const AppDataSource = require("../data-source");
const Usuario = require("../entities/Usuario");

const usuarioRepo = () => AppDataSource.getRepository(Usuario);

// Listar todos los usuarios
const listar = async () => {
  return await usuarioRepo().find({
    order: { createdAt: "DESC" },
  });
};

// Obtener usuario por ID
const obtenerPorId = async (id) => {
  return await usuarioRepo().findOneBy({ id: parseInt(id) });
};

// Obtener usuario por correo
const obtenerPorCorreo = async (correo) => {
  return await usuarioRepo().findOneBy({ correo });
};

// Crear nuevo usuario
const crear = async (datos) => {
  // Verificar si el correo ya existe
  const existe = await obtenerPorCorreo(datos.correo);
  if (existe) {
    throw new Error("El correo ya está registrado");
  }

  const usuario = usuarioRepo().create(datos);
  return await usuarioRepo().save(usuario);
};

// Actualizar usuario
const actualizar = async (id, datos) => {
  const usuario = await obtenerPorId(id);
  if (!usuario) {
    return null;
  }

  // Si intenta cambiar el correo, verificar que no exista
  if (datos.correo && datos.correo !== usuario.correo) {
    const existe = await obtenerPorCorreo(datos.correo);
    if (existe) {
      throw new Error("El correo ya está registrado");
    }
  }

  usuarioRepo().merge(usuario, datos);
  return await usuarioRepo().save(usuario);
};

// Eliminar usuario
const eliminar = async (id) => {
  const usuario = await obtenerPorId(id);
  if (!usuario) {
    return null;
  }

  await usuarioRepo().remove(usuario);
  return true;
};

module.exports = {
  listar,
  obtenerPorId,
  obtenerPorCorreo,
  crear,
  actualizar,
  eliminar,
};
