const { EntitySchema } = require('typeorm');
module.exports = new EntitySchema({
  name: 'Profesor', 
    tableName: 'Profesores',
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
    apellido: {
        type: 'varchar',
        length: 100,
        nullable: false,
    },
    email: {
        type: 'varchar',
        length: 150,
        unique: true,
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