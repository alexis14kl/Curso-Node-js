const http = require('node:http');
const { findAvailablePort } = require('./free-port.js');
const { readFile } = require('node:fs');

const processRequest = (req, res) => {
    if(req.url === '/'){
        res.processRequest = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end('<h1> Hola mundo desde node js, mi primera página web curso desde 0</h1>');
    }

    if(req.url == '/contact'){
        res.processRequest = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end('<h1> Contactando a alexis</h1>');
    }

    if (req.url === '/img.png') {
        readFile('alexis madrigal.png', (err, data) => {
            if (err) {
                res.statusCode = 500;
                res.end("<h1>Error: internal server error</h1>");
            } else {
                res.setHeader('Content-Type', 'image/png');
                res.end(data);
            }
        });
    } else {
        res.end('Hola, prueba otra ruta');
    }
    
}

// Parte del servidor
const server = http.createServer(processRequest);

findAvailablePort(3000).then(port => {
    server.listen(port, () => {
        console.log(`Server listening on port http://localhost:${port}`);
    });
});

//recargar el servidor
//node --watch 
// 100–199: Respuestas informativas
// 200–299: Respuestas satisfactorias
// 300–399: Redirecciones
// 400–499: Errores del cliente
// 500–599: Errores del servidor
