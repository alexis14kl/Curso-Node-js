// entities/Usuario.js
const { EntitySchema } = require('typeorm');
module.exports = new EntitySchema({
  name: 'Usuario',
  tableName: 'usuarios',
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
    clave: {
        type: 'varchar',
        length: 255,
        nullable: false,
    },
    temporal: { // campo nuevo para forzar migración
      type: 'boolean',
      default: false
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
