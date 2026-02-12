import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Trash2, 
  Minus, 
  Plus, 
  CreditCard, 
  Banknote, 
  QrCode, 
  UserPlus, 
  ReceiptText,
  PackageSearch,
  // Fix: Added missing ShoppingBag icon to imports
  ShoppingBag
} from 'lucide-react';
import { Product, CartItem } from '../types';
import { MOCK_PRODUCTS } from '../constants';

const POS: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [customerCpf, setCustomerCpf] = useState('');

  const filteredProducts = useMemo(() => {
    return MOCK_PRODUCTS.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.sku.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="h-full flex flex-col md:flex-row gap-6 animate-in slide-in-from-right duration-500">
      {/* Left Column: Product Selection */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Buscar por nome, código ou SKU..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider">
              <PackageSearch size={16} /> Catálogo de Produtos
            </h3>
            <span className="text-xs text-slate-400 font-medium">{filteredProducts.length} itens encontrados</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 no-scrollbar">
            {filteredProducts.map(product => (
              <button 
                key={product.id}
                onClick={() => addToCart(product)}
                disabled={product.stock <= 0}
                className={`group flex flex-col p-3 rounded-xl border text-left transition-all relative
                ${product.stock <= 0 
                  ? 'bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed' 
                  : 'bg-white border-slate-100 hover:border-emerald-200 hover:shadow-md hover:-translate-y-1'}`}
              >
                <img src={product.image} className="w-full aspect-square object-cover rounded-lg mb-3" alt={product.name} />
                <h4 className="font-semibold text-slate-900 text-xs line-clamp-1 mb-1">{product.name}</h4>
                <div className="flex justify-between items-center mt-auto">
                  <span className="text-emerald-600 font-bold text-sm">R$ {product.price.toFixed(2)}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase
                  ${product.stock <= 5 ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-500'}`}>
                    Estoque: {product.stock}
                  </span>
                </div>
                {product.stock <= 0 && (
                  <div className="absolute inset-0 bg-white/40 flex items-center justify-center rounded-xl backdrop-blur-[1px]">
                    <span className="bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded uppercase">Esgotado</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Cart & Checkout */}
      <div className="w-full md:w-[400px] flex flex-col gap-6 h-full">
        <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">Carrinho <span className="text-xs font-normal text-slate-400">({totalItems} itens)</span></h3>
            <button onClick={() => setCart([])} className="text-slate-400 hover:text-red-500 transition-colors">
              <Trash2 size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3 opacity-60">
                <ShoppingBag size={48} strokeWidth={1} />
                <p className="text-sm">Carrinho vazio</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map(item => (
                  <div key={item.id} className="flex gap-4 p-3 rounded-xl bg-slate-50 group">
                    <img src={item.image} className="w-16 h-16 rounded-lg object-cover" alt={item.name} />
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
                        <button onClick={() => removeFromCart(item.id)} className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Minus size={14} />
                        </button>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-emerald-600">R$ {item.price.toFixed(2)}</span>
                        <div className="flex items-center gap-3 bg-white px-2 py-1 rounded-lg border border-slate-200">
                          <button onClick={() => updateQuantity(item.id, -1)} className="text-slate-400 hover:text-slate-900">
                            <Minus size={14} />
                          </button>
                          <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="text-slate-400 hover:text-slate-900">
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 bg-slate-50/50 border-t border-slate-100 space-y-4">
            <div className="flex justify-between text-sm text-slate-500">
              <span>Subtotal</span>
              <span>R$ {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-lg font-bold text-slate-900">Total</span>
              <span className="text-2xl font-black text-slate-900">R$ {subtotal.toFixed(2)}</span>
            </div>
            
            <div className="space-y-3 mt-4">
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2.5 shadow-sm">
                <UserPlus size={18} className="text-slate-400" />
                <input 
                  type="text" 
                  placeholder="CPF/CNPJ do Cliente (Opcional)" 
                  className="w-full border-none focus:ring-0 text-sm p-0 bg-transparent"
                  value={customerCpf}
                  onChange={(e) => setCustomerCpf(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button className="flex flex-col items-center gap-1 p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 transition-all group">
                  <CreditCard size={20} className="text-slate-400 group-hover:text-emerald-600" />
                  <span className="text-[10px] font-bold uppercase text-slate-500 group-hover:text-emerald-600">Cartão</span>
                </button>
                <button className="flex flex-col items-center gap-1 p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 transition-all group">
                  <Banknote size={20} className="text-slate-400 group-hover:text-emerald-600" />
                  <span className="text-[10px] font-bold uppercase text-slate-500 group-hover:text-emerald-600">Dinheiro</span>
                </button>
                <button className="flex flex-col items-center gap-1 p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 transition-all group">
                  <QrCode size={20} className="text-slate-400 group-hover:text-emerald-600" />
                  <span className="text-[10px] font-bold uppercase text-slate-500 group-hover:text-emerald-600">PIX</span>
                </button>
              </div>

              <div className="flex gap-2">
                <button className="flex-1 py-4 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 active:scale-95">
                  Finalizar Venda
                </button>
                <button className="w-14 h-14 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-slate-800 transition-all shadow-lg shadow-slate-200">
                  <ReceiptText size={24} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default POS;