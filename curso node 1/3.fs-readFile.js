const fs = require('node:fs/promises');

fs.readFile('archivo.txt', 'utf-8')
    .then(text => {
            console.log(text)
    });

console.log('hacer cosas mientras lee un fichero')


fs.readFile('archivo2.txt', 'utf-8')
    .then(text => {
            console.log(text)
    });

