import React, { useState, useEffect } from 'react';
import { LayoutDashboard, ShoppingCart, Calendar, Hammer, Truck, FileBarChart, Menu, X, LogOut, Loader2, Wifi, WifiOff, RefreshCw, IndianRupee, ClipboardList, Home, Flame } from 'lucide-react';
import { OrderManagement } from './components/OrderManagement';
import { PlanningView } from './components/PlanningView';
import { ProductionWorkflow } from './components/ProductionWorkflow';
import { DispatchView } from './components/DispatchAndReports'; 
import { ReportsView } from './components/ContractorPaymentDashboard';
import { Dashboard } from './components/Dashboard'; 
import { Login } from './components/Login';
import { DataService } from './services/dataService';
import { User, UserRole, OrderStatus } from './types';

// Updated View Router
export enum View {
  DASHBOARD = 'Dashboard',
  ORDERS = 'Orders',
  PLANNING = 'Weekly Planning',
  PRODUCTION = 'Production Log',
  DISPATCH = 'Dispatch',
  REPORTS = 'Contractor Payment'
}

// Reusable Logo Component
const BrandLogo = ({ condensed = false }: { condensed?: boolean }) => (
  <div className={`flex items-stretch shadow-xl rounded-lg overflow-hidden select-none relative ${condensed ? 'scale-90 origin-left' : ''}`}>
      <div className="absolute top-0 bottom-0 left-[3.5rem] w-1 bg-brand-600 z-30"></div>
      <div className="absolute -top-1.5 left-[3.15rem] z-40 drop-shadow-md">
         <svg width="18" height="18" viewBox="0 0 50 50" fill="none">
             <path d="M10 0 L 40 0 L 25 15 Z" fill="#1e293b" />
             <path d="M25 15 L 25 25" stroke="#F26522" strokeWidth="6" />
         </svg>
      </div>
      <div className="bg-white px-3 flex items-center justify-center min-w-[3.5rem] relative z-10">
         <div className="flex font-black tracking-tighter text-xl italic transform -skew-x-6">
            <span className="text-brand-600">V</span>
            <span className="text-slate-900 ml-[-1px]">M</span>
         </div>
      </div>
      <div className="bg-slate-900 px-4 py-2 flex flex-col justify-center relative z-20 pl-4 min-w-[8rem]">
          <span className="text-white font-black text-lg tracking-wide leading-none">VIKAS</span>
          <span className="text-brand-600 font-bold text-[0.65rem] tracking-[0.25em] uppercase leading-none mt-0.5">Metals</span>
      </div>
  </div>
);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<{isOffline: boolean, error: string | null}>({ isOffline: false, error: null });
  
  // App-level state for badge counts
  const [badgeCounts, setBadgeCounts] = useState({ orders: 0, dispatch: 0 });

  const loadData = async () => {
    setIsLoading(true);
    await DataService.initialize();
    
    // Calculate Badge Counts for Sidebar
    const allOrders = DataService.getOrders();
    const receivedCount = allOrders.filter(o => o.status === OrderStatus.RECEIVED).length;
    const readyCount = allOrders.filter(o => o.status === OrderStatus.READY_FOR_DISPATCH).length;
    
    setBadgeCounts({
      orders: receivedCount,
      dispatch: readyCount
    });

    setConnectionStatus({
      isOffline: DataService.isOffline(),
      error: DataService.getError()
    });
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogin = (code: string) => {
    const foundUser = DataService.authenticate(code);
    if (foundUser) {
      setUser(foundUser);
      setLoginError('');
      // 5. Sidebar Optimization: Workers go straight to Production
      if (foundUser.role === UserRole.WORKER) setCurrentView(View.PRODUCTION);
      else setCurrentView(View.DASHBOARD); 
    } else {
      setLoginError('Invalid Access Code. (Check Users tab in Sheet)');
    }
  };

  const handleLogout = () => {
    DataService.logout(); 
    setUser(null);
    setIsSidebarOpen(false);
  };

  const getAllowedViews = (role: UserRole): View[] => {
    switch (role) {
      case UserRole.ADMIN:
        return [View.DASHBOARD, View.ORDERS, View.PLANNING, View.PRODUCTION, View.DISPATCH, View.REPORTS];
      case UserRole.ORDER_DEPT:
        return [View.DASHBOARD, View.ORDERS, View.DISPATCH, View.REPORTS]; 
      case UserRole.PRODUCTION_MANAGER:
        return [View.DASHBOARD, View.PRODUCTION, View.DISPATCH, View.REPORTS];
      case UserRole.WORKER:
        // 5. Sidebar Optimization: Operators only need Production Log
        return [View.PRODUCTION]; 
      default:
        return [];
    }
  };

  const allowedViews = user ? getAllowedViews(user.role) : [];

  const getIconForView = (view: View) => {
    switch(view) {
      case View.DASHBOARD: return Home;
      case View.ORDERS: return ShoppingCart;
      case View.PLANNING: return Calendar;
      case View.PRODUCTION: return Hammer;
      case View.DISPATCH: return Truck;
      case View.REPORTS: return IndianRupee;
      default: return LayoutDashboard;
    }
  };

  // Helper to render badges
  const getBadgeForView = (view: View) => {
    if (view === View.ORDERS && badgeCounts.orders > 0) {
      return <span className="absolute right-2 bg-brand-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">{badgeCounts.orders}</span>;
    }
    if (view === View.DISPATCH && badgeCounts.dispatch > 0) {
      return <span className="absolute right-2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{badgeCounts.dispatch}</span>;
    }
    return null;
  };

  if (isLoading && !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 flex-col gap-4">
         <div className="relative">
             <div className="h-16 w-16 rounded-full border-4 border-slate-200"></div>
             <div className="h-16 w-16 rounded-full border-4 border-brand-600 border-t-transparent animate-spin absolute top-0 left-0"></div>
         </div>
        <p className="text-slate-600 font-medium tracking-wide animate-pulse">INITIALIZING SYSTEM...</p>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} error={loginError} />;
  }

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans">
      
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 w-full bg-slate-900 text-white p-3 z-50 flex justify-between items-center shadow-lg border-b border-slate-800">
        <BrandLogo condensed />
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar - Desktop & Mobile */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-72 bg-slate-950 text-white transform transition-transform duration-300 ease-in-out flex flex-col shadow-2xl
        md:relative md:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-900 flex flex-col items-center justify-center bg-slate-950 relative overflow-hidden">
          <div className="relative z-10 scale-110 mb-2">
             <BrandLogo />
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <p className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Main Menu</p>
          {allowedViews.map(view => {
            const Icon = getIconForView(view);
            const isActive = currentView === view;
            return (
              <button
                key={view}
                onClick={() => { setCurrentView(view); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group relative overflow-hidden ${
                  isActive 
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/30' 
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white hover:pl-5'
                }`}
              >
                <Icon size={20} className={`${isActive ? 'text-white' : 'text-slate-500 group-hover:text-brand-400'} transition-colors`} />
                <span className="font-medium tracking-wide text-sm">{view}</span>
                {/* 6. Visual Priority: Alert Badges */}
                {getBadgeForView(view)}
                
                {/* Active Indicator */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 bg-white rounded-r"></div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer / User Info */}
        <div className="p-4 border-t border-slate-900 bg-slate-950/50">
           {/* Connection Status */}
           <div 
             className={`flex items-center justify-center gap-2 mb-4 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-colors ${
             connectionStatus.isOffline 
               ? 'bg-red-950/30 text-red-400 border border-red-900/50' 
               : 'bg-emerald-950/30 text-emerald-400 border border-emerald-900/50'
           }`}>
             <div className={`w-1.5 h-1.5 rounded-full ${connectionStatus.isOffline ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`}></div>
             <span>{connectionStatus.isOffline ? 'Offline Mode' : 'System Online'}</span>
             {connectionStatus.isOffline && <RefreshCw size={10} onClick={loadData} className="cursor-pointer hover:text-white" />}
           </div>

          <div className="flex items-center gap-3 px-3 py-2 mb-3 bg-slate-900 rounded-xl border border-slate-800">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600 flex items-center justify-center font-bold text-white shadow-inner">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-slate-400 truncate uppercase tracking-wider">{user.role.replace('_', ' ')}</p>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors py-3 rounded-xl hover:bg-slate-900 group"
          >
            <LogOut size={14} className="group-hover:text-red-400 transition-colors" /> 
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50 relative">
        {/* Background Texture/Gradient */}
        <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-brand-100/20 via-slate-100/10 to-transparent z-0"></div>

        <div className="relative z-10 max-w-7xl mx-auto pb-12">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 no-print">
            <div>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">{currentView}</h2>
                <div className="h-1.5 w-16 bg-brand-600 mt-2 rounded-full"></div>
            </div>
            <div className="text-right hidden md:block">
                <p className="text-sm font-medium text-slate-500">Welcome back,</p>
                <p className="text-lg font-bold text-slate-800">{user.name}</p>
            </div>
            </header>

            <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                {currentView === View.DASHBOARD && <Dashboard onNavigate={(v) => setCurrentView(v)} />}
                {currentView === View.ORDERS && <OrderManagement />}
                {currentView === View.PLANNING && <PlanningView />}
                {currentView === View.PRODUCTION && <ProductionWorkflow />}
                {currentView === View.DISPATCH && <DispatchView />}
                {currentView === View.REPORTS && <ReportsView currentUser={user} />}
            </div>
        </div>
      </main>
    </div>
  );
}