const http = require('node:http');
const { findAvailablePort } = require('./free-port.js');
const { readFile } = require('node:fs');

const processRequest = (req, res) => {
    const {method, url} = req;
    switch(method){
        case 'GET':
            switch (url) {
                case '/':
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                res.end("<h1>Hola mundo desde node js</h1>");
                return;

                default:
                    res.statusCode = 404;
                    res.setHeader('Content-Type', 'text/html; charset=utf-8');
                    res.end("<h1>pagina no encontrada</h1>");
                return;

            }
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
