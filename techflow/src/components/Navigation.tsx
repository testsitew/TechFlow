import React from 'react';
import { LayoutDashboard, Ticket as TicketIcon, Users, FileText, Settings, Bell, Search, Plus, UserCircle2, LogOut, Menu, X, Shield, Activity } from 'lucide-react';
import { cn } from '../lib/utils';
import { UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: UserRole;
  userName: string;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ activeTab, setActiveTab, userRole, userName, onLogout, isOpen, onClose }: SidebarProps) {
  const adminItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tickets', label: 'Tickets', icon: TicketIcon },
    { id: 'technicians', label: 'Techniciens', icon: Users },
    { id: 'users', label: 'Utilisateurs', icon: Shield },
    { id: 'reports', label: 'Rapports', icon: FileText },
  ];

  const technicianItems = [
    { id: 'my-tasks', label: 'Mes Interventions', icon: TicketIcon },
    { id: 'my-reports', label: 'Mes Rapports', icon: FileText },
    { id: 'my-availability', label: 'Ma Disponibilité', icon: Activity },
  ];

  const coordinatorItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tickets', label: 'Assignations', icon: TicketIcon },
    { id: 'technicians', label: 'Équipe', icon: Users },
  ];

  const menuItems = userRole === 'admin' 
    ? adminItems 
    : userRole === 'coordinator' 
      ? coordinatorItems 
      : technicianItems;

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <div className={cn(
        "w-64 bg-white border-r-2 border-slate-200 h-screen flex flex-col fixed left-0 top-0 z-40 transition-transform duration-300 transform lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 border-b-2 border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 text-slate-900 font-black text-xl tracking-tighter uppercase">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              <Settings size={18} />
            </div>
            TechFlow
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400 p-2">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-4">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onClose();
              }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 group font-medium",
                activeTab === item.id 
                  ? "bg-blue-50 text-blue-700 font-bold" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              )}
            >
              <item.icon size={20} className={cn(
                "transition-colors",
                activeTab === item.id ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
              )} />
              {item.label}
            </button>
          ))}
        </nav>

      <div className="p-6 border-t-2 border-slate-100 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold border-2 border-slate-200">
            <UserCircle2 size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">{userName}</p>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{userRole}</p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="flex items-center gap-2 text-rose-400 hover:text-rose-600 text-xs font-bold transition-colors w-full px-1"
        >
          <LogOut size={14} />
          Déconnexion
        </button>
      </div>
    </div>
  </>
);
}

export function Header({ title, onAddClick, onMenuClick, userRole, alertCount = 0, onAlertClick }: { title: string, onAddClick: () => void, onMenuClick: () => void, userRole: UserRole, alertCount?: number, onAlertClick?: () => void }) {
  return (
    <header className="h-16 bg-white border-b-2 border-slate-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 w-full">
      <div className="flex items-center gap-3">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
        >
          <Menu size={24} />
        </button>
        <span className="text-xs sm:text-sm text-slate-400 font-medium truncate max-w-[150px] sm:max-w-none">{title}</span>
      </div>
      
      <div className="flex items-center gap-2 sm:gap-6">
        <button 
          onClick={onAlertClick}
          className={cn(
            "flex items-center gap-2 px-4 py-1.5 rounded-2xl text-[10px] font-black border-2 tracking-wider transition-all",
            alertCount > 0 
              ? "text-rose-500 bg-rose-50 border-rose-100 hover:bg-rose-100 animate-in fade-in zoom-in duration-500" 
              : "text-slate-400 bg-slate-50 border-slate-100 hover:bg-slate-100"
          )}
        >
          <span className={cn(
            "w-2 h-2 rounded-full",
            alertCount > 0 ? "bg-rose-500 animate-pulse" : "bg-slate-300"
          )} /> 
          {alertCount} {alertCount > 1 ? 'ALERTES' : 'ALERTE'}
        </button>
        
        <div className="hidden sm:block h-8 w-[2px] bg-slate-100"></div>

        {userRole !== 'technician' && (
          <button 
            onClick={onAddClick}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white p-2 sm:px-4 sm:py-2 rounded-xl transition-all shadow-lg shadow-slate-900/20 text-sm font-bold"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Nouveau Ticket</span>
          </button>
        )}
      </div>
    </header>
  );
}
