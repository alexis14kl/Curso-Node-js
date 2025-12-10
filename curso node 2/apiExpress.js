const express = require('express');
const app = express();

// no mostrar la tecnologia
app.disable('x-powered-by');

const PORT = process.env.PORT ?? 1234;

app.get('/', (req, res) => {
    res.status(200).send('<h1>hola mundo desde express</h1>');
});

app.use((req, res) => {
    res.status(404).send("<h1>404</h1>");
});

app.listen(PORT, () => {
    console.log(`server listening on port http://localhost:${PORT}`);
});