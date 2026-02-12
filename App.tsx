
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './screens/Dashboard';
import POS from './screens/POS';
import Inventory from './screens/Inventory';
import { Screen } from './types';
import { Bell, Search, User } from 'lucide-react';

const App: React.FC = () => {
  const [activeScreen, setActiveScreen] = useState<Screen>(Screen.DASHBOARD);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const renderScreen = () => {
    switch (activeScreen) {
      case Screen.DASHBOARD:
        return <Dashboard />;
      case Screen.POS:
        return <POS />;
      case Screen.INVENTORY:
        return <Inventory />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <h2 className="text-xl font-bold mb-2 uppercase tracking-widest">Em Breve</h2>
            <p className="text-sm">Este módulo está em desenvolvimento.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar 
        activeScreen={activeScreen} 
        setActiveScreen={setActiveScreen}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />
      
      <main className={`flex-1 transition-all duration-300 min-h-screen flex flex-col
        ${isSidebarCollapsed ? 'ml-20' : 'ml-64'}`}>
        
        {/* Top Navigation Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex-1 max-w-xl hidden md:block">
            {/* Context-aware header or global search could go here */}
          </div>
          
          <div className="flex items-center gap-6">
            <button className="relative text-slate-400 hover:text-slate-600 transition-colors">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 border-2 border-white rounded-full text-[8px] text-white flex items-center justify-center font-bold">3</span>
            </button>
            <div className="h-8 w-[1px] bg-slate-200" />
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 leading-none">Matheus Silva</p>
                <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider mt-0.5">Administrador</p>
              </div>
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center border-2 border-slate-50 overflow-hidden cursor-pointer hover:ring-2 hover:ring-emerald-500 transition-all">
                <img src="https://picsum.photos/seed/user1/40/40" alt="Profile" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8 flex-1">
          {renderScreen()}
        </div>
      </main>
    </div>
  );
};

export default App;
