'use client';

import { useTicketStore } from '@/store/useTicketStore';
import { User, Headphones, BarChart3, Settings, LogOut } from 'lucide-react';

import { UI } from '@/constants/uiStrings';

export function Navigation() {
  const currentView = useTicketStore((s) => s.currentView);
  const setCurrentView = useTicketStore((s) => s.setCurrentView);

  return (
    <aside className="w-64 glass shrink-0 flex flex-col border-r border-white/5">
      <div className="h-16 flex items-center gap-3 px-6 border-b border-white/5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Headphones className="w-5 h-5 text-white" />
        </div>
        <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">{UI.brand}</span>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1.5">
        <button
          onClick={() => setCurrentView('tickets')}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 hover:scale-[1.01] ${
            currentView === 'tickets'
              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-sm shadow-indigo-500/10'
              : 'text-white/50 hover:bg-white/5 hover:text-white/80'
          }`}
        >
          <Headphones className="w-4 h-4" />
          {UI.nav.tickets}
        </button>
        <button
          onClick={() => setCurrentView('analytics')}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 hover:scale-[1.01] ${
            currentView === 'analytics'
              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-sm shadow-indigo-500/10'
              : 'text-white/50 hover:bg-white/5 hover:text-white/80'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          {UI.nav.analytics}
        </button>
        <button
          onClick={() => setCurrentView('settings')}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 hover:scale-[1.01] ${
            currentView === 'settings'
              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-sm shadow-indigo-500/10'
              : 'text-white/50 hover:bg-white/5 hover:text-white/80'
          }`}
        >
          <Settings className="w-4 h-4" />
          {UI.nav.settings}
        </button>
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20">
            <User className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{UI.nav.agentName}</p>
            <p className="text-xs text-white/40 truncate">{UI.nav.agentEmail}</p>
          </div>
          <button aria-label={UI.nav.logout} title={UI.nav.logout} className="text-white/30 hover:text-white/70 transition-all duration-300 hover:scale-110">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}