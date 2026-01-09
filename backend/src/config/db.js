// backend/src/config/db.js
import sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  options: {
    encrypt: false,
    trustServerCertificate: true
  }
};

let pool;

export const getConnection = async () => {
  if (pool) return pool;
  try {
    pool = await sql.connect(dbConfig);
    console.log('Conectado a SQL Server ✅');
    return pool;
  } catch (error) {
    console.error('Error conectando a SQL Server:', error);
    throw error;
  }
};

export { sql };
