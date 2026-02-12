import { Router } from 'express';
import { gerarInsightsEstoque } from '../services/gemini';

const router = Router();

router.post('/', async (req, res) => {
  const { produtos } = req.body;
  if (!Array.isArray(produtos)) return res.status(400).json({ error: 'Produtos inválidos' });
  const insights = await gerarInsightsEstoque(produtos);
  res.json({ insights });
});

export default router;
