require('dotenv').config();
const express = require('express');
const app = express();
const {readFile} = require('node:fs');
const validarToken = require('./validToken.js');
const jwt = require('jsonwebtoken');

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

app.get('/', validarToken, (req, res) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.json({ mensaje: 'Ruta protegida' });
  console.log('JWT_SECRET:', process.env.JWT_SECRET);
});

// servidor
const PORT = process.env.PORT ?? 1234;
app.listen(PORT, () => {
    console.log(`server listening on port http://localhost:${PORT}`);
});
// npm install jsonwebtoken
//npm install dotenv