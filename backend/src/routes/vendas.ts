import { Router } from 'express';
import { pool } from '../db';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, data_venda AS date, total, itens AS items, cliente AS customer, status FROM vendas ORDER BY data_venda DESC LIMIT 100');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar vendas' });
  }
});

export default router;
