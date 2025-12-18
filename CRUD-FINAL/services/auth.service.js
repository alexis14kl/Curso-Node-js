// services/auth.service.js - Servicio de autenticación
const jwt = require('jsonwebtoken');
const AppDataSource = require('../data-source');
const Usuario = require('../entities/Usuario');

const usuarioRepo = () => AppDataSource.getRepository(Usuario);

// Registrar nuevo usuario
const registrar = async (datos) => {
  const { nombre, correo, clave } = datos;

  // Verificar si el correo ya existe
  const existe = await usuarioRepo().findOneBy({ correo });
  if (existe) {
    throw new Error('El correo ya está registrado');
  }

  // Crear usuario (en producción deberías hashear la clave con bcrypt)
  const usuario = usuarioRepo().create({
    nombre,
    correo,
    clave, // TODO: En producción usar bcrypt.hashSync(clave, 10)
  });

  await usuarioRepo().save(usuario);

  // Retornar sin la clave
  const { clave: _, ...usuarioSinClave } = usuario;
  return usuarioSinClave;
};

// Login - verificar credenciales y generar token
const login = async (correo, clave) => {
  // Buscar usuario por correo
  const usuario = await usuarioRepo().findOneBy({ correo });

  if (!usuario) {
    throw new Error('Credenciales inválidas');
  }

  // Verificar clave (en producción usar bcrypt.compareSync)
  if (usuario.clave !== clave) {
    throw new Error('Credenciales inválidas');
  }

  // Generar token JWT
  const token = jwt.sign(
    {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );

  // Retornar token y datos del usuario (sin clave)
  return {
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo
    }
  };
};

// Verificar token y obtener usuario
const verificarToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    throw new Error('Token inválido o expirado');
  }
};

module.exports = {
  registrar,
  login,
  verificarToken
};
