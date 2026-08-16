import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { CreateReportPage } from './pages/CreateReportPage';
import { InteractiveMap } from './components/InteractiveMap';
import { TicketTracker } from './components/TicketTracker';
import { OpenDataExport } from './components/OpenDataExport';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { AgencyPortalModal } from './components/AgencyPortalModal';
import type { User } from './types';
import { apiService } from './services/api';
import { ShieldCheck } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'create' | 'map' | 'track' | 'export' | 'stats' | 'agency'>('home');
  const [selectedTicket, setSelectedTicket] = useState<string>('TKT-20260810-PU001');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    const user = apiService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }

    // URL path route handling
    const checkRoute = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      
      if (path === '/admin' || path.startsWith('/admin') || hash === '#admin') {
        setActiveTab('agency');
      } else if (path === '/buat-laporan' || hash === '#buat-laporan') {
        setActiveTab('create');
      } else if (path === '/peta' || hash === '#peta') {
        setActiveTab('map');
      } else if (path === '/lacak' || hash === '#lacak') {
        setActiveTab('track');
      } else if (path === '/open-data' || hash === '#open-data') {
        setActiveTab('export');
      } else if (path === '/metrik' || hash === '#metrik') {
        setActiveTab('stats');
      } else {
        setActiveTab('home');
      }
    };

    checkRoute();
    window.addEventListener('popstate', checkRoute);
    return () => window.removeEventListener('popstate', checkRoute);
  }, []);

  const handleNavigate = (tab: 'home' | 'create' | 'map' | 'track' | 'export' | 'stats' | 'agency', ticket?: string) => {
    if (ticket) {
      setSelectedTicket(ticket);
    }
    
    let path = '/';
    if (tab === 'create') path = '/buat-laporan';
    if (tab === 'map') path = '/peta';
    if (tab === 'track') path = '/lacak';
    if (tab === 'export') path = '/open-data';
    if (tab === 'stats') path = '/metrik';
    if (tab === 'agency') path = '/admin';

    window.history.pushState({}, '', path);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await apiService.logout();
    setCurrentUser(null);
    handleNavigate('home', undefined);
  };

  const handleReportCreated = (ticketNumber: string) => {
    setSelectedTicket(ticketNumber);
    handleNavigate('track', ticketNumber);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => handleNavigate(tab)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main Content Pages */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomePage onNavigate={handleNavigate} />
        )}

        {activeTab === 'create' && (
          <CreateReportPage onReportCreated={handleReportCreated} />
        )}

        {activeTab === 'map' && (
          <InteractiveMap onSelectTicket={(ticket) => handleNavigate('track', ticket)} />
        )}

        {activeTab === 'track' && (
          <TicketTracker initialTicket={selectedTicket} />
        )}

        {activeTab === 'export' && (
          <OpenDataExport />
        )}

        {activeTab === 'stats' && (
          <ExecutiveDashboard />
        )}

        {activeTab === 'agency' && (
          <AgencyPortalModal
            currentUser={currentUser}
            onLoginSuccess={(user) => setCurrentUser(user)}
          />
        )}
      </main>

      {/* Modern Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/60 py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-slate-200">LAPOR-TODM v1.0</span>
            <span>— Rebuild Laravel 11 + TypeScript SPA</span>
          </div>

          <div className="flex items-center space-x-6 text-slate-400">
            <span>KemenPAN-RB</span>
            <span>Kantor Staf Presiden (KSP)</span>
            <span>Ombudsman RI</span>
            <span>Public Storage Disk</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
