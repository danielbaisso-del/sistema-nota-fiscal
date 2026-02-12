import React, { useState, useEffect } from 'react';
import { AlertCircle, RefreshCcw, Sparkles, Search } from 'lucide-react';
import { Product } from '../types';
import { apiGet, apiPost } from '../services/api';

const Inventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    apiGet('produtos')
      .then((data) => setProducts(data))
      .catch(() => setProducts([]));
  }, []);

  const fetchAIInsights = async () => {
    setLoadingAI(true);
    try {
      const resp = await apiPost('insights', { produtos: products });
      setAiInsight(resp.insights || null);
    } catch (e) {
      setAiInsight('Erro ao gerar insights.');
    }
    setLoadingAI(false);
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestão de Estoque</h1>
          <p className="text-slate-500 text-sm">Gerencie o catálogo de produtos e níveis de reposição.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchAIInsights}
            disabled={loadingAI}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-xl text-sm font-bold hover:bg-indigo-100 transition-all disabled:opacity-50"
          >
            {loadingAI ? <RefreshCcw className="animate-spin" size={18} /> : <Sparkles size={18} />}
            Insights ModaFlow AI
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200">
            Novo Produto
          </button>
        </div>
      </header>

      {aiInsight && (
        <div className="bg-indigo-600 p-6 rounded-2xl text-white shadow-xl">
          <h3 className="font-bold text-lg">Análise da Inteligência Artificial</h3>
          <p className="text-sm mt-2">{aiInsight}</p>
        </div>
      )}

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input type="text" placeholder="Pesquisar por SKU ou Nome..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Produto</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">SKU</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Categoria</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Estoque</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Preço Venda</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={product.image} className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">{product.name}</p>
                        <p className="text-xs text-slate-500">{product.size} / {product.color}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 font-mono">{product.sku}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{product.category}</td>
                  <td className="px-6 py-4 text-sm font-bold">{product.stock}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">R$ {product.price.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-slate-400 hover:text-slate-900 transition-colors">Ações</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
