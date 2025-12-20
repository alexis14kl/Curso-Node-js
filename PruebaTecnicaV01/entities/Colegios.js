// entities/Colegio.js
const { EntitySchema } = require('typeorm');
module.exports = new EntitySchema({
  name: 'Colegio',
  tableName: 'Colegios',
    columns: {
    id: {
        type: 'int',
        primary: true,
        generated: true,
    },
    nombre: {
        type: 'varchar',
        length: 100,
        nullable: false,
    },
    correo: {
        type: 'varchar',
        length: 150,
        unique: true,
        nullable: false,
    },
    direccion: {
    type: 'varchar',
        length: 255,
        nullable: false,
    },  
    creado_en: {
        type: 'timestamp',
        createDate: true,
    },
    actualizado_en: {
        type: 'timestamp',
        updateDate: true,
    },  
    },
});

// npm install -D ts-node
// npm install -D typescript
//PASO 1
//  node ./node_modules/typeorm/cli.js migration:generate -d ./data-source.js ./migrations/Colegio -o
// paso 2
// node ./node_modules/typeorm/cli.js migration:run -d ./data-source.js