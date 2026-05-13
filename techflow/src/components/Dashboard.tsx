import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { Ticket, Technician, DashboardStats } from '../types';
import { CheckCircle2, TrendingUp, Clock, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface DashboardProps {
  stats: DashboardStats | null;
  tickets: Ticket[];
  technicians: Technician[];
}

export function Dashboard({ stats, tickets, technicians }: DashboardProps) {
  if (!stats) return (
    <div className="flex items-center justify-center h-[calc(100vh-80px)]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium">Chargement des données...</p>
      </div>
    </div>
  );

  const priorityTickets = tickets
    .filter(t => t.status !== 'completed')
    .sort((a, b) => {
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    })
    .slice(0, 5);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
      case 'high': return 'rose';
      case 'medium': return 'amber';
      default: return 'blue';
    }
  };

  const activityData = [
    { name: 'LUN', tickets: 12 },
    { name: 'MAR', tickets: 19 },
    { name: 'MER', tickets: 28 },
    { name: 'JEU', tickets: 22 },
    { name: 'VEN', tickets: 30 },
    { name: 'SAM', tickets: 10 },
    { name: 'DIM', tickets: 5 },
  ];

  return (
    <div className="p-4 lg:p-6 grid grid-cols-12 gap-4 animate-in fade-in duration-700">
      
      {/* 1. Large Interventions Card */}
      <div className="col-span-12 lg:col-span-8 lg:row-span-3 bento-card flex flex-col min-h-[400px] overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-black tracking-tight text-slate-800 uppercase tracking-widest">Interventions prioritaires</h2>
          <span className="text-[10px] text-blue-600 font-bold cursor-pointer hover:underline uppercase tracking-widest bg-blue-50 px-2 py-1 rounded-lg">Temps réel ↗</span>
        </div>
        <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
          {priorityTickets.map((item) => {
            const color = getPriorityColor(item.priority);
            const tech = technicians.find(t => t.id === item.technicianId);
            return (
              <div key={item.id} className="flex items-center justify-between p-4 border-2 border-slate-50 rounded-2xl bg-white hover:bg-slate-50 hover:border-slate-100 transition-all group shadow-sm">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 bg-${color}-50 text-${color}-600 rounded-xl flex items-center justify-center text-xs font-black border-2 border-${color}-100`}>
                    #{(item.id || '').slice(-4)}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-800 tracking-tight line-clamp-1">{item.title}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      {tech?.name || 'Non assigné'} • {item.category}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 bg-${color}-50 text-${color}-600 text-[9px] font-black rounded-lg uppercase tracking-wider border border-${color}-100`}>
                    {item.priority}
                  </span>
                  <span className="px-2.5 py-1 bg-slate-900 text-white text-[9px] font-black rounded-lg uppercase tracking-wider shadow-lg shadow-slate-900/20">
                    {item.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            );
          })}
          {priorityTickets.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 py-10">
              <CheckCircle2 size={48} className="mb-4 opacity-20" />
              <p className="text-xs font-bold uppercase tracking-widest">Aucune intervention prioritaire</p>
            </div>
          )}
        </div>
      </div>

      {/* 2. Key Stats Bento */}
      <div className="col-span-12 lg:col-span-4 lg:row-span-1 bg-white border-2 border-slate-100 rounded-[2rem] p-6 flex items-center justify-between shadow-sm overflow-hidden relative group">
        <div className="relative z-10">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Total Interventions</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-black text-slate-900 tracking-tighter">{stats.totalTickets}</h3>
            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded">+5%</span>
          </div>
        </div>
        <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 group-hover:scale-110 group-hover:rotate-6 transition-all">
          <TrendingUp size={32} />
        </div>
      </div>

      <div className="col-span-12 lg:col-span-4 lg:row-span-1 bg-blue-600 border-2 border-blue-700 rounded-[2rem] p-6 text-white flex items-center justify-between shadow-xl shadow-blue-600/20 overflow-hidden relative group">
        <div className="relative z-10">
          <p className="text-blue-100 text-[10px] font-black uppercase tracking-[0.2em] mb-1">En cours</p>
          <h3 className="text-4xl font-black tracking-tighter">{stats.inProgressTickets}</h3>
        </div>
        <div className="w-16 h-16 bg-blue-500/30 rounded-2xl flex items-center justify-center text-blue-100 group-hover:scale-110 group-hover:-rotate-6 transition-all">
          <Clock size={32} />
        </div>
      </div>

      {/* 3. Team Status */}
      <div className="col-span-12 lg:col-span-4 lg:row-span-3 bento-card flex flex-col min-h-[300px]">
        <h2 className="text-lg font-black mb-6 tracking-tight uppercase tracking-widest">Disponibilité Équipe</h2>
        <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
          {technicians.slice(0, 5).map((member) => (
            <div key={member.id} className="flex items-center gap-3 p-3 bg-slate-50/50 rounded-2xl border border-transparent hover:border-slate-100 hover:bg-white transition-all">
              <div className="w-10 h-10 rounded-xl bg-white border-2 border-slate-100 flex items-center justify-center text-slate-400 font-bold text-xs uppercase">
                {(member.name || '').split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1">
                <p className="text-xs font-black text-slate-800">{member.name}</p>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{member.specialty}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <div className={cn(
                  "w-2 h-2 rounded-full",
                  member.status === 'active' ? 'bg-emerald-500' : 
                  member.status === 'busy' ? 'bg-rose-500' :
                  member.status === 'on_break' ? 'bg-amber-500' : 
                  member.status === 'on_leave' ? 'bg-slate-400' : 'bg-slate-300'
                )}></div>
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">{member.status.replace('_', ' ')}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-auto pt-6 border-t-2 border-slate-50">
          <div className="flex justify-between text-[10px] font-black tracking-widest mb-2">
            <span className="text-slate-400 uppercase">Occupation</span>
            <span className="text-blue-600">
              {Math.round((stats.inProgressTickets / (technicians.length || 1)) * 100)}%
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 rounded-full transition-all duration-1000" 
              style={{ width: `${(stats.inProgressTickets / (technicians.length || 1)) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* 4. Activity Chart Card (Dark Mode) */}
      <div className="col-span-12 lg:col-span-8 lg:row-span-3 bg-slate-900 border-2 border-slate-950 rounded-2xl p-6 text-white shadow-2xl flex flex-col relative overflow-hidden min-h-[300px]">
        <div className="flex justify-between items-center mb-8 relative z-10">
          <div>
            <h2 className="text-lg font-black tracking-tight">Rapport d'activité Hebdomadaire</h2>
            <p className="text-xs text-slate-400 font-medium">Moyenne: 24 interventions/jour</p>
          </div>
          <select className="bg-slate-800 border-none rounded-lg text-[10px] font-bold px-3 py-1.5 focus:ring-0">
            <option>7 derniers jours</option>
          </select>
        </div>
        
        <div className="flex-1 flex items-end justify-between gap-3 mt-4 relative z-10 px-2">
          {activityData.map((day) => (
            <div key={day.name} className="flex-1 flex flex-col items-center gap-3 group">
              <div 
                className={`w-full rounded-t-lg transition-all duration-500 relative ${day.name === 'MER' ? 'bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)]' : 'bg-slate-700 group-hover:bg-slate-600'}`}
                style={{ height: `${(day.tickets / 30) * 100}%` }}
              >
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-black">
                  {day.tickets}
                </div>
              </div>
              <span className={`text-[10px] font-black tracking-tighter ${day.name === 'MER' ? 'text-blue-400' : 'text-slate-500'}`}>
                {day.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Resolution Time Card */}
      <div className="col-span-12 lg:col-span-4 lg:row-span-2 bg-blue-50 border-2 border-blue-100 rounded-2xl p-6 flex flex-col justify-between group hover:bg-blue-100/50 transition-colors min-h-[160px]">
        <div>
          <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest mb-1">Temps Moyen de Résolution</p>
          <h3 className="text-4xl font-black text-blue-900 tracking-tighter mt-1">1h 42m</h3>
        </div>
        <div className="flex items-center gap-2 text-xs font-black text-emerald-600 bg-white/50 w-fit px-2 py-1 rounded-lg">
          <TrendingUp size={12} />
          <span>↓ 12%</span>
          <span className="text-slate-400 font-medium ml-1">vs S-1</span>
        </div>
      </div>

    </div>
  );
}
