
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Filter, 
  ArrowUpDown, 
  AlertCircle, 
  RefreshCcw, 
  ChevronRight,
  Sparkles,
  Search,
  MoreHorizontal
} from 'lucide-react';
import { Product } from '../types';
import { MOCK_PRODUCTS } from '../constants';
import { getInventoryInsights } from '../services/gemini';

const Inventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);

  const fetchAIInsights = async () => {
    setLoadingAI(true);
    const insights = await getInventoryInsights(products);
    setAiInsight(insights);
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
            <Plus size={18} /> Novo Produto
          </button>
        </div>
      </header>

      {/* AI Insights Card */}
      {aiInsight && (
        <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 p-6 rounded-2xl text-white shadow-xl animate-in zoom-in-95 duration-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
              <Sparkles size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg">Análise da Inteligência Artificial</h3>
              <p className="text-indigo-100 text-xs">Análise em tempo real do seu comportamento de estoque.</p>
            </div>
            <button onClick={() => setAiInsight(null)} className="ml-auto text-white/60 hover:text-white">
              <Plus size={20} className="rotate-45" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {aiInsight.split('\n').filter(line => line.trim().length > 0).slice(0, 3).map((insight, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/10">
                <p className="text-sm leading-relaxed">{insight.replace(/^\d+\.\s+/, '')}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters & Tools */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Pesquisar por SKU ou Nome..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-600 border-none rounded-xl text-sm font-bold hover:bg-slate-100 transition-all">
            <Filter size={18} /> Filtrar
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-600 border-none rounded-xl text-sm font-bold hover:bg-slate-100 transition-all">
            <ArrowUpDown size={18} /> Ordenar
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Produto</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">SKU</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Categoria</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Estoque</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Preço Venda</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Margem</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => {
                const margin = ((product.price - product.cost) / product.price * 100).toFixed(1);
                const isLowStock = product.stock <= product.minStock;
                return (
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
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-center">
                        <span className={`text-sm font-bold ${isLowStock ? 'text-red-500' : 'text-slate-900'}`}>
                          {product.stock}
                        </span>
                        {isLowStock && (
                          <span className="flex items-center gap-1 text-[10px] text-red-400 font-bold uppercase">
                            <AlertCircle size={10} /> Baixo
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900">R$ {product.price.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-md">
                        {margin}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-slate-400 hover:text-slate-900 transition-colors">
                        <MoreHorizontal size={20} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
