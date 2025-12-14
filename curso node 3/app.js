const express = require('express');
const app = express();
const {readFile} = require('node:fs');

// no mostrar la tecnologia
app.disable('x-powered-by');

app.get('/', (req, res) => {
    res.json({
        message: 'hola mundo'
    });
});

// Ruta para devolver todos los países
app.get('/countries', (req, res) => {
    res.header('Access-Control-Allow-Origin', 'http://localhost:8080');
  readFile('countries.json', 'utf-8', (err, data) => {
    if (err) {
      res.status(500).json({ error: 'Error interno del servidor' });
    } else {
      res.json(JSON.parse(data));
    }
  });
});

// Ruta para devolver un país por código
app.get('/countries/:code', (req, res) => {
  const code = req.params.code.toUpperCase();
  readFile('countries.json', 'utf-8', (err, data) => {
    if (err) return res.status(500).json({ error: 'Error interno del servidor' });

    const countries = JSON.parse(data);
    const country = countries.find(c => c.code === code);

    if (!country) return res.status(404).json({ error: 'País no encontrado' });

    res.json(country);
  });
});

app.use((req, res) => {
    res.status(404).send("<h1>404</h1>");
});

// servidor
const PORT = process.env.PORT ?? 1234;
app.listen(PORT, () => {
    console.log(`server listening on port http://localhost:${PORT}`);
});
