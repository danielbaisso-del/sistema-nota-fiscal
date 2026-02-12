import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { apiGet } from '../services/api';
import { Sale } from '../types';

const Dashboard: React.FC = () => {
  const [vendas, setVendas] = useState<Sale[]>([]);

  useEffect(() => {
    apiGet('vendas')
      .then((data) => setVendas(data))
      .catch(() => setVendas([]));
  }, []);

  const data = (vendas || []).slice(0, 7).map((v, i) => ({ name: `D${i+1}`, sales: v.total || 0 }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Olá, Gerente</h1>
          <p className="text-slate-500 text-sm">Bem-vindo de volta. Veja o desempenho da loja hoje.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
            Relatórios Completos
          </button>
          <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200">
            Nova Venda
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="#10b981" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col">
          <h2 className="text-lg font-semibold text-slate-900">Metas da Equipe</h2>
          <p className="text-sm text-slate-500">Relatórios e metas serão integrados com os dados reais.</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
