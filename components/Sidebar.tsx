
import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Package, 
  Users, 
  DollarSign, 
  FileText, 
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Screen } from '../types';

interface SidebarProps {
  activeScreen: Screen;
  setActiveScreen: (screen: Screen) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeScreen, setActiveScreen, isCollapsed, setIsCollapsed }) => {
  const menuItems = [
    { id: Screen.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { id: Screen.POS, label: 'Frente de Caixa (PDV)', icon: ShoppingBag },
    { id: Screen.INVENTORY, label: 'Estoque', icon: Package },
    { id: Screen.CRM, label: 'Clientes', icon: Users },
    { id: Screen.FINANCE, label: 'Financeiro', icon: DollarSign },
    { id: Screen.FISCAL, label: 'Fiscal', icon: FileText },
    { id: Screen.SETTINGS, label: 'Configurações', icon: Settings },
  ];

  return (
    <aside 
      className={`fixed left-0 top-0 h-full bg-white border-r border-slate-200 transition-all duration-300 z-50 flex flex-col
      ${isCollapsed ? 'w-20' : 'w-64'}`}
    >
      <div className="p-6 flex items-center justify-between">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">M</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">ModaFlow</span>
          </div>
        )}
        {isCollapsed && (
          <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center mx-auto">
            <span className="text-white font-bold">M</span>
          </div>
        )}
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveScreen(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all
              ${isActive 
                ? 'bg-emerald-50 text-emerald-700 shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
              title={isCollapsed ? item.label : ''}
            >
              <Icon size={20} className={isActive ? 'text-emerald-600' : 'text-slate-400'} />
              {!isCollapsed && <span className="font-medium text-sm">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full flex items-center gap-3 px-3 py-2 text-slate-500 hover:text-slate-900 transition-colors"
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          {!isCollapsed && <span className="text-sm font-medium">Recolher</span>}
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2 mt-2 text-red-500 hover:bg-red-50 rounded-lg transition-all">
          <LogOut size={20} />
          {!isCollapsed && <span className="text-sm font-medium">Sair</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
