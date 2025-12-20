// entities/Clase.js
const { EntitySchema } = require('typeorm');
module.exports = new EntitySchema({
  name: 'Clase',
  tableName: 'Clases',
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
    descripcion: {
        type: 'text',
        nullable: true,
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