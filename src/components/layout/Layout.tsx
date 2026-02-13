import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Mic, LayoutDashboard, Calendar, Heart, Baby, Pill, Activity, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();

  const navItems = [
    { name: 'Home', icon: Home, path: '/' },
    { name: 'Voice', icon: Mic, path: '/voice' },
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Events', icon: Calendar, path: '/reminders' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-24 lg:pb-0 lg:pl-64">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 flex-col shadow-sm">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
            <Heart className="w-8 h-8" />
            ASHA Assist
          </h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-4 px-4 py-4 rounded-xl text-lg font-semibold transition-all ${
                location.pathname === item.path
                  ? 'bg-primary text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <item.icon className="w-6 h-6" />
              {item.name}
            </button>
          ))}
          
          <div className="pt-6 pb-2 px-4">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Modules</p>
          </div>
          
          {[
            { name: 'Pregnancy', icon: Heart, path: '/pregnancy' },
            { name: 'Child Health', icon: Baby, path: '/child-health' },
            { name: 'Medicine', icon: Pill, path: '/medicine' },
            { name: 'Chronic', icon: Activity, path: '/chronic' },
          ].map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-base font-semibold transition-all ${
                location.pathname === item.path
                  ? 'bg-primary/10 text-primary'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 rounded-xl mb-3">
            <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold">
              {user?.displayName?.charAt(0) || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{user?.displayName || 'ASHA Worker'}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 font-bold hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Header for Mobile */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between shadow-sm">
        <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
          <Heart className="w-7 h-7" />
          ASHA Assist
        </h1>
        <button
          onClick={logout}
          className="p-2 text-slate-500 hover:text-red-600"
        >
          <LogOut className="w-6 h-6" />
        </button>
      </header>

      {/* Main Content */}
      <main className="p-6 lg:p-12 max-w-7xl mx-auto">
        {children}
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-100 px-6 py-3 flex items-center justify-between z-40 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center gap-1 transition-all ${
              location.pathname === item.path ? 'text-primary' : 'text-slate-400'
            }`}
          >
            <div className={`p-2 rounded-xl ${location.pathname === item.path ? 'bg-primary/10' : ''}`}>
              <item.icon className="w-7 h-7" />
            </div>
            <span className="text-xs font-bold">{item.name}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
