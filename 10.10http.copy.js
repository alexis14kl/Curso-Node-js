const http = require('node:http');
const { findAvailablePort } = require('./10.free-port.js');

// Parte del servidor
const server = http.createServer((req, res) => {
    res.end('HOLA MUNDO');
});

findAvailablePort(3000).then(port => {
    server.listen(port, () => {
        console.log(`Server listening on port http://localhost:${port}`);
    });
});
