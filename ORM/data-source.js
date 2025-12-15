require('reflect-metadata');
const { DataSource } = require('typeorm');
require('dotenv').config();

const Usuario = require('./entities/Usuario.js');

const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '3306'),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  synchronize: false,
  logging: false,
  entities: [Usuario],
  migrations: ['./migrations/*.js'],
});

module.exports = AppDataSource;

// npx typeorm-ts-node-commonjs migration:generate -d ./data-source.js ./migrations/CrearUsuarios

// crear la tabla en la db
// npx typeorm-ts-node-commonjs migration:run -d ./data-source.js