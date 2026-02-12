import { Router } from 'express';
import { pool } from '../db';
import { randomUUID } from 'crypto';

const router = Router();

// Ping para verificar conexão com o banco
router.get('/ping', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  } catch (error) {
    console.error('DB ping error', error);
    res.status(500).json({ ok: false, error: 'Erro de conexão com o banco' });
  }
});

// Listar últimas vendas
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, data_abertura, data_fechamento, total, itens, mesa, cliente_nome, status FROM vendas ORDER BY data_abertura DESC LIMIT 100');
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar vendas' });
  }
});

// Buscar venda por id (com itens)
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [vendas] = await pool.query('SELECT * FROM vendas WHERE id = ?', [id]);
    if (!Array.isArray(vendas) || vendas.length === 0) return res.status(404).json({ error: 'Venda não encontrada' });
    const venda = (vendas as any)[0];
    const [itens] = await pool.query('SELECT * FROM itens_venda WHERE venda_id = ? ORDER BY id', [id]);
    res.json({ venda, itens });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar venda' });
  }
});

// Abrir comanda (mesa ou nome de cliente)
router.post('/abrir', async (req, res) => {
  const { mesa, cliente_nome } = req.body;
  try {
    const id = randomUUID();
    await pool.query('INSERT INTO vendas (id, data_abertura, total, itens, mesa, cliente_nome, status) VALUES (?, NOW(), 0, 0, ?, ?, ?)', [id, mesa || null, cliente_nome || null, 'aberta']);
    res.json({ id, mesa, cliente_nome });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao abrir comanda' });
  }
});

// Adicionar item à venda (o backend calcula preço e total; transacional)
router.post('/adicionar-item', async (req, res) => {
  const { vendaId, produtoId, quantidade = 1, pesoGramas = null } = req.body;
  if (!vendaId || !produtoId) return res.status(400).json({ error: 'vendaId e produtoId são obrigatórios' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [vendas] = await conn.query('SELECT * FROM vendas WHERE id = ? AND status = ?', [vendaId, 'aberta']);
    if (!Array.isArray(vendas) || vendas.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(400).json({ error: 'Comanda não encontrada ou já fechada' });
    }

    const [prodRows] = await conn.query('SELECT id, nome, por_peso, preco_unidade, preco_kg FROM produtos WHERE id = ? FOR UPDATE', [produtoId]);
    if (!Array.isArray(prodRows) || prodRows.length === 0) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    const produto: any = (prodRows as any)[0];

    let precoUnitario = Number(produto.preco_unidade || 0);
    let totalItem = 0;
    let quantidadeFinal = Number(quantidade || 1);

    if (produto.por_peso && pesoGramas != null) {
      const pesoKg = Number(pesoGramas) / 1000;
      precoUnitario = Number(produto.preco_kg ?? precoUnitario);
      totalItem = Number((pesoKg * precoUnitario).toFixed(2));
      quantidadeFinal = 1;
    } else {
      totalItem = Number((quantidadeFinal * precoUnitario).toFixed(2));
    }

    const itemId = randomUUID();
    await conn.query('INSERT INTO itens_venda (id, venda_id, produto_id, nome, quantidade, peso_gramas, preco_unitario, total_item) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [itemId, vendaId, produtoId, produto.nome, quantidadeFinal, pesoGramas, precoUnitario, totalItem]);

    await conn.query('UPDATE vendas SET total = total + ?, itens = itens + 1 WHERE id = ?', [totalItem, vendaId]);

    await conn.commit();
    conn.release();

    const [vendaAtualizada] = await pool.query('SELECT * FROM vendas WHERE id = ?', [vendaId]);
    res.json({ itemId, totalItem, venda: (vendaAtualizada as any)[0] });
  } catch (error) {
    console.error('Erro adicionar-item', error);
    try { await conn.rollback(); } catch {}
    conn.release();
    res.status(500).json({ error: 'Erro ao adicionar item' });
  }
});

// Remover item da venda
router.delete('/item/:id', async (req, res) => {
  const { id } = req.params;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [itens] = await conn.query('SELECT * FROM itens_venda WHERE id = ?', [id]);
    if (!Array.isArray(itens) || itens.length === 0) {
      await conn.rollback(); conn.release(); return res.status(404).json({ error: 'Item não encontrado' });
    }
    const item: any = (itens as any)[0];
    await conn.query('DELETE FROM itens_venda WHERE id = ?', [id]);
    await conn.query('UPDATE vendas SET total = total - ?, itens = itens - 1 WHERE id = ?', [item.total_item, item.venda_id]);
    await conn.commit(); conn.release();
    res.json({ ok: true, vendaId: item.venda_id });
  } catch (error) {
    console.error('Erro remover item', error);
    try { await conn.rollback(); } catch {}
    conn.release();
    res.status(500).json({ error: 'Erro ao remover item' });
  }
});

// Fechar venda: calcula total final, aplica desconto, baixa estoque e finaliza transação
router.post('/fechar', async (req, res) => {
  const { vendaId, pagamentoMetodo, descontoPercentual = 0, descontoValor = 0 } = req.body;
  if (!vendaId || !pagamentoMetodo) return res.status(400).json({ error: 'vendaId e pagamentoMetodo são obrigatórios' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [vendasRows] = await conn.query('SELECT * FROM vendas WHERE id = ? AND status = ?', [vendaId, 'aberta']);
    if (!Array.isArray(vendasRows) || vendasRows.length === 0) { await conn.rollback(); conn.release(); return res.status(404).json({ error: 'Venda não encontrada ou já fechada' }); }
    const venda: any = (vendasRows as any)[0];

    const [itensRows] = await conn.query('SELECT * FROM itens_venda WHERE venda_id = ?', [vendaId]);
    const itens: any[] = (itensRows as any) || [];

    // Verifica e atualiza estoque para cada item
    for (const item of itens) {
      if (item.produto_id) {
        const [prodRows] = await conn.query('SELECT por_peso, estoque, estoque_gramas FROM produtos WHERE id = ? FOR UPDATE', [item.produto_id]);
        if (!Array.isArray(prodRows) || prodRows.length === 0) { await conn.rollback(); conn.release(); return res.status(404).json({ error: `Produto ${item.produto_id} não encontrado` }); }
        const prod: any = (prodRows as any)[0];
        if (prod.por_peso) {
          const peso = Number(item.peso_gramas || 0);
          if (prod.estoque_gramas != null && prod.estoque_gramas < peso) { await conn.rollback(); conn.release(); return res.status(400).json({ error: `Estoque insuficiente para produto ${item.nome}` }); }
          if (prod.estoque_gramas != null) await conn.query('UPDATE produtos SET estoque_gramas = estoque_gramas - ? WHERE id = ?', [peso, item.produto_id]);
        } else {
          const qtd = Number(item.quantidade || 0);
          if (prod.estoque != null && prod.estoque < qtd) { await conn.rollback(); conn.release(); return res.status(400).json({ error: `Estoque insuficiente para produto ${item.nome}` }); }
          if (prod.estoque != null) await conn.query('UPDATE produtos SET estoque = estoque - ? WHERE id = ?', [qtd, item.produto_id]);
        }
      }
    }

    // Recalcula total com base nos itens (não confia no valor armazenado em vendas)
    let totalCalc = 0;
    for (const item of itens) totalCalc += Number(item.total_item || 0);

    let descontoVal = Number(descontoValor || 0);
    const descontoPerc = Number(descontoPercentual || 0);
    if (descontoPerc > 0) descontoVal = Number(((descontoPerc / 100) * totalCalc).toFixed(2));
    const totalFinal = Number((totalCalc - descontoVal).toFixed(2));

    await conn.query('UPDATE vendas SET total = ?, desconto_percentual = ?, desconto_valor = ?, pagamento_metodo = ?, status = ?, data_fechamento = NOW() WHERE id = ?', [totalFinal, descontoPerc, descontoVal, pagamentoMetodo, 'fechada', vendaId]);

    await conn.commit();
    conn.release();

    // Formata cupom para impressão térmica simulada (JSON estruturado)
    const cupom = {
      cabecalho: 'EMPÓRIO & RESTAURANTE',
      vendaId,
      data: new Date().toISOString(),
      itens: itens.map(i => ({ nome: i.nome, qtd: i.quantidade, pesoGramas: i.peso_gramas, preco: Number(i.preco_unitario), total: Number(i.total_item) })),
      desconto: { percentual: descontoPerc, valor: descontoVal },
      total: totalFinal,
      pagamento: pagamentoMetodo
    };

    res.json({ vendaId, totalFinal, descontoVal, pagamentoMetodo, cupom, itens });
  } catch (error) {
    console.error('Erro fechar venda', error);
    try { await conn.rollback(); } catch {}
    conn.release();
    res.status(500).json({ error: 'Erro ao fechar venda' });
  }
});

// Resumo do dia: total vendido e métodos de pagamento
router.get('/resumo-dia', async (req, res) => {
  const data = req.query.data as string || (new Date()).toISOString().slice(0,10);
  try {
    const [totais] = await pool.query('SELECT SUM(total) AS total_vendido, COUNT(*) AS total_vendas FROM vendas WHERE DATE(data_fechamento) = ?', [data]);
    const [metodos] = await pool.query('SELECT pagamento_metodo, COUNT(*) AS quantidade, SUM(total) AS total FROM vendas WHERE DATE(data_fechamento) = ? GROUP BY pagamento_metodo', [data]);
    res.json({ data, resumo: (totais as any)[0], metodos });
  } catch (error) {
    console.error('Erro resumo-dia', error);
    res.status(500).json({ error: 'Erro ao gerar resumo do dia' });
  }
});

export default router;
