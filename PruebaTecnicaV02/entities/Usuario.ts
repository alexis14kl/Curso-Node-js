//entities/Usuario.ts
const { EntitySchema } = require("typeorm");
module.exports = new EntitySchema({
    name: "Usuario",
    tableName: "usuarios", 
    columns: {
        id: {
            type: "int",
            primary: true,
            generated: true,
        },
        nombre: {
            type: "varchar",
        },
        email: {
            type: "varchar",
            unique: true,
        },
        password: {
            type: "varchar",
        },
        creadoEn: {
            type: "timestamp",
            createDate: true,
        },
        actualizadoEn: {
            type: "timestamp",
            updateDate: true,
        },
    },
}); 