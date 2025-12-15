//npm install typeorm mysql2 reflect-metadata
//npm install dotenv
require('dotenv').config();
const express = require('express');
const app = express();
const {readFile} = require('node:fs');
const validarToken = require('./validToken.js');
const jwt = require('jsonwebtoken');

const AppDataSource = require('./data-source'); // tu conexión TypeORM
const Usuario = require('./entities/Usuario');

app.use(express.json()); // importante para manejar JSON

AppDataSource.initialize()
  .then(() => console.log('DB conectada'))
  .catch(err => console.error('Error al conectar DB:', err));


// no mostrar la tecnologia
app.disable('x-powered-by');

app.get('/login', (req, res) => {
  const token = jwt.sign(
    { id: 1, nombre: 'Yilson' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  res.json({ token });
});

app.get('/', validarToken, async (req, res) => {
  try {
    const repo = AppDataSource.getRepository(Usuario);

    // Crear un usuario de ejemplo
    const nuevoUsuario = repo.create({
      nombre: 'Yilson',
      correo: 'yilson@example.com',
      clave: '1234', // en producción deberías hashear la clave
    });

    // Guardar en la DB
    await repo.save(nuevoUsuario);

    // Devolver mensaje
    res.header('Access-Control-Allow-Origin', '*');
    res.json({ mensaje: 'Ruta protegida, usuario insertado', usuario: nuevoUsuario });

  } catch (err) {
    console.error(err);
    res.status(500).json({ mensaje: 'Error al insertar usuario' });
  }
});


// servidor
const PORT = process.env.PORT ?? 1234;
app.listen(PORT, () => {
    console.log(`server listening on port http://localhost:${PORT}`);
});
// npm install jsonwebtoken
//npm install dotenv
//npm install typeorm -D
