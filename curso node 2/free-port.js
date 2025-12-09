const net = require('node:net');

function findAvailablePort(desiredPort) {
    return new Promise((resolve, reject) => {
        const server = net.createServer();
        
        server.listen(desiredPort, () => {
            const { port } = server.address();
            server.close(() => {
                resolve(port);
            });
        });

        // Escuchar evento de error
        server.on('error', (error) => {
            if (error.code === 'EADDRINUSE') {
                // Recursividad para encontrar el siguiente puerto disponible
                findAvailablePort(desiredPort + 1).then(port => resolve(port));
            } else {
                reject(error);
            }
        });
    });
}

module.exports = { findAvailablePort };
