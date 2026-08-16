import React from 'react';
import { ShieldCheck, MapPin, Search, Download, BarChart3, LogOut, UserCheck, Home, FileEdit } from 'lucide-react';
import type { User } from '../types';

interface NavbarProps {
  activeTab: 'home' | 'create' | 'map' | 'track' | 'export' | 'stats' | 'agency';
  setActiveTab: (tab: 'home' | 'create' | 'map' | 'track' | 'export' | 'stats' | 'agency') => void;
  currentUser: User | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
}) => {
  const handleNav = (tab: 'home' | 'create' | 'map' | 'track' | 'export' | 'stats' | 'agency', url: string) => {
    window.history.pushState({}, '', url);
    setActiveTab(tab);
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group" 
            onClick={() => handleNav('home', '/')}
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-30 group-hover:opacity-75 transition duration-300"></div>
              <div className="relative w-11 h-11 bg-slate-900 rounded-xl flex items-center justify-center border border-slate-700/80 group-hover:border-emerald-500/50 transition-colors">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-xl tracking-tight text-white">
                  LAPOR<span className="text-emerald-400">!</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-full">
                  TODM
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Transparency & Open Data Portal</p>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800/80 shadow-inner">
            <button
              onClick={() => handleNav('home', '/')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'home'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold shadow-lg shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </button>

            <button
              onClick={() => handleNav('map', '/peta')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'map'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold shadow-lg shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Peta Sebaran</span>
            </button>

            <button
              onClick={() => handleNav('track', '/lacak')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'track'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold shadow-lg shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Lacak Tiket</span>
            </button>

            <button
              onClick={() => handleNav('export', '/open-data')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'export'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold shadow-lg shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Open Data</span>
            </button>

            <button
              onClick={() => handleNav('stats', '/metrik')}
              className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'stats'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold shadow-lg shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Metrik Nasional</span>
            </button>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => handleNav('create', '/buat-laporan')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold transition-all transform hover:-translate-y-0.5 text-xs tracking-wide shadow-lg ${
                activeTab === 'create'
                  ? 'bg-emerald-400 text-slate-950 ring-2 ring-emerald-400 shadow-emerald-500/30'
                  : 'bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 shadow-emerald-500/20'
              }`}
            >
              <FileEdit className="w-4 h-4" />
              <span>Buat Laporan</span>
            </button>

            {currentUser && (
              <div className="flex items-center space-x-2 bg-slate-900 p-1.5 pl-3 rounded-xl border border-slate-800">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-white flex items-center space-x-1">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400 inline" />
                    <span>{currentUser.name}</span>
                  </div>
                  <div className="text-[10px] text-emerald-400 font-mono capitalize">{currentUser.role.replace('_', ' ')}</div>
                </div>

                <button
                  onClick={() => handleNav('agency', '/admin')}
                  className={`p-2 rounded-lg transition-colors text-xs font-bold ${
                    activeTab === 'agency' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                  title="Panel Admin"
                >
                  Admin Panel
                </button>

                <button
                  onClick={onLogout}
                  className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-colors"
                  title="Keluar"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
