import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config({ path: '../../backend/.env' });

const {
  BANCO_HOST,
  BANCO_PORTA,
  BANCO_USUARIO,
  BANCO_SENHA,
  BANCO_NOME
} = process.env as any;

export const pool = mysql.createPool({
  host: BANCO_HOST || 'localhost',
  port: BANCO_PORTA ? parseInt(BANCO_PORTA) : 3306,
  user: BANCO_USUARIO || 'root',
  password: BANCO_SENHA || '',
  database: BANCO_NOME || 'sistema_nf',
  connectionLimit: 10
});
