
import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { APP_NAME } from '../constants';
import { Role } from '../types';
import { Link, useLocation } from 'react-router-dom';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useData();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const NavItem = ({ to, icon, label }: { to: string; icon: string; label: string }) => (
    <Link
      to={to}
      onClick={() => setSidebarOpen(false)}
      className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
        isActive(to)
          ? 'bg-blue-600 text-white shadow-md'
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <i className={`fas ${icon} w-5 text-center`}></i>
      <span className="font-medium">{label}</span>
    </Link>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:relative z-30 w-64 h-full bg-white border-r border-slate-200 shadow-xl md:shadow-none transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center space-x-2 text-blue-600">
            <i className="fas fa-fingerprint text-2xl"></i>
            <span className="text-xl font-bold tracking-tight text-slate-900">{APP_NAME}</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-500">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <nav className="p-4 space-y-1 mt-4">
          <NavItem to="/" icon="fa-chart-pie" label="Dashboard" />
          <NavItem to="/list" icon="fa-list-ul" label="Bio-Data List" />
          <NavItem to="/match" icon="fa-heart" label="Matchmaking" />
          <NavItem to="/create" icon="fa-plus-circle" label="Create New" />
          
          {user?.role === Role.ADMIN && (
             <NavItem to="/masters" icon="fa-database" label="Masters Data" />
          )}
          
          <div className="pt-8 pb-2 px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            User
          </div>
          <div className="px-4 py-2 flex items-center space-x-3 mb-4 bg-slate-50 rounded-lg border border-slate-100 mx-4">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
              {user?.username.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">
                {user?.username}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {user?.role}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <i className="fas fa-sign-out-alt w-5 text-center"></i>
            <span className="font-medium">Logout</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Header Mobile */}
        <header className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center z-10">
           <div className="flex items-center space-x-2 text-blue-600">
            <i className="fas fa-fingerprint text-xl"></i>
            <span className="text-lg font-bold">{APP_NAME}</span>
          </div>
          <button onClick={() => setSidebarOpen(true)} className="text-slate-600 p-2">
            <i className="fas fa-bars text-xl"></i>
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
