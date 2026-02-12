import React, { useEffect, useMemo, useState } from 'react';

// Tipagens em Português
export interface Produto {
  id: string;
  nome: string;
  sku?: string;
  preco_unidade: number;
  preco_kg?: number | null;
  por_peso: number | boolean;
  categoria_id?: string | null;
  imagem?: string | null;
}

export interface ItemVenda {
  id: string;
  venda_id: string;
  produto_id?: string | null;
  nome: string;
  quantidade: number;
  peso_gramas?: number | null;
  preco_unitario: number;
  total_item: number;
}

export default function Vendas() {
  const categorias = ['Cervejas','Massas','Panini','Lasanha','Molhos','Tortas','Assados'];
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>(categorias[0]);

  const [comandaId, setComandaId] = useState<string | null>(null);
  const [tipoAbertura, setTipoAbertura] = useState<'mesa'|'balcao'>('mesa');
  const [mesa, setMesa] = useState('');
  const [cliente, setCliente] = useState('');

  const [itens, setItens] = useState<ItemVenda[]>([]);

  // Modal de peso
  const [pesoModalAberto, setPesoModalAberto] = useState(false);
  const [produtoPesagem, setProdutoPesagem] = useState<Produto | null>(null);
  const [pesoInput, setPesoInput] = useState<number>(0);

  // Modal de pagamento
  const [pagamentoModal, setPagamentoModal] = useState(false);
  const [metodoPagamento, setMetodoPagamento] = useState<'Dinheiro'|'Cartão'|'PIX'|'Ticket'>('Dinheiro');
  const [valorRecebido, setValorRecebido] = useState<number>(0);
  const [descontoPercentual, setDescontoPercentual] = useState<number>(0);
  const [descontoValor, setDescontoValor] = useState<number>(0);

  const [toast, setToast] = useState<string | null>(null);
  const [dbConectado, setDbConectado] = useState<boolean | null>(null);

  // Carrega produtos (tenta API, se não disponível usa preview)
  useEffect(() => {
    fetch('/api/produtos')
      .then(r => { if (!r.ok) throw new Error('no-api'); return r.json(); })
      .then((dados: Produto[]) => setProdutos(dados))
      .catch(() => fetch('/produtos.json').then(r => r.json()).then(setProdutos).catch(() => setToast('Erro ao carregar produtos')));

    // ping DB (status)
    fetch('/api/vendas/ping').then(r => r.json()).then(j => setDbConectado(!!j.ok)).catch(() => setDbConectado(false));
  }, []);

  // Recarrega comanda e itens do servidor
  async function recarregarComanda(id: string) {
    try {
      const r = await fetch(`/api/vendas/${id}`);
      if (!r.ok) { setToast('Erro ao carregar comanda'); return; }
      const j = await r.json();
      setItens((j.itens || []) as ItemVenda[]);
    } catch (err) { setToast('Erro ao carregar comanda'); }
  }

  async function abrirComanda() {
    try {
      const body: any = {};
      if (tipoAbertura === 'mesa') body.mesa = mesa || null; else body.cliente_nome = cliente || null;
      const r = await fetch('/api/vendas/abrir', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok) { setToast(j.error || 'Erro ao abrir comanda'); return; }
      setComandaId(j.id); setToast('Comanda aberta');
      setItens([]);
    } catch (err) { setToast('Erro ao abrir comanda'); }
  }

  // Ao clicar em produto
  function clicarProduto(prod: Produto) {
    if (!comandaId) { setToast('Abra uma comanda antes'); return; }
    const porPeso = !!Number(prod.por_peso);
    if (porPeso) { setProdutoPesagem(prod); setPesoModalAberto(true); setPesoInput(0); return; }
    // unitário - adiciona imediatamente
    adicionarItem(comandaId, prod.id, 1, null);
  }

  // Adiciona item e sincroniza imediatamente com backend
  async function adicionarItem(vendaId: string, produtoId: string, quantidade = 1, pesoGramas: number | null = null) {
    try {
      const r = await fetch('/api/vendas/adicionar-item', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ vendaId, produtoId, quantidade, pesoGramas }) });
      const j = await r.json();
      if (!r.ok) { setToast(j.error || 'Erro ao adicionar item'); return; }
      await recarregarComanda(vendaId);
      setToast('Item adicionado');
    } catch (err) { setToast('Erro ao adicionar item'); }
  }

  function confirmarPeso() {
    if (!produtoPesagem || !comandaId) return;
    adicionarItem(comandaId, produtoPesagem.id, 1, pesoInput);
    setPesoModalAberto(false); setProdutoPesagem(null);
  }

  // Remove item (DELETE no backend)
  async function removerItem(itemId: string) {
    try {
      const r = await fetch(`/api/vendas/item/${itemId}`, { method: 'DELETE' });
      const j = await r.json();
      if (!r.ok) { setToast(j.error || 'Erro ao remover item'); return; }
      if (j.vendaId) await recarregarComanda(j.vendaId);
      setToast('Item removido');
    } catch (err) { setToast('Erro ao remover item'); }
  }

  const subtotal = useMemo(() => itens.reduce((s, it) => s + Number(it.total_item || 0), 0), [itens]);
  const descontoCalculado = descontoPercentual > 0 ? Number(((descontoPercentual/100) * subtotal).toFixed(2)) : Number(descontoValor || 0);
  const totalLiquido = Number((subtotal - descontoCalculado).toFixed(2));
  const troco = metodoPagamento === 'Dinheiro' ? Number((Number(valorRecebido || 0) - totalLiquido).toFixed(2)) : 0;

  // Fechar venda
  async function fecharVenda() {
    if (!comandaId) { setToast('Abra uma comanda antes de fechar'); return; }
    try {
      const payload = { vendaId: comandaId, pagamentoMetodo: metodoPagamento, descontoPercentual: descontoPercentual, descontoValor: descontoValor };
      const r = await fetch('/api/vendas/fechar', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify(payload) });
      const j = await r.json();
      if (!r.ok) { setToast(j.error || 'Erro ao fechar venda'); return; }
      setToast('Venda fechada com sucesso');
      setComandaId(null); setItens([]); setMesa(''); setCliente(''); setPagamentoModal(false); setValorRecebido(0); setDescontoPercentual(0); setDescontoValor(0);
      console.log('CUPOM:', j.cupom);
    } catch (err) { setToast('Erro ao fechar venda'); }
  }

  return (
    <div className="p-4 flex gap-4">
      <div className="w-3/4">
        <div className="flex gap-2 mb-3">
          {categorias.map(cat => (
            <button key={cat} onClick={() => setCategoriaAtiva(cat)} className={`px-3 py-2 rounded-lg ${categoriaAtiva === cat ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`}>{cat}</button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-4">
          {produtos.filter(p => true).map(prod => (
            <div key={prod.id} className="p-4 rounded-lg bg-white shadow-sm border flex flex-col">
              <div className="flex-1">
                <div className="font-bold text-sm mb-1">{prod.nome}</div>
                <div className="text-xs text-gray-500">{prod.por_peso ? `Preço/kg R$ ${prod.preco_kg?.toFixed(2)}` : `R$ ${prod.preco_unidade.toFixed(2)}`}</div>
              </div>
              <button onClick={() => clicarProduto(prod)} className="mt-3 bg-emerald-600 text-white py-2 rounded-lg">Adicionar</button>
            </div>
          ))}
        </div>
      </div>

      <aside className="w-1/4 bg-white p-4 rounded-lg shadow-sm flex flex-col">
        <div className="mb-3">
          <div className="flex gap-2 mb-2">
            <button onClick={() => setTipoAbertura('mesa')} className={`flex-1 py-2 rounded ${tipoAbertura==='mesa' ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`}>Mesa</button>
            <button onClick={() => setTipoAbertura('balcao')} className={`flex-1 py-2 rounded ${tipoAbertura==='balcao' ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`}>Balcão</button>
          </div>
          {tipoAbertura==='mesa' ? (
            <input placeholder="Número da mesa" value={mesa} onChange={e=>setMesa(e.target.value)} className="w-full p-2 border rounded mb-2" />
          ) : (
            <input placeholder="Nome do cliente" value={cliente} onChange={e=>setCliente(e.target.value)} className="w-full p-2 border rounded mb-2" />
          )}
          {!comandaId ? (
            <button onClick={abrirComanda} className="w-full bg-emerald-600 text-white py-2 rounded">Abrir Comanda</button>
          ) : (
            <div className="text-sm text-emerald-600">Comanda: {comandaId}</div>
          )}
        </div>

        <div className="flex-1 overflow-auto mb-3">
          {itens.length===0 ? <div className="text-sm text-gray-500">Sem itens</div> : itens.map(it => (
            <div key={it.id} className="flex justify-between items-center py-2 border-b">
              <div>
                <div className="font-medium">{it.nome}</div>
                <div className="text-xs text-gray-500">{it.peso_gramas ? `${it.peso_gramas} g` : `x${it.quantidade}`}</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold">R$ {Number(it.total_item).toFixed(2)}</div>
                <div className="flex gap-1 mt-1">
                  <button onClick={() => removerItem(it.id)} className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded">Remover</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mb-3">
          <div className="flex justify-between"><span>Subtotal</span><span>R$ {subtotal.toFixed(2)}</span></div>
          <div className="flex gap-2 mt-2">
            <input type="number" placeholder="% desconto" value={descontoPercentual} onChange={e=>setDescontoPercentual(Number(e.target.value))} className="w-1/2 p-2 border rounded" />
            <input type="number" placeholder="R$ desconto" value={descontoValor} onChange={e=>setDescontoValor(Number(e.target.value))} className="w-1/2 p-2 border rounded" />
          </div>
          <div className="flex justify-between mt-2"><span>Total</span><span className="font-bold">R$ {totalLiquido.toFixed(2)}</span></div>
        </div>

        <div>
          <button onClick={()=>setPagamentoModal(true)} className="w-full bg-yellow-500 text-white py-3 rounded font-bold">Receber</button>
        </div>

        <div className="mt-3 text-xs text-gray-500">Status DB: {dbConectado===null ? '...' : dbConectado ? 'Conectado' : 'Offline'}</div>
        {toast && <div className="mt-2 text-sm text-blue-600">{toast}</div>}
      </aside>

      {/* Modal Peso */}
      {pesoModalAberto && produtoPesagem && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-4 rounded w-96">
            <h3 className="font-bold mb-2">Peso - {produtoPesagem.nome}</h3>
            <input type="number" value={pesoInput} onChange={e=>setPesoInput(Number(e.target.value))} className="w-full p-2 border rounded mb-2" placeholder="Peso em gramas" />
            <div className="flex gap-2">
              <button onClick={confirmarPeso} className="flex-1 bg-emerald-600 text-white py-2 rounded">Confirmar</button>
              <button onClick={()=>{ setPesoModalAberto(false); setProdutoPesagem(null); }} className="flex-1 bg-gray-200 py-2 rounded">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pagamento */}
      {pagamentoModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-4 rounded w-96">
            <h3 className="font-bold mb-2">Fechar Venda</h3>
            <div className="grid grid-cols-3 gap-2 mb-2">
              <button onClick={()=>setMetodoPagamento('Dinheiro')} className={`py-2 rounded ${metodoPagamento==='Dinheiro' ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`}>Dinheiro</button>
              <button onClick={()=>setMetodoPagamento('Cartão')} className={`py-2 rounded ${metodoPagamento==='Cartão' ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`}>Cartão</button>
              <button onClick={()=>setMetodoPagamento('PIX')} className={`py-2 rounded ${metodoPagamento==='PIX' ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`}>PIX</button>
            </div>

            {metodoPagamento==='Dinheiro' && (
              <div className="mb-2">
                <input type="number" value={valorRecebido} onChange={e=>setValorRecebido(Number(e.target.value))} className="w-full p-2 border rounded" placeholder="Valor recebido" />
                <div className="mt-1 text-sm">Troco: R$ {troco.toFixed(2)}</div>
              </div>
            )}

            <div className="flex gap-2">
              <button onClick={fecharVenda} className="flex-1 bg-emerald-600 text-white py-2 rounded">Confirmar</button>
              <button onClick={()=>setPagamentoModal(false)} className="flex-1 bg-gray-200 py-2 rounded">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
