// entities/Usuario.js
const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'Usuario',
  tableName: 'usuarios',
  columns: {
    id: {
      primary: true,
      type: 'int',
      generated: true
    },
    nombre: {
      type: 'varchar',
      nullable: false
    },
    correo: {
      type: 'varchar',
      unique: true,
      nullable: false
    },
    clave: {
      type: 'varchar',
      nullable: false
    },
    temporal: { // campo nuevo para forzar migración
      type: 'boolean',
      default: false
    },
    createdAt: {
      type: 'timestamp',
      createDate: true
    },
    updatedAt: {
      type: 'timestamp',
      updateDate: true
    }
  }
});
// npx typeorm-ts-node-commonjs migration:run -d ./data-source.js
// Generas la migración con:

// npx typeorm-ts-node-commonjs migration:generate -d ./data-source.js ./migrations/CrearColegios


// Ejecutas la migración:

// npx typeorm-ts-node-commonjs migration:run -d ./data-source.js