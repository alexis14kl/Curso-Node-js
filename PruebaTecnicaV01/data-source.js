require('reflect-metadata');
const { DataSource } = require('typeorm');
require('dotenv').config();

const Usuario = require('./entities/Usuario.js');
const Colegio = require('./entities/Colegios.js');
const Clase = require('./entities/Clase.js');
const Profesor = require('./entities/Profesor.js');

const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  synchronize: false,
  logging: false,
  entities: [Usuario, Colegio, Clase, Profesor],
  migrations: ['./migrations/*.js'],
});

module.exports = AppDataSource;


