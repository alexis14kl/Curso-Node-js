const http = require('node:http');

//parte del servidor
const server = http.createServer((req, res) => {
    res.end('HOLA MUNDO');
});

server.listen(0, () => {
    console.log(`Server listening o port http://localhost:${server.address().port} `);
});